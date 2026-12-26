'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { ScrollTrigger, gsap } from '@/lib/animation';
import { arreterDefilement, reprendreDefilement } from '@/lib/defilement';
import type { SceneMascotte } from '@/mascotte/moteur';
import { Logo } from '../Logo';
import { geometrieSlash } from './Heros';

type Boite = { left: number; top: number; width: number; height: number };
const LETTRES = [393, 640, 960, 1205, 1480, 1745, 1950];
const DEBUT = 315;
const FIN = 1950;

type Props = { heros: RefObject<HTMLElement | null>; mascotte: RefObject<SceneMascotte | null> };

/**
 * Le logo s'écrit comme une balise, puis s'ouvre : ses trois signes vont prendre leur place sur l'accueil.
 * Jouée une fois par visite (voir le script de layout.tsx), jamais si les animations sont réduites.
 */
export function Intro({ heros, mascotte }: Props) {
  const intro = useRef<HTMLDivElement>(null);
  const film = useRef<gsap.core.Timeline>(null);

  useEffect(() => {
    const racine = document.documentElement;
    if (!racine.hasAttribute('data-intro')) return;
    const el = intro.current!;
    let ctx: gsap.Context | null = null;
    let annule = false;
    arreterDefilement();

    const finir = () => {
      racine.removeAttribute('data-intro');
      reprendreDefilement();
    };

    const jouer = () => {
      if (annule) return;
      el.style.animation = 'none';
      el.dataset.joue = '';
      scrollTo(0, 0);
      ScrollTrigger.refresh();
      const h = heros.current!;
      const svg = el.querySelector('svg')!;
      const p = (n: string) => svg.querySelector<SVGPathElement>(`.l-${n}`)!;
      const saisie = el.querySelector<HTMLElement>('.saisie')!;
      const cadre = svg.getBoundingClientRect();
      const k = cadre.width / 2520;
      const X = (u: number) => cadre.left + u * k;

      // Où chaque signe du logo doit arriver sur l'accueil.
      const vers = (n: string, r: Boite) => {
        const b = p(n).getBoundingClientRect();
        return {
          x: (r.left + r.width / 2 - (b.left + b.width / 2)) / k,
          y: (r.top + r.height / 2 - (b.top + b.height / 2)) / k,
          scale: r.height / b.height,
          transformOrigin: '50% 50%',
        };
      };
      const c = (n: string) => h.querySelector(`.${n} path`)!.getBoundingClientRect();
      const g = geometrieSlash(h);
      const hs = 2 * (g.l * 0.8918 + g.e * 0.4525);
      const ws = 2 * (g.l * 0.4525 + g.e * 0.8918);
      const arrivee = {
        ouvre: vers('ouvre', c('ouvre')),
        ferme: vers('ferme', c('ferme')),
        slash: vers('slash', { left: g.cx - ws / 2, top: g.cy - hs / 2, width: ws, height: hs }),
      };
      const signes = h.querySelectorAll('.ouvre path, .ferme path, .slash');
      const montee = h.querySelectorAll('h1 b');
      const suite = h.querySelectorAll('.texte > p, .texte > .actions');
      const entete = document.querySelectorAll('[data-entete] > *');
      const perso = h.querySelectorAll('.mascotte > *');

      ctx = gsap.context(() => {
        gsap.set(saisie, { y: cadre.top + cadre.height / 2 - saisie.offsetHeight / 2, x: innerWidth / 2 });
        gsap.set([signes, p('ouvre'), p('slash'), p('ferme')], { autoAlpha: 0 });
        gsap.set(p('texte'), { clipPath: 'inset(-5% 100% -5% 0%)' });
        gsap.set(perso, { yPercent: 112 });
        gsap.set(montee, { yPercent: 120 });

        const t = gsap.timeline({ onComplete: finir });
        film.current = t;
        t.to(saisie, { opacity: 0, duration: 0.01, repeat: 3, yoyo: true, repeatDelay: 0.22, ease: 'none' }, 0.15)
          .to(saisie, { x: X(20), duration: 0.3, ease: 'power3.inOut' }, 1)
          .to(saisie, { x: X(300), duration: 0.1, ease: 'none' }, 1.32)
          .set(p('ouvre'), { autoAlpha: 1 }, 1.38);
        LETTRES.forEach((l, i) => {
          const quand = 1.46 + i * 0.085;
          const reste = (1 - (l - DEBUT) / (FIN - DEBUT)) * 100;
          t.set(p('texte'), { clipPath: `inset(-5% ${reste}% -5% 0%)` }, quand).set(saisie, { x: X(l + 25) }, quand);
        });
        t.set(saisie, { opacity: 0 }, 2.16)
          .set(p('slash'), { autoAlpha: 1 }, 2.16)
          .from(p('slash'), { y: -420, duration: 0.28, ease: 'power3.in' }, 2.06)
          .set(p('ferme'), { autoAlpha: 1 }, 2.36)
          .from(p('ferme'), { x: 160, duration: 0.3, ease: 'back.out(3)' }, 2.36)
          .add('ouvre', 2.95)
          .to(p('texte'), { clipPath: 'inset(-5% 50% -5% 50%)', duration: 0.3, ease: 'power3.in' }, 'ouvre-=.12');
        for (const n of ['ouvre', 'ferme', 'slash'] as const)
          t.to(p(n), { ...arrivee[n], duration: 0.95, ease: 'expo.inOut' }, 'ouvre');
        t.to('.gauche', { xPercent: -115, duration: 0.95, ease: 'expo.inOut' }, 'ouvre+=.05')
          .to('.droite', { xPercent: 115, duration: 0.95, ease: 'expo.inOut' }, 'ouvre+=.05')
          .to('.passer', { autoAlpha: 0, duration: 0.2 }, 'ouvre')
          .set(el, { pointerEvents: 'none' }, 'ouvre+=.5')
          .set(signes, { autoAlpha: 1 }, 'ouvre+=.96')
          .set(svg, { autoAlpha: 0 }, 'ouvre+=.97')
          .to(perso, { yPercent: 0, duration: 0.8, ease: 'back.out(1.5)' }, 'ouvre+=.92')
          .call(() => mascotte.current?.reagir(), undefined, 'ouvre+=1.6')
          .to(montee, { yPercent: 0, duration: 0.7, stagger: 0.07, ease: 'power4.out' }, 'ouvre+=.55')
          .from(suite, { y: 24, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'power3.out' }, 'ouvre+=.95')
          .from(entete, { y: -110, duration: 0.6, ease: 'power3.out' }, 'ouvre+=.8');
      }, el);
    };

    // La police doit être prête, mais on n'attend pas plus d'une seconde et demie.
    void Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(jouer);
    return () => {
      annule = true;
      ctx?.revert();
      reprendreDefilement();
    };
  }, [heros, mascotte]);

  const passer = () => {
    const t = film.current;
    if (t && t.time() < t.labels.ouvre) t.play('ouvre');
  };

  return (
    <div ref={intro} className="intro" data-fond="sombre">
      <div className="volet gauche" />
      <div className="volet droite" />
      <div className="logo" aria-hidden="true">
        <Logo encre="#fff" />
      </div>
      <i className="saisie" />
      <button type="button" className="passer" onClick={passer}>
        Passer l’intro
      </button>
    </div>
  );
}
