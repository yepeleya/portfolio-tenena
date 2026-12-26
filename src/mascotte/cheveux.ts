import * as THREE from 'three';
import { PROFIL, clamp, lerp, section, pinceau, type Point } from './formes';

// Cheveux : une seule masse bouclée, sculptée d'un bloc ----------
// Ligne d'implantation du logo : front arrondi, coin, tempe rentrée, patte, tour d'oreille, nuque. (degrés, hauteur)
export const DEG = Math.PI / 180,
  DEMI: Point[] = [
    [0, 1.475],
    [22, 1.45],
    [40, 1.4],
    [53, 1.325],
    [54, 1.21],
    [57, 1.09],
    [65, 0.95],
    [62, 0.76],
    [66, 0.55],
    [74, 0.56],
    [80, 0.7],
    [96, 0.74],
    [108, 0.6],
    [114, 0.42],
    [140, 0.33],
    [180, 0.31],
  ];
export const LIGNE: Point[] = [
    ...DEMI.slice(1)
      .reverse()
      .map(([a, y]): Point => [-a, y]),
    ...DEMI,
  ],
  AX = 0.72;
function versCheveux(phi: number, y: number) {
  // distance signée à la ligne, positive côté cheveux
  let m = 9,
    dedans = false;
  const X = phi * AX,
    P = LIGNE;
  for (let i = 0; i < P.length - 1; i++) {
    const ax = P[i][0] * DEG * AX,
      ay = P[i][1],
      bx = P[i + 1][0] * DEG * AX,
      by = P[i + 1][1],
      vx = bx - ax,
      vy = by - ay;
    const t = clamp(((X - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1);
    m = Math.min(m, Math.hypot(X - ax - vx * t, y - ay - vy * t));
    if (ax <= X !== bx <= X && y > ay + (vy * (X - ax)) / vx) dedans = !dedans;
  }
  return dedans ? m : -m;
}
let formeCheveux: THREE.BufferGeometry | null = null,
  reliefCheveux: THREE.CanvasTexture | null = null;
export function cheveux() {
  if (formeCheveux) return formeCheveux;
  const C = new THREE.Vector3(0, 1.12, -0.12),
    lobes: [THREE.Vector3, number][] = [],
    N = 54,
    or = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - ((i + 0.5) / N) * 2,
      r = Math.sqrt(1 - y * y),
      a = i * or + 0.5;
    const p = new THREE.Vector3(Math.cos(a) * r * 0.885, 1.27 + y * 0.685, -0.21 + Math.sin(a) * r * 0.78);
    if (p.y > 0.56) lobes.push([p.sub(C), 0.238 + 0.018 * Math.sin(i * 7.3)]);
  }
  const g = new THREE.SphereGeometry(1, 300, 190);
  g.rotateX(-2.2); // les pôles de la sphère tombent hors de vue
  const p = g.attributes.position,
    d = new THREE.Vector3();
  const dans = (s: number) => {
    const x = d.x * s,
      y = C.y + d.y * s,
      z = C.z + d.z * s;
    if (y <= PROFIL[0][0] || y >= 1.735) return false;
    const [w, f, b] = section(y),
      zc = (f - b) / 2,
      dz = (f + b) / 2;
    return (x / w) ** 2 + ((z - zc) / dz) ** 2 < 1;
  };
  for (let i = 0; i < p.count; i++) {
    d.fromBufferAttribute(p, i).normalize();
    let a = 0,
      b = 1.6;
    for (let k = 0; k < 14; k++) {
      const m = (a + b) / 2;
      if (dans(m)) a = m;
      else b = m;
    }
    const y = C.y + d.y * a;
    let ligne;
    if (y > 1.68) ligne = 1;
    else {
      const [w, f, q] = section(y),
        zc = (f - q) / 2,
        dz = (f + q) / 2;
      ligne = versCheveux(Math.atan2((d.x * a) / w, (C.z + d.z * a - zc) / dz), y);
    }
    let r = 0;
    if (ligne > 0)
      for (const [c, R] of lobes) {
        const t = d.dot(c),
          h = R * R - c.lengthSq() + t * t;
        if (h > 0) r = Math.max(r, t + Math.sqrt(h));
      }
    const u = clamp(ligne / 0.17, 0, 1),
      k = ligne > 0 ? Math.sqrt(1 - (1 - u) ** 2) : 0;
    r = lerp(a - 0.03, Math.max(r, a + 0.06), k);
    p.setXYZ(i, C.x + d.x * r, C.y + d.y * r, C.z + d.z * r);
  }
  g.computeVertexNormals();
  const n = g.attributes.normal,
    L = 301; // referme la couture de la sphère
  for (let j = 0; j <= 190; j++) {
    const a = j * L,
      b = a + 300,
      v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z);
    n.setXYZ(b, v.x, v.y, v.z);
  }
  formeCheveux = g;
  return g;
}
export function boucles() {
  // relief fin : des boucles enroulées, dessinées une fois
  if (reliefCheveux) return reliefCheveux;
  const W = 2048,
    H = 1024,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = pinceau(c);
  x.fillStyle = '#000';
  x.fillRect(0, 0, W, H);
  x.lineCap = 'round';
  let s = 7;
  const h = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5200; i++) {
    const v = Math.acos(1 - 2 * h()) / Math.PI,
      px0 = h() * W,
      py0 = v * H,
      e = 1 / Math.max(0.12, Math.sin(v * Math.PI)),
      R = 15 + h() * 9,
      a0 = h() * 6.28,
      sens = h() < 0.5 ? 1 : -1,
      l = 110 + h() * 145;
    for (const dx of [-W, 0, W]) {
      if (px0 + dx < -R * e || px0 + dx > W + R * e) continue;
      for (const [ep, lu] of [
        [8, l * 0.35],
        [5, l * 0.7],
        [2.2, l],
      ]) {
        x.strokeStyle = `rgb(${lu},${lu},${lu})`;
        x.lineWidth = ep;
        x.beginPath();
        for (let k = 0; k <= 26; k++) {
          const t = k / 26,
            a = a0 + sens * t * 9.5,
            r = R * (1 - t * 0.8);
          x.lineTo(px0 + dx + Math.cos(a) * r * e, py0 + Math.sin(a) * r);
        }
        x.stroke();
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  reliefCheveux = t;
  return t;
}
