'use client';

import { useEffect, useRef, useState } from 'react';
import { adresse } from '@/lib/adresse';
import { calme, gsap, petit } from '@/lib/animation';

const ANGLES = 17;
const HAUTEURS = 7;
const TETES = 8;
const borner = (v: number) => Math.max(-1, Math.min(1, v));

/** Huit têtes qui suivent le pointeur, chacune avec son propre retard. */
export function Regard() {
  const zone = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    if (calme()) return;
    const el = zone.current!;
    const canvas = toile.current!;
    const x = canvas.getContext('2d')!;
    const taille = petit() ? 200 : 300;
    const tetes = Array.from({ length: TETES }, (_, i) => ({ u: 0.6, v: 0, lenteur: 3 + ((i * 5) % 8) * 1.1 }));
    const pointeur = { x: innerWidth, y: 0 };
    let image: HTMLCanvasElement | null = null;
    let visible = false;
    let annule = false;
    let derniere = '';

    const suivre = (e: PointerEvent) => Object.assign(pointeur, { x: e.clientX, y: e.clientY });

    const dessiner = (_: number, ms: number) => {
      if (!image || !visible) return;
      const r = el.getBoundingClientRect();
      const d = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round(r.width * d);
      const h = Math.round(r.height * d);
      if (canvas.width !== w || canvas.height !== h) {
        Object.assign(canvas, { width: w, height: h });
        derniere = '';
      }
      const poses = tetes.map((t, i) => {
        const cx = r.left + (((i % 4) + 0.5) * r.width) / 4;
        const cy = r.top + ((Math.floor(i / 4) + 0.5) * r.height) / 2;
        const a = 1 - Math.exp((-ms / 1000) * t.lenteur);
        t.u += (borner((pointeur.x - cx) / 420) - t.u) * a;
        t.v += (borner((pointeur.y - cy) / 380) - t.v) * a;
        return [Math.round(((t.u + 1) / 2) * (ANGLES - 1)), Math.round(((t.v + 1) / 2) * (HAUTEURS - 1))];
      });
      const cle = poses.join();
      if (cle === derniere) return;
      derniere = cle;
      x.clearRect(0, 0, w, h);
      const c = Math.min(w / 4, h / 2);
      poses.forEach(([col, lig], i) => {
        const px = (((i % 4) + 0.5) * w) / 4 - c / 2;
        const py = ((Math.floor(i / 4) + 0.5) * h) / 2 - c / 2;
        x.drawImage(image!, col * taille, lig * taille, taille, taille, px, py, c, c);
      });
    };

    const vue = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (!visible || image) return;
        void import('@/mascotte/moteur')
          .then((m) => m.planche(ANGLES, HAUTEURS, taille, () => annule))
          .then((p) => {
            if (annule) return;
            image = p;
            setPret(true);
          })
          .catch(() => {}); // Sans WebGL, les têtes dessinées restent.
      },
      { rootMargin: '300px' },
    );
    vue.observe(el);
    addEventListener('pointermove', suivre, { passive: true });
    addEventListener('pointerdown', suivre, { passive: true });
    gsap.ticker.add(dessiner);
    return () => {
      annule = true;
      vue.disconnect();
      removeEventListener('pointermove', suivre);
      removeEventListener('pointerdown', suivre);
      gsap.ticker.remove(dessiner);
    };
  }, []);

  return (
    <article className="essai regard">
      <div ref={zone} className="tetes" aria-hidden="true">
        {!pret && (
          <div className="dessins">
            {Array.from({ length: TETES }, (_, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={adresse('/marque/tete.svg')} alt="" loading="lazy" />
            ))}
          </div>
        )}
        <canvas ref={toile} />
      </div>
      <h3>Le regard</h3>
      <p className="mt-2 text-encre">Huit têtes qui suivent le pointeur, chacune avec son retard.</p>
    </article>
  );
}
