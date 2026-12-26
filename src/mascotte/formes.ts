// Mascotte TeneLab en 3D. Les traits du visage reprennent les tracés du logo,
// projetés sur une tête modélisée : vue de trois quarts, elle redonne le dessin d'origine.
import * as THREE from 'three';

export const NOIR = 0x080808,
  BLANC = 0xffffff;
export const TH = (35 * Math.PI) / 180; // angle de la tête dans le logo
export const px = (x: number) => (x - 300) / 250,
  py = (y: number) => (560 - y) / 250;
export const clamp = THREE.MathUtils.clamp,
  lerp = THREE.MathUtils.lerp;

// Tracés du logo (repère 600 x 1050)
export const TRAITS = {
  levre: 'M427 521c10-5 15-14 4-11c-7 3-31 3-40 0c-5-2-7 0-4 4c8 8 28 11 40 7z',
  sourire:
    'M431 489c14-2 23-4 34-10c17-8 16-15-1-8c-8 4-18 7-29 9c-33 6-98-7-98-20c1-5-4-6-10-2c-6 4-6 9 0 9c2 0 4 1 6 2c15 9 23 13 37 17c17 4 44 6 61 3z',
  moustacheG: 'M416 466c9-4 8-13-1-15c-13-4-55 1-59 7c-2 3 0 5 7 6c6 0 27 3 30 3c7 1 20 0 23-1z',
  moustacheD: 'M454 465c19-3 24-5 21-9c-5-8-39-9-43-1c-3 9 4 12 22 10z',
  oeil: 'M341 417c27-5 44-25 46-56c0-5 1-10 2-11c1-5-4-7-21-8c-38-3-86 3-102 12l-2 2l0 6c2 36 38 61 77 55z',
  blanc: 'M275 363C298 353 340 349 376 352C378 372 371 391 352 402C335 411 315 410 300 400C286 391 277 377 275 363z',
  sourcil: 'M264 316c28-17 55-23 88-19c6 1 7 1 20 5c10 3 12 2 12-9c0-13-8-18-30-20c-42-4-78 9-95 34c-8 12-7 15 5 9z',
};
/**
 * Dessin destiné à devenir une texture. Il est gardé en mémoire centrale : sur certaines cartes graphiques,
 * une toile accélérée envoyée à WebGL juste après avoir été peinte arrive noire.
 */
export const pinceau = (toile: HTMLCanvasElement) => toile.getContext('2d', { willReadFrequently: true })!;

export type Point = [number, number];
type NomTrait = keyof typeof TRAITS;
export const cache: Partial<Record<NomTrait, Point[]>> = {};
export function points(nom: NomTrait): Point[] {
  const connu = cache[nom];
  if (connu) return connu;
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', TRAITS[nom]);
  const L = p.getTotalLength(),
    n = Math.ceil(L / 2.5),
    out: Point[] = [];
  for (let i = 0; i < n; i++) {
    const q = p.getPointAtLength((L * i) / n);
    out.push([q.x, q.y]);
  }
  cache[nom] = out;
  return out;
}
// point du logo -> (phi, y) sur la tête vue de face
export const versTete = (x: number, y: number, r = 0.735): Point => [
  Math.asin(clamp(px(x) / r, -0.995, 0.995)) - TH,
  py(y),
];

// ---------- forme de la tête ----------
export const PROFIL = [
  // y, demi-largeur, avant, arrière
  [-0.13, 0.02, 0.54, -0.46],
  [-0.1, 0.2, 0.7, -0.3],
  [-0.03, 0.33, 0.77, -0.12],
  [0.08, 0.45, 0.785, 0.1],
  [0.22, 0.555, 0.765, 0.32],
  [0.4, 0.64, 0.745, 0.5],
  [0.6, 0.7, 0.73, 0.6],
  [0.85, 0.735, 0.725, 0.64],
  [1.1, 0.74, 0.72, 0.64],
  [1.35, 0.7, 0.67, 0.6],
  [1.55, 0.57, 0.55, 0.5],
  [1.7, 0.3, 0.3, 0.3],
  [1.74, 0.02, 0.02, 0.02],
];
export function section(y: number): [number, number, number] {
  let i = 0;
  while (i < PROFIL.length - 2 && y > PROFIL[i + 1][0]) i++;
  const p = (k: number) => PROFIL[clamp(k, 0, PROFIL.length - 1)],
    a = p(i - 1),
    b = p(i),
    c = p(i + 1),
    d = p(i + 2);
  const t = clamp((y - b[0]) / (c[0] - b[0]), 0, 1),
    cr = (j: number) => {
      const v =
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      return v;
    };
  return [cr(1), cr(2), cr(3)];
}
export function surface(phi: number, y: number, d = 0, v = new THREE.Vector3()) {
  const [w, f, b] = section(y);
  const zc = (f - b) / 2,
    dz = (f + b) / 2; // ellipse décalée vers l'avant pour la mâchoire
  return v.set((w + d) * Math.sin(phi), y, zc + (dz + d) * Math.cos(phi));
}
export function nappe(p0: number, p1: number, y0: number, y1: number, nu: number, nv: number, d: number) {
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = [],
    v = new THREE.Vector3();
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = i / nu,
        w = j / nv;
      surface(lerp(p0, p1, u), lerp(y0, y1, w), d, v);
      pos.push(v.x, v.y, v.z);
      uv.push(u, w);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i,
        b = a + 1,
        c = a + nu + 1,
        e = c + 1;
      idx.push(a, b, c, b, e, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// ---------- outils ----------
// Chaque pièce porte un numéro : le trait d'encre est tracé là où deux numéros se touchent (voir creerRendu).
export function piece(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, id = 1) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  m.userData.id = id;
  parent.add(m);
  return m;
}
// boyau à rayon variable le long d'une courbe
export function boyau(pts: number[][], rayons: number[], seg = 28, tour = 18) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]))),
    F = c.computeFrenetFrames(seg);
  const pos: number[] = [],
    idx: number[] = [],
    v = new THREE.Vector3(),
    R = (t: number) => {
      const k = t * (rayons.length - 1),
        i = Math.min(Math.floor(k), rayons.length - 2);
      return lerp(rayons[i], rayons[i + 1], THREE.MathUtils.smoothstep(k - i, 0, 1));
    };
  const cap = 5;
  for (let i = -cap; i <= seg + cap; i++) {
    const k = clamp(i, 0, seg),
      t = k / seg,
      o = i < 0 ? -i / cap : i > seg ? (i - seg) / cap : 0,
      r = R(t) * Math.cos(((o * Math.PI) / 2) * 0.98),
      q = R(t) * Math.sin((o * Math.PI) / 2) * (i < 0 ? -1 : 1) * 0.7;
    c.getPointAt(t, v);
    v.addScaledVector(F.tangents[k], o ? q : 0);
    for (let j = 0; j < tour; j++) {
      const a = (j / tour) * Math.PI * 2,
        C = Math.cos(a) * r,
        S = Math.sin(a) * r,
        n = F.normals[k],
        b = F.binormals[k];
      pos.push(v.x + n.x * C + b.x * S, v.y + n.y * C + b.y * S, v.z + n.z * C + b.z * S);
    }
  }
  const N = seg + cap * 2;
  for (let i = 0; i < N; i++)
    for (let j = 0; j < tour; j++) {
      const a = i * tour + j,
        b = i * tour + ((j + 1) % tour),
        d = a + tour,
        e = b + tour;
      idx.push(a, b, d, b, e, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
export const ellipsoide = (a: number, b: number, c: number, s = 32) =>
  new THREE.SphereGeometry(1, s, Math.round(s * 0.7)).scale(a, b, c);
export function ellipsoideN(a: number, b: number, c: number, s: number) {
  const g = ellipsoide(a, b, c, s);
  g.computeVertexNormals();
  return g;
}
