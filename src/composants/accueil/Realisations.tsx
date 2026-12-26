'use client';

import { useLayoutEffect, useRef } from 'react';
import { PROJETS } from '@/contenu/projets';
import { calme, gsap } from '@/lib/animation';
import { Lien } from '../Cadre';
import { Navigateur, Telephone } from '../Capture';
import { Mascotte } from '../Mascotte';
import { TitreAnime } from '../TitreAnime';

const CADRE = { x: 0, y: 1.12, h: 2.95, fx: 0.5, fy: 0.5 };

export function Realisations() {
  const section = useRef<HTMLElement>(null);
  const survol = useRef<HTMLElement | null>(null);
  const [premier, ...autres] = PROJETS;

  useLayoutEffect(() => {
    if (calme()) return;
    const ctx = gsap.context(() => {
      gsap.from('.panneau .mascotte', {
        yPercent: 78,
        ease: 'back.out(1.6)',
        duration: 0.9,
        scrollTrigger: { trigger: '.panneau .vitrine', start: 'top 62%', toggleActions: 'play none none reverse' },
      });
      gsap.from('.panneau .cadre-capture', {
        xPercent: 26,
        rotate: 2.5,
        ease: 'none',
        scrollTrigger: { trigger: '.panneau', start: 'top bottom', end: 'top 15%', scrub: 0.5 },
      });
      gsap.utils.toArray<HTMLElement>('.duo article').forEach((a) => {
        gsap.from(a.querySelector('.telephone'), {
          yPercent: 60,
          ease: 'none',
          scrollTrigger: { trigger: a, start: 'top 60%', end: 'bottom bottom', scrub: 0.6 },
        });
      });
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={section} id="realisations" className="realisations">
      <TitreAnime texte="Des projets montrés comme ils sont." />
      <article className="panneau" data-fond="sombre">
        <div className="infos">
          <h3>{premier.nom}</h3>
          <p>{premier.phrase}</p>
          <Lien className="bouton blanc" href={`/realisations/${premier.slug}`}>
            Ouvrir l’étude de cas
          </Lien>
        </div>
        <div className="vitrine">
          <Mascotte
            cadre={CADRE}
            cible={() => {
              const r = survol.current?.getBoundingClientRect();
              return r ? { x: r.left + r.width * 0.45, y: r.top + r.height * 0.8 } : null;
            }}
          />
          <div className="cadre-capture relative">
            <Lien
              className="block"
              href={`/realisations/${premier.slug}`}
              aria-label={`Ouvrir l’étude de cas ${premier.nom}`}
              data-curseur="Ouvrir l’étude"
              onPointerEnter={(e) => (survol.current = e.currentTarget)}
              onPointerLeave={() => (survol.current = null)}
            >
              <Navigateur capture={premier.bureau} sizes="(max-width: 820px) 160vw, 66vw" defile />
            </Lien>
          </div>
        </div>
      </article>
      <div className="duo">
        {autres.map((p) => (
          <article key={p.slug} className={`f-${p.couleur}`}>
            <h3>{p.nom}</h3>
            <p>{p.phrase}</p>
            <div>
              <Lien
                className="bouton noir"
                href={`/realisations/${p.slug}`}
                aria-label={`Ouvrir l’étude de cas ${p.nom}`}
              >
                Ouvrir l’étude de cas
              </Lien>
            </div>
            <div className="vitrine">
              <Lien
                className="block"
                href={`/realisations/${p.slug}`}
                aria-hidden="true"
                tabIndex={-1}
                data-curseur="Ouvrir l’étude"
              >
                <Navigateur capture={p.bureau} sizes="(max-width: 820px) 160vw, 46vw" defile />
                <Telephone capture={p.mobile} sizes="(max-width: 820px) 28vw, 13vw" />
              </Lien>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
