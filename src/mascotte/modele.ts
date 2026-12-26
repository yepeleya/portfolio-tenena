import * as THREE from 'three';
import { DEG, LIGNE, boucles, cheveux } from './cheveux';
import {
  BLANC,
  NOIR,
  TH,
  boyau,
  clamp,
  ellipsoide,
  ellipsoideN,
  lerp,
  nappe,
  piece,
  pinceau,
  points,
  surface,
  versTete,
  type Point,
} from './formes';

export function creerMascotte() {
  const peau = new THREE.MeshLambertMaterial({ color: BLANC }),
    tissu = peau;
  const noir = new THREE.MeshBasicMaterial({ color: NOIR });
  const cheveu = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.56, bumpMap: boucles(), bumpScale: 3 });
  // reflets neutres : le noir du logo reste noir, les lumières colorées ne le teintent pas
  cheveu.onBeforeCompile = (p) => {
    p.fragmentShader = p.fragmentShader.replace(
      '#include <opaque_fragment>',
      'outgoingLight=vec3(.0024)+vec3(.9,.95,1.08)*min(dot(outgoingLight,vec3(.45,.35,.2))*.5,.05);\n#include <opaque_fragment>',
    );
  };
  const plast = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.3 });

  const racine = new THREE.Group(),
    corps = new THREE.Group(),
    tete = new THREE.Group(),
    coiffe = new THREE.Group();
  racine.add(corps);
  corps.add(tete);
  tete.add(coiffe);

  // ----- visage : texture fixe (bouche, moustache, barbiche) -----
  const W = 2048,
    H = 1024,
    cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = pinceau(cv),
    Y0 = -0.13,
    Y1 = 1.74;
  const UV = (phi: number, y: number): Point => [((phi + Math.PI) / (2 * Math.PI)) * W, (1 - (y - Y0) / (Y1 - Y0)) * H];
  g.fillStyle = '#fff';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#080808';
  const remplir = (ctx: CanvasRenderingContext2D, liste: Point[], f: (x: number, y: number) => Point) => {
    ctx.beginPath();
    liste.forEach((p, i) => {
      const q = f(...p);
      if (i) ctx.lineTo(...q);
      else ctx.moveTo(...q);
    });
    ctx.closePath();
    ctx.fill();
  };
  for (const t of ['levre', 'sourire', 'moustacheG', 'moustacheD'] as const)
    remplir(g, points(t), (x, y) => UV(...versTete(x, y, 0.76)));
  // barbiche en dents, sous la bouche
  const dents: Point[] = [
    [-0.5, -0.06],
    [-0.45, 0.045],
  ];
  for (let i = 0; i < 5; i++) {
    const a = -0.4 + i * 0.2;
    dents.push([a, 0.075], [a + 0.1, 0.02]);
  }
  dents.push([0.52, 0.05], [0.55, -0.13], [-0.55, -0.13]);
  remplir(g, dents, UV);
  // bord des cheveux sur le front et les tempes
  remplir(
    g,
    ([[-180, 1.8], ...LIGNE, [180, 1.8]] as Point[]).map(([a, y]): Point => [a * DEG, y]),
    UV,
  );
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const crane = nappe(-Math.PI, Math.PI, Y0, Y1, 96, 72, 0);
  piece(tete, crane, new THREE.MeshLambertMaterial({ map: tex }));

  // ----- yeux et sourcils : texture vivante -----
  const eV = document.createElement('canvas');
  eV.width = 1024;
  eV.height = 512;
  const e = pinceau(eV);
  const P0 = -1.05,
    P1 = 1.05,
    E0 = 0.5,
    E1 = 1.22,
    EU = (phi: number, y: number): Point => [((phi - P0) / (P1 - P0)) * 1024, (1 - (y - E0) / (E1 - E0)) * 512];
  const eTex = new THREE.CanvasTexture(eV);
  eTex.colorSpace = THREE.SRGBColorSpace;
  eTex.anisotropy = 8;
  const yeux = new THREE.Mesh(
    nappe(P0, P1, E0, E1, 60, 24, 0.004),
    new THREE.MeshLambertMaterial({ map: eTex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  tete.add(yeux);
  const regard = { x: 1, y: 0, ouvert: 1, clin: 1, sourcil: 0 };
  let sig = '';
  function peindreYeux() {
    const s = [regard.x, regard.y, regard.ouvert, regard.clin, regard.sourcil].map((v) => v.toFixed(2)).join();
    if (s === sig) return;
    sig = s;
    e.clearRect(0, 0, 1024, 512);
    for (const c of [1, -1]) {
      const o = clamp(regard.ouvert * (c < 0 ? regard.clin : 1), 0.04, 1.25),
        bas = 392;
      const f = (x: number, y: number): Point => {
        const q = versTete(x, bas + (y - bas) * o);
        return EU(q[0] * c, q[1]);
      };
      e.fillStyle = '#080808';
      remplir(
        e,
        points('oeil'),
        o < 0.2
          ? (x, y): Point => {
              const q = versTete(x, bas + (y - 380) * 0.13 - Math.sin(((x - 264) / 125) * Math.PI) * -7);
              return EU(q[0] * c, q[1]);
            }
          : f,
      );
      if (o >= 0.2) {
        e.save();
        e.beginPath();
        points('blanc').forEach((p, i) => {
          const q = f(...p);
          if (i) e.lineTo(...q);
          else e.moveTo(...q);
        });
        e.closePath();
        e.clip();
        e.fillStyle = '#fff';
        e.fillRect(0, 0, 1024, 512);
        e.fillStyle = '#080808';
        // la pupille va du même côté pour les deux yeux
        const x = c > 0 ? lerp(296, 369, (regard.x + 1) / 2) : lerp(369, 296, (regard.x + 1) / 2),
          y = 366 + regard.y * 20,
          cer: Point[] = [];
        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * Math.PI * 2;
          cer.push([x + Math.cos(a) * 21, y + Math.sin(a) * 25]);
        }
        remplir(e, cer, f);
        e.restore();
      }
      e.fillStyle = '#080808';
      remplir(e, points('sourcil'), (x, y) => {
        const q = versTete(x, y - regard.sourcil * (c < 0 ? 16 : 9));
        return EU(q[0] * c, q[1]);
      });
    }
    eTex.needsUpdate = true;
  }

  // ----- nez, oreilles, barbiche -----
  piece(tete, ellipsoideN(0.115, 0.1, 0.135, 28).translate(0, 0.6, 0.79), peau, 19);
  for (const c of [1, -1]) {
    piece(tete, ellipsoideN(0.055, 0.047, 0.07, 18).translate(0.105 * c, 0.555, 0.755), peau, 19);
  }
  for (const c of [1, -1]) {
    const o = new THREE.Group();
    o.position.set(0.79 * c, 0.52, 0.06);
    o.rotation.set(0, c * -0.62, c * -0.1);
    tete.add(o);
    piece(o, ellipsoideN(0.1, 0.25, 0.235, 28), peau, 2);
    const t = c * 0.082,
      l1 = new THREE.Mesh(
        boyau(
          [
            [t, 0.02, 0.11],
            [t * 1.12, 0.09, 0.03],
            [t * 1.05, 0.08, -0.07],
            [t * 0.9, -0.0, -0.12],
          ],
          [0.008, 0.02, 0.02, 0.008],
          20,
          8,
        ),
        noir,
      ),
      l2 = new THREE.Mesh(
        boyau(
          [
            [t * 1.12, 0.06, 0.0],
            [t * 1.18, -0.01, 0.055],
            [t * 1.1, -0.09, 0.02],
          ],
          [0.014, 0.02, 0.008],
          16,
          8,
        ),
        noir,
      );
    o.add(l1, l2);
  }
  const v = new THREE.Vector3(),
    poils: number[][] = [];
  for (let i = 0; i < 5; i++) {
    const a = -0.42 + i * 0.21;
    surface(a, -0.05 + Math.abs(i - 2) * 0.012, -0.03, v);
    poils.push([v.x, v.y - 0.045, v.z - 0.01, 0.1]);
  }

  poils.forEach((p) => {
    const m = piece(tete, ellipsoide(p[3], p[3], p[3], 16), noir, 3);
    m.position.set(p[0], p[1], p[2]);
  });

  piece(coiffe, cheveux(), cheveu, 4);

  // ----- cou et tee-shirt -----
  piece(
    corps,
    boyau(
      [
        [0, -0.75, -0.06],
        [0, -0.3, -0.03],
        [0.0, 0.16, 0.02],
      ],
      [0.27, 0.225, 0.24],
      12,
      24,
    ),
    peau,
    5,
  );
  const tr = [
    [-2.3, 0.6, 0.36],
    [-1.9, 0.62, 0.38],
    [-1.4, 0.66, 0.42],
    [-1.0, 0.7, 0.43],
    [-0.75, 0.69, 0.39],
    [-0.6, 0.6, 0.34],
    [-0.5, 0.44, 0.28],
    [-0.43, 0.28, 0.22],
    [-0.4, 0.2, 0.16],
  ];
  const tp: number[] = [],
    ti: number[] = [],
    n = 40;
  tr.forEach(([y, w, d]) => {
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2,
        c = Math.cos(a),
        s = Math.sin(a),
        q = 2 / 2.5;
      tp.push(Math.sign(c) * Math.abs(c) ** q * w, y, Math.sign(s) * Math.abs(s) ** q * d);
    }
  });
  for (let i = 0; i < tr.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const a = i * n + j,
        b = i * n + ((j + 1) % n);
      ti.push(a, a + n, b, b, a + n, b + n);
    }
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3));
  tg.setIndex(ti);
  tg.computeVertexNormals();
  piece(corps, tg, tissu, 6);

  // ----- bras croisés -----
  const bras = (pts: number[][], r: number[], s: number, id: number) => piece(corps, boyau(pts, r, s), peau, id);
  bras(
    [
      [-0.76, -1.1, 0.14],
      [-0.8, -1.5, 0.22],
      [-0.72, -1.82, 0.28],
    ],
    [0.17, 0.175, 0.17],
    18,
    7,
  );
  bras(
    [
      [-0.72, -1.8, 0.28],
      [-0.35, -1.78, 0.42],
      [0.1, -1.6, 0.44],
      [0.52, -1.36, 0.47],
    ],
    [0.17, 0.17, 0.145, 0.12],
    26,
    7,
  );
  bras(
    [
      [0.8, -1.1, 0.02],
      [0.92, -1.42, 0.12],
      [0.92, -1.72, 0.26],
    ],
    [0.17, 0.175, 0.17],
    18,
    8,
  );
  bras(
    [
      [0.92, -1.7, 0.28],
      [0.52, -1.62, 0.56],
      [0.12, -1.44, 0.66],
      [-0.22, -1.33, 0.56],
      [-0.48, -1.29, 0.32],
      [-0.72, -1.27, 0.06],
    ],
    [0.175, 0.17, 0.135, 0.115, 0.13, 0.12],
    34,
    8,
  );
  for (const c of [1, -1]) {
    // manches
    piece(
      corps,
      boyau(
        [
          [0.5 * c, -0.64, 0.0],
          [0.7 * c, -0.84, c < 0 ? 0.06 : 0.01],
          [0.8 * c, -1.12, c < 0 ? 0.17 : 0.04],
          [0.84 * c, -1.24, c < 0 ? 0.21 : 0.07],
        ],
        [0.2, 0.25, 0.262, 0.27],
        18,
        22,
      ),
      tissu,
      c > 0 ? 9 : 10,
    );
  }
  // main posée sur le bras : un dos de main, puis quatre doigts qui en partent en éventail
  const main = new THREE.MeshLambertMaterial({ color: BLANC, emissive: 0x8a8a8a }),
    doigt = (pts: number[][], r: number[], seg: number, id: number) => {
      piece(corps, boyau(pts, r, seg), main, id).receiveShadow = false;
    }; // peau plus claire : les raccords s'effacent
  const dos = ellipsoideN(0.2, 0.275, 0.12, 32);
  dos.rotateZ(-0.42);
  dos.translate(0.6, -1.27, 0.43);
  piece(corps, dos, main, 20).receiveShadow = false;
  doigt(
    [
      [0.3, -1.5, 0.42],
      [0.46, -1.42, 0.44],
      [0.58, -1.3, 0.43],
    ],
    [0.13, 0.135, 0.15],
    14,
    20,
  );
  [
    [
      [0.57, -1.15, 0.43],
      [0.7, -1.015, 0.47],
      [0.86, -0.985, 0.44],
      [0.99, -1.02, 0.36],
    ],
    [
      [0.62, -1.23, 0.45],
      [0.77, -1.125, 0.49],
      [0.95, -1.105, 0.45],
      [1.1, -1.145, 0.34],
    ],
    [
      [0.65, -1.32, 0.46],
      [0.81, -1.24, 0.5],
      [0.98, -1.225, 0.45],
      [1.13, -1.265, 0.33],
    ],
    [
      [0.68, -1.42, 0.46],
      [0.84, -1.355, 0.48],
      [0.98, -1.34, 0.43],
      [1.1, -1.375, 0.33],
    ],
  ].forEach((d, i) => doigt(d, i < 3 ? [0.05, 0.08, 0.078, 0.068] : [0.045, 0.072, 0.07, 0.06], 22, 11 + i));
  // montre
  const mo = new THREE.Group();
  mo.position.set(0.0, -1.395, 0.665);
  mo.rotation.set(-0.1, -0.06, -0.28);
  corps.add(mo);
  piece(
    mo,
    boyau(
      [
        [-0.0, 0.16, 0.02],
        [0, 0.1, 0.11],
        [0, -0.1, 0.11],
        [0, -0.16, 0.02],
      ],
      [0.075, 0.085, 0.085, 0.075],
      12,
      14,
    ),
    noir,
    15,
  );
  const boite = (w: number, h: number, d: number, r: number) => {
    const s = new THREE.Shape(),
      a = w / 2 - r,
      b = h / 2 - r;
    s.absarc(a, b, r, 0, Math.PI / 2);
    s.absarc(-a, b, r, Math.PI / 2, Math.PI);
    s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5);
    s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
    return new THREE.ExtrudeGeometry(s, {
      depth: d,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2,
      curveSegments: 6,
    });
  };
  for (const [w, d, z, m] of [
    [0.33, 0.06, 0.13, noir],
    [0.27, 0.02, 0.195, peau],
    [0.215, 0.02, 0.222, plast],
  ] as const) {
    const b = new THREE.Mesh(boite(w, w, d, w * 0.2), m);
    b.position.z = z;
    b.userData.id = 15;
    mo.add(b);
  }

  // ----- casque autour du cou -----
  const arc: number[][] = [];
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (1.12 - i * 0.124);
    arc.push([Math.cos(a) * -0.5 * -1, -0.3 - 0.1 * Math.sin(a) * -1 - 0.06, -Math.sin(a) * 0.4 - 0.02]);
  }
  piece(corps, boyau(arc, [0.075, 0.085, 0.09, 0.085, 0.075], 40, 14), plast, 16);
  for (const [x, y, z, ry, rx] of [
    [-0.29, -0.57, 0.42, -0.42, 0.1],
    [0.36, -0.56, 0.42, 0.52, 0.1],
  ]) {
    const k = new THREE.Group();
    k.position.set(x, y, z);
    k.rotation.set(rx, ry, 0);
    k.scale.set(0.86, 1.05, 1);
    corps.add(k);
    const id = x < 0 ? 17 : 18,
      cyl = (r: number, h: number, z0: number, m: THREE.Material) => {
        const q = new THREE.CylinderGeometry(r, r, h, 40);
        q.rotateX(Math.PI / 2);
        const o = piece(k, q, m, id);
        o.position.z = z0;
        return o;
      };
    const tore = (r: number, t: number, z0: number, m: THREE.Material) => {
      const o = piece(k, new THREE.TorusGeometry(r, t, 12, 44), m, id);
      o.position.z = z0;
    };
    cyl(0.265, 0.16, -0.06, plast);
    tore(0.235, 0.045, 0.02, plast);
    tore(0.262, 0.013, -0.01, peau);
    cyl(0.2, 0.08, 0.06, plast);
    tore(0.172, 0.02, 0.105, peau);
    cyl(0.155, 0.03, 0.1, plast);
  }

  // ----- animation -----
  const but = { yaw: TH, pitch: 0, rx: 1, ry: 0 },
    vit = { yaw: 0, pitch: 0 },
    cur = { yaw: TH, pitch: 0 },
    ret = { yaw: TH, pitch: 0, v: 0, w: 0 };
  let clinT = 2,
    clinA = -1,
    saut = -1,
    clinOeil = -1;
  let images = 0;
  return {
    objet: racine,
    tete,
    corps,
    materiaux: { peau, cheveu },
    regarder(nx: number, ny: number) {
      // -1..1 : position du curseur autour du visage
      but.yaw = clamp(nx, -1.2, 1.2) * 0.74;
      but.pitch = clamp(ny, -1, 1) * 0.34;
      but.rx = clamp(nx * 1.7, -1, 1);
      but.ry = clamp(ny * 1.3, -1, 1);
    },
    pose(yaw: number, pitch = 0, rx = 1, ry = 0) {
      Object.assign(but, { yaw, pitch, rx, ry });
      Object.assign(cur, { yaw, pitch });
      Object.assign(ret, { yaw, pitch });
      vit.yaw = vit.pitch = 0;
      regard.x = rx;
      regard.y = ry;
    },
    reagir() {
      saut = 0;
      clinOeil = 0;
    },
    avancer(t: number, dt: number, calme = false) {
      // Le visage est peint une seule fois : on le renvoie peu après, au cas où le premier envoi se serait perdu.
      if (images < 90 && ++images % 30 === 0) tex.needsUpdate = true;
      dt = Math.min(dt, 0.04);
      for (const k of ['yaw', 'pitch'] as const) {
        vit[k] += ((but[k] - cur[k]) * 70 - vit[k] * 13) * dt;
        cur[k] += vit[k] * dt;
      }
      ret.v += ((cur.yaw - ret.yaw) * 160 - ret.v * 11) * dt;
      ret.yaw += ret.v * dt;
      ret.w += ((cur.pitch - ret.pitch) * 160 - ret.w * 11) * dt;
      ret.pitch += ret.w * dt;
      const q = 1 - Math.exp(-dt * 16);
      regard.x = lerp(regard.x, but.rx, q);
      regard.y = lerp(regard.y, but.ry, q);
      const s = calme ? 0 : Math.sin(t * 1.7);
      tete.rotation.set(cur.pitch, cur.yaw, -cur.yaw * 0.06 + s * 0.008, 'YXZ');
      tete.position.y = s * 0.008;
      coiffe.rotation.set((ret.pitch - cur.pitch) * 0.5, (ret.yaw - cur.yaw) * 0.5, 0);
      corps.rotation.y = cur.yaw * 0.16;
      corps.scale.set(1 + s * 0.003, 1 + s * 0.005, 1 + s * 0.006);
      if ((clinT -= dt) < 0) {
        clinA = 0;
        clinT = 2.2 + Math.random() * 3.5;
      }
      if (clinA >= 0) {
        clinA += dt / 0.2;
        regard.ouvert = Math.abs(1 - clinA * 2);
        if (clinA >= 1) {
          clinA = -1;
          regard.ouvert = 1;
        }
      }
      if (clinOeil >= 0) {
        clinOeil += dt / 0.75;
        regard.clin = clinOeil < 0.15 ? 1 - clinOeil / 0.15 : clinOeil < 0.7 ? 0 : (clinOeil - 0.7) / 0.3;
        regard.sourcil = Math.sin(Math.min(clinOeil, 1) * Math.PI);
        if (clinOeil >= 1) {
          clinOeil = -1;
          regard.clin = 1;
          regard.sourcil = 0;
        }
      }
      if (saut >= 0) {
        saut += dt / 0.7;
        const u = Math.min(saut, 1),
          h = Math.sin(u * Math.PI) * (1 - u * 0.3);
        corps.position.y = h * 0.16;
        corps.scale.y *= 1 + Math.cos(u * Math.PI * 2) * -0.03 * (1 - u);
        if (saut >= 1) {
          saut = -1;
          corps.position.y = 0;
        }
      }
      peindreYeux();
    },
  };
}
export type ModeleMascotte = ReturnType<typeof creerMascotte>;
