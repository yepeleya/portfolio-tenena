'use client';

import { Fragment, useLayoutEffect, useRef } from 'react';
import { calme, gsap } from '@/lib/animation';

/** Grand titre dont les mots montent l'un après l'autre quand il entre dans l'écran. */
export function TitreAnime({ texte, className, id }: { texte: string; className?: string; id?: string }) {
  const titre = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (calme()) return;
    const ctx = gsap.context(() => {
      gsap.from('.mot > span', {
        yPercent: 115,
        duration: 0.75,
        stagger: 0.06,
        ease: 'power4.out',
        scrollTrigger: { trigger: titre.current, start: 'top 85%' },
      });
    }, titre);
    return () => ctx.revert();
  }, []);
  return (
    <h2 ref={titre} id={id} className={className}>
      <span>
        {texte.split(' ').map((mot, i) => (
          <Fragment key={i}>
            {i > 0 && ' '}
            <span className="mot">
              <span>{mot}</span>
            </span>
          </Fragment>
        ))}
      </span>
    </h2>
  );
}
