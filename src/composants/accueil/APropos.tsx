'use client';

import { useLayoutEffect, useRef } from 'react';
import { PARCOURS, SITE } from '@/contenu/site';
import { calme, gsap } from '@/lib/animation';
import { Mascotte } from '../Mascotte';
import { TitreAnime } from '../TitreAnime';

const CADRE = { x: 0.02, y: 0.98, h: 2.75, fx: 0.5, fy: 0.5 };

export function APropos() {
  const section = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (calme()) return;
    const ctx = gsap.context(() => {
      gsap.from('.rond', {
        xPercent: -45,
        rotate: -14,
        ease: 'none',
        scrollTrigger: { trigger: '.portrait', start: 'top bottom', end: 'top 20%', scrub: 0.5 },
      });
      // Les slashs se tracent de bas en haut, dans l'ordre des dates.
      gsap.from('.parcours line', {
        strokeDashoffset: 1,
        duration: 0.7,
        stagger: 0.16,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: '.parcours', start: 'top 75%' },
      });
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={section} id="a-propos" className="apropos">
      <div className="portrait">
        <div className="rond">
          <Mascotte cadre={CADRE} />
        </div>
        <div>
          <TitreAnime texte="Moi, c’est Tenena." />
          <p className="mt-9 max-w-[25em] text-[clamp(20px,1.75vw,26px)] leading-[1.45]">
            Derrière TeneLab, il y a une conviction : la qualité du code, la sécurité et l’expérience comptent autant
            que ce qui se voit.
          </p>
          <p className="mt-6 max-w-[32em] text-encre">
            J’ai commencé par le génie logiciel, puis j’ai rejoint une école d’arts et d’images numériques. Je travaille
            depuis à l’endroit où les deux se croisent.
          </p>
          {SITE.cv && (
            <a className="bouton noir mt-9" href={SITE.cv} download>
              Télécharger mon CV
            </a>
          )}
        </div>
      </div>
      <ol className="parcours">
        {PARCOURS.map((e) => (
          <li key={e.quand}>
            <svg viewBox="0 0 140 250" aria-hidden="true">
              <line
                x1="13"
                y1="243"
                x2="127"
                y2="7"
                stroke="var(--color-rouge)"
                strokeWidth="28"
                pathLength="1"
                strokeDasharray="1 1"
              />
            </svg>
            <h3>{e.quand}</h3>
            <p>{e.texte}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
