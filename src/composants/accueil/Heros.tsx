'use client';

import { useLayoutEffect, useRef } from 'react';
import { SITE } from '@/contenu/site';
import { ScrollTrigger, calme, gsap, petit } from '@/lib/animation';
import type { SceneMascotte } from '@/mascotte/moteur';
import { Lien } from '../Cadre';
import { Chevron } from '../Logo';
import { Mascotte } from '../Mascotte';
import { Intro } from './Intro';

const CADRE = { x: 0.03, y: 0.383, h: 4.706, fx: 0.55, fy: 0.46 };
const TITRE = ['Je conçois', 'des produits', 'numériques', 'qui ont du', 'caractère.'];

/** Position du slash au repos, en pixels. Mêmes valeurs que les variables de accueil.css. */
export function geometrieSlash(heros: HTMLElement) {
  const W = innerWidth;
  const H = heros.clientHeight;
  const p = petit();
  const l = p ? Math.min(H * 0.21, W * 0.5) : Math.min(H * 0.43, W * 0.29);
  return { cx: W * (p ? 0.74 : 0.765), cy: H * (p ? 0.74 : 0.55), l, e: l * 0.118, diagonale: Math.hypot(W, H) * 1.1 };
}

export function Heros() {
  const section = useRef<HTMLElement>(null);
  const slash = useRef<HTMLDivElement>(null);
  const scene = useRef<SceneMascotte>(null);
  const plongee = useRef(0);

  useLayoutEffect(() => {
    if (calme()) return;
    const el = section.current!;
    const s = { long: 0, large: 0 };

    // Le slash est une bande : on l'allonge, puis on l'élargit jusqu'à couvrir l'écran.
    const tracer = () => {
      const g = geometrieSlash(el);
      const l = g.l + (g.diagonale - g.l) * s.long;
      const e = g.e + (g.diagonale - g.e) * s.large;
      const coin = (i: number, j: number) =>
        `${g.cx + 0.4525 * l * i + 0.8918 * e * j}px ${g.cy - 0.8918 * l * i + 0.4525 * e * j}px`;
      slash.current!.style.clipPath = `polygon(${coin(1, -1)}, ${coin(1, 1)}, ${coin(-1, 1)}, ${coin(-1, -1)})`;
    };
    tracer();
    addEventListener('resize', tracer);

    const ctx = gsap.context(() => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: '+=120%',
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (t: ScrollTrigger) => void (plongee.current = t.progress),
          },
        })
        .to('.ouvre', { x: () => -innerWidth * 0.45, ease: 'power1.in', duration: 0.5 }, 0)
        .to('.ferme', { x: () => innerWidth * 0.45, ease: 'power1.in', duration: 0.5 }, 0)
        .to('.texte', { y: () => -innerHeight * 0.28, autoAlpha: 0, ease: 'power1.in', duration: 0.42 }, 0)
        .to(s, { long: 1, ease: 'power2.in', duration: 0.4, onUpdate: tracer }, 0.05)
        .to(s, { large: 1, ease: 'power2.in', duration: 0.5, onUpdate: tracer }, 0.32)
        .to('.mascotte', { yPercent: 105, ease: 'power1.in', duration: 0.42 }, 0.56)
        .to(document.querySelector('[data-entete]'), { autoAlpha: 0, duration: 0.2 }, 0.3);
    }, el);
    return () => {
      removeEventListener('resize', tracer);
      ctx.revert();
    };
  }, []);

  return (
    <>
      <Intro heros={section} mascotte={scene} />
      <section ref={section} id="accueil" className="heros">
        <div ref={slash} className="slash" />
        <Chevron sens="ouvre" className="chevron ouvre" />
        <Chevron sens="ferme" className="chevron ferme" />
        <Mascotte
          cadre={CADRE}
          surScene={(s) => void (scene.current = s)}
          priorite
          label="La mascotte TeneLab, bras croisés, qui suit la souris du regard"
          cible={() => (plongee.current > 0.15 ? { x: innerWidth * 0.5, y: innerHeight * 1.6 } : null)}
        />
        <div className="texte">
          <h1>
            {TITRE.map((ligne) => (
              <span key={ligne}>
                <b>{ligne} </b>
              </span>
            ))}
          </h1>
          <p>
            Tenena, créateur de TeneLab. J’imagine, je dessine et je développe des sites et des applications, de
            l’interface à la base de données.
          </p>
          <div className="actions flex flex-wrap gap-3">
            <Lien className="bouton bleu" href="/#realisations">
              Voir les réalisations
            </Lien>
            {SITE.cv && (
              <a className="bouton contour bg-white" href={SITE.cv} download>
                Télécharger mon CV
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
