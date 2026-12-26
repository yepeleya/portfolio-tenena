'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FAMILLES, OUTILS, type Outil } from '@/contenu/outils';
import { calme, gsap } from '@/lib/animation';
import type { SceneMascotte } from '@/mascotte/moteur';
import { Mascotte } from '../Mascotte';
import { TitreAnime } from '../TitreAnime';

const CADRE = { x: 0, y: 0.55, h: 3.5, fx: 0.5, fy: 0.42 };
const DEPART = OUTILS.find((o) => o.nom === 'Three.js')!;

export function Laboratoire() {
  const section = useRef<HTMLElement>(null);
  const table = useRef<HTMLDivElement>(null);
  const mots = useRef<HTMLDivElement>(null);
  const scene = useRef<SceneMascotte>(null);
  const [outil, setOutil] = useState<Outil>(DEPART);
  const famille = FAMILLES[outil.famille];
  const premier = useRef(true);

  const cases = () => [...table.current!.querySelectorAll('button')];

  useLayoutEffect(() => {
    if (calme()) return;
    const ctx = gsap.context(() => {
      gsap.from('.tableau button', {
        y: () => 120 + Math.random() * 260,
        rotate: () => Math.random() * 40 - 20,
        autoAlpha: 0,
        duration: 0.8,
        ease: 'back.out(1.3)',
        stagger: { each: 0.035, from: 'random' },
        scrollTrigger: { trigger: '.tableau', start: 'top 82%' },
      });
    }, section);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (premier.current) {
      premier.current = false;
      return;
    }
    if (calme()) return;
    gsap.fromTo(
      mots.current!.children,
      { y: 22, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.05, ease: 'power3.out', overwrite: true },
    );
    // Avec une souris, la famille choisie ressort et les autres s'effacent un peu.
    const survol = matchMedia('(hover: hover)').matches;
    cases().forEach((c, i) =>
      gsap.to(c, {
        opacity: !survol || OUTILS[i].famille === outil.famille ? 1 : 0.38,
        scale: OUTILS[i] === outil ? 0.94 : 1,
        duration: 0.35,
        ease: 'back.out(2.5)',
        overwrite: 'auto',
      }),
    );
  }, [outil]);

  const relever = () => {
    if (!calme()) gsap.to(cases(), { opacity: 1, scale: 1, duration: 0.4, overwrite: 'auto' });
  };

  return (
    <section ref={section} id="laboratoire" className="labo" data-fond="sombre">
      <TitreAnime texte="Le laboratoire." />
      <p className="text-brume">
        Mes outils, rangés comme des éléments. Choisissez une case : la mascotte la regarde et la fiche change.
      </p>
      <div
        ref={table}
        className="tableau"
        onPointerLeave={relever}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && relever()}
      >
        <div className="fiche" style={{ background: famille.fond, color: famille.encre }}>
          <Mascotte
            cadre={CADRE}
            surScene={(s) => void (scene.current = s)}
            cible={() => {
              const r = table.current?.querySelector('[aria-pressed=true]')?.getBoundingClientRect();
              return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, d: innerWidth * 0.28 } : null;
            }}
          />
          <div ref={mots} className="mots" aria-live="polite">
            <h3>{outil.nom}</h3>
            <p>{outil.texte}</p>
          </div>
        </div>
        {OUTILS.map((o) => (
          <button
            key={o.symbole}
            type="button"
            aria-pressed={o === outil}
            style={{
              gridArea: `${o.ligne}/${o.colonne}`,
              background: FAMILLES[o.famille].fond,
              color: FAMILLES[o.famille].encre,
            }}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setOutil(o)}
            onFocus={() => setOutil(o)}
            onClick={() => {
              setOutil(o);
              scene.current?.reagir();
            }}
          >
            <b aria-hidden="true">{o.symbole}</b>
            {o.nom}
          </button>
        ))}
      </div>
      <ul className="familles">
        {Object.values(FAMILLES).map((f) => (
          <li key={f.nom}>
            <i style={{ background: f.fond }} />
            {f.nom}
          </li>
        ))}
      </ul>
    </section>
  );
}
