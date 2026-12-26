'use client';

import { useLayoutEffect, useRef } from 'react';
import { MENU } from '@/contenu/site';
import { calme, gsap } from '@/lib/animation';
import { Lien } from './Cadre';
import { Logo } from './Logo';

export function Pied() {
  const pied = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (calme()) return;
    const ctx = gsap.context(() => {
      gsap.from('.geant svg', {
        yPercent: 70,
        ease: 'none',
        scrollTrigger: { trigger: '.geant', start: 'top bottom', end: 'bottom bottom', scrub: true },
      });
    }, pied);
    return () => ctx.revert();
  }, []);
  return (
    <footer ref={pied} className="pied" data-fond="sombre">
      <nav aria-label="Pied de page">
        <ul>
          {[...MENU, { nom: 'Contact', ancre: 'contact' }].map((l) => (
            <li key={l.ancre}>
              <Lien href={`/#${l.ancre}`}>{l.nom}</Lien>
            </li>
          ))}
        </ul>
      </nav>
      <div className="geant">
        <Logo encre="#fff" />
      </div>
      <p className="text-brume">Tenena Yeo, TeneLab.</p>
    </footer>
  );
}
