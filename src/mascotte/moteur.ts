import { calme, gsap, petit, souris } from '@/lib/animation';
import { creerMascotte, type ModeleMascotte } from './modele';
import { creerRendu, type Cadre } from './rendu';

export type CadreScene = Cadre & { fx: number; fy: number };
/** Point que la mascotte doit regarder, en pixels dans la fenêtre. `d` règle l'amplitude du mouvement. */
export type Cible = () => { x: number; y: number; d?: number } | null;

// Un seul contexte WebGL pour tout le site : chaque scène est peinte dedans, puis recopiée dans son canevas 2D.
let rendu: ReturnType<typeof creerRendu> | null = null;
const libres: ModeleMascotte[] = [];
const scenes = new Set<SceneMascotte>();
const pointeur = { x: 0, y: 0, actif: 0 };
let demarre = false;
let avant = 0;

function suivrePointeur(e: PointerEvent) {
  pointeur.x = e.clientX;
  pointeur.y = e.clientY;
  pointeur.actif = performance.now();
}

function boucle() {
  const t = performance.now() / 1000;
  const dt = t - avant;
  avant = t;
  if (document.hidden) return;
  for (const s of scenes) if (s.visible) s.dessiner(t, dt);
}

function demarrer() {
  rendu ??= creerRendu();
  if (demarre) return;
  demarre = true;
  avant = performance.now() / 1000;
  addEventListener('pointermove', suivrePointeur, { passive: true });
  addEventListener('pointerdown', suivrePointeur, { passive: true });
  gsap.ticker.add(boucle);
}

function arreter() {
  demarre = false;
  removeEventListener('pointermove', suivrePointeur);
  removeEventListener('pointerdown', suivrePointeur);
  gsap.ticker.remove(boucle);
}

export class SceneMascotte {
  visible = false;
  private modele: ModeleMascotte;
  private ctx: CanvasRenderingContext2D;
  private vue: IntersectionObserver;
  private flanerie = 0;
  private peinte = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private cadre: CadreScene,
    private cible?: Cible,
    private prete?: () => void,
  ) {
    demarrer();
    this.ctx = canvas.getContext('2d')!;
    this.modele = libres.pop() ?? creerMascotte();
    this.modele.pose(0.611, 0, 1, 0);
    this.modele.objet.visible = false;
    rendu!.scene.add(this.modele.objet);
    this.vue = new IntersectionObserver((es) => (this.visible = es[es.length - 1].isIntersecting), {
      rootMargin: '80px',
    });
    this.vue.observe(canvas);
    canvas.addEventListener('pointerdown', this.reagir);
    scenes.add(this);
  }

  reagir = () => this.modele.reagir();

  private suivre(t: number) {
    const r = this.canvas.getBoundingClientRect();
    const fx = r.left + r.width * this.cadre.fx;
    const fy = r.top + r.height * this.cadre.fy;
    const c = this.cible?.();
    const recent = pointeur.actif && performance.now() - pointeur.actif < (souris() ? 9000 : 2500);
    if (c) this.modele.regarder((c.x - fx) / (c.d ?? innerWidth * 0.42), (c.y - fy) / (c.d ?? innerHeight * 0.5));
    else if (recent)
      this.modele.regarder((pointeur.x - fx) / (innerWidth * 0.42), (pointeur.y - fy) / (innerHeight * 0.5));
    else if (!calme() && t > this.flanerie) {
      // Personne ne bouge : la mascotte regarde autour d'elle, et revient souvent à la pose du logo.
      this.flanerie = t + 1.6 + Math.random() * 2.2;
      if (Math.random() < 0.5) this.modele.regarder(0.83, 0);
      else this.modele.regarder(Math.random() * 1.7 - 0.85, Math.random() * 0.6 - 0.3);
    }
  }

  dessiner(t: number, dt: number) {
    const densite = Math.min(devicePixelRatio || 1, petit() ? 1.75 : 2);
    const w = Math.round(this.canvas.clientWidth * densite);
    const h = Math.round(this.canvas.clientHeight * densite);
    if (!w || !h) return;
    if (this.canvas.width !== w || this.canvas.height !== h) Object.assign(this.canvas, { width: w, height: h });
    this.suivre(t);
    this.modele.avancer(t, dt, calme());
    rendu!.peindre(this.modele, this.cadre, w, h);
    this.ctx.clearRect(0, 0, w, h);
    this.ctx.drawImage(rendu!.rendu.domElement, 0, 0, w, h, 0, 0, w, h);
    if (!this.peinte) {
      this.peinte = true;
      this.prete?.();
    }
  }

  detruire() {
    scenes.delete(this);
    this.vue.disconnect();
    this.canvas.removeEventListener('pointerdown', this.reagir);
    rendu!.scene.remove(this.modele.objet);
    libres.push(this.modele);
    if (!scenes.size) arreter();
  }
}

/**
 * Planche de têtes pré-rendues sous plusieurs angles : l'expérience « Le regard » affiche huit têtes
 * sans recalculer huit scènes 3D à chaque image. Le travail est étalé pour ne pas bloquer la page.
 */
export async function planche(colonnes: number, lignes: number, taille: number, annule: () => boolean) {
  rendu ??= creerRendu();
  const m = libres.pop() ?? creerMascotte();
  const c = document.createElement('canvas');
  c.width = colonnes * taille;
  c.height = lignes * taille;
  const x = c.getContext('2d')!;
  rendu.scene.add(m.objet);
  m.objet.visible = false;
  m.corps.children.forEach((o) => (o.visible = o === m.tete));
  for (let l = 0; l < lignes && !annule(); l++) {
    for (let k = 0; k < colonnes; k++) {
      const u = (k / (colonnes - 1)) * 2 - 1;
      const v = (l / (lignes - 1)) * 2 - 1;
      m.pose(u * 0.62, v * 0.3, Math.max(-1, Math.min(1, u * 1.4)), v);
      m.avancer(0, 0, true);
      rendu.peindre(m, { x: 0, y: 1, h: 2.65 }, taille, taille);
      x.drawImage(rendu.rendu.domElement, 0, 0, taille, taille, k * taille, l * taille, taille, taille);
    }
    await new Promise((r) => setTimeout(r));
  }
  m.corps.children.forEach((o) => (o.visible = true));
  rendu.scene.remove(m.objet);
  libres.push(m);
  return c;
}
