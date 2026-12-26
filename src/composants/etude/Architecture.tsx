'use client';

import { Fragment, useLayoutEffect, useRef } from 'react';
import { FAMILLES } from '@/contenu/outils';
import type { Projet } from '@/contenu/projets';
import { calme, gsap } from '@/lib/animation';
import { Chevron } from '../Logo';
import { TitreAnime } from '../TitreAnime';

/** Le trajet d'une donnée, bloc après bloc. */
export function Architecture({ note, etapes }: Projet['architecture']) {
  const section = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (calme()) return;
    const ctx = gsap.context(() => {
      gsap.from('.chaine > *', {
        scale: 0,
        duration: 0.5,
        stagger: 0.11,
        ease: 'back.out(1.7)',
        scrollTrigger: { trigger: '.chaine', start: 'top 78%' },
      });
    }, section);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={section} className="capot" data-fond="sombre">
      <div className="duotexte">
        <TitreAnime texte="Sous le capot" />
        <p className="!text-[clamp(18px,1.6vw,24px)] text-brume">{note}</p>
      </div>
      <div className="chaine">
        {etapes.map((e, i) => (
          <Fragment key={e.nom}>
            {i > 0 && <Chevron sens="ferme" />}
            <div className="bloc" style={{ background: FAMILLES[e.famille].fond, color: FAMILLES[e.famille].encre }}>
              <h3>{e.nom}</h3>
              <p className="font-semibold">{e.role}</p>
            </div>
          </Fragment>
        ))}
      </div>
    </section>
  );
}
