'use client';

import { useRef } from 'react';
import { calme, gsap } from '@/lib/animation';

const BARRES = 9;

/** Neuf slashs tendus comme des cordes : le pointeur les étire, ils claquent quand il s'en va. */
export function SlashElastique() {
  const zone = useRef<HTMLDivElement>(null);
  const barres = () => [...zone.current!.children] as HTMLElement[];

  const tendre = (x: number) => {
    if (calme()) return;
    barres().forEach((b) => {
      const r = b.getBoundingClientRect();
      const d = (x - (r.left + r.width / 2)) / 120;
      const force = Math.exp(-d * d);
      gsap.to(b, { scaleY: 1 + force * 0.75, x: -Math.sign(d) * force * 7, duration: 0.25, overwrite: true });
    });
  };
  const relacher = () => {
    if (!calme()) gsap.to(barres(), { scaleY: 1, x: 0, duration: 1.3, ease: 'elastic.out(1.2,.25)', overwrite: true });
  };
  const vague = () => {
    if (calme()) return;
    gsap
      .timeline()
      .to(barres(), { scaleY: 1.8, duration: 0.16, stagger: 0.05, ease: 'power2.out', overwrite: true })
      .to(barres(), { scaleY: 1, x: 0, duration: 1.2, stagger: 0.05, ease: 'elastic.out(1.2,.25)' }, 0.16);
  };

  return (
    <article
      className="essai elastique"
      data-fond="sombre"
      onPointerMove={(e) => tendre(e.clientX)}
      onPointerLeave={relacher}
    >
      <div ref={zone} className="barres" aria-hidden="true">
        {Array.from({ length: BARRES }, (_, i) => (
          <i key={i} className={i === 4 ? 'rouge' : undefined} />
        ))}
      </div>
      <div className="bas">
        <h3>Slash élastique</h3>
        <button type="button" className="bouton blanc" onClick={vague}>
          Faire vibrer
        </button>
      </div>
    </article>
  );
}
