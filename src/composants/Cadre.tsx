'use client';

import Link, { type LinkProps } from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Lenis from 'lenis';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { ScrollTrigger, calme, gsap } from '@/lib/animation';
import { allerA, definirLenis } from '@/lib/defilement';
import { Curseur } from './Curseur';

const Aller = createContext<(href: string) => void>(() => {});

/** Vise l'ancre d'une adresse « /#contact », ou le haut de la page. */
function viser(href: string, immediat: boolean) {
  const cible = href.includes('#') ? document.getElementById(href.split('#')[1]) : null;
  allerA(cible ?? 0, immediat);
}

/** Ce qui vit au-dessus de toutes les pages : défilement souple, curseur, passage d'une page à l'autre. */
export function Cadre({ children }: { children: ReactNode }) {
  const router = useRouter();
  const chemin = usePathname();
  const rideau = useRef<HTMLDivElement>(null);
  const etat = useRef({ gauche: 0, droite: 0 });
  const enRoute = useRef<string | null>(null);

  useEffect(() => {
    let lenis: Lenis | null = null;
    const battre = (t: number) => lenis?.raf(t * 1000);
    if (!calme()) {
      lenis = new Lenis({ lerp: 0.11 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(battre);
      gsap.ticker.lagSmoothing(0);
      definirLenis(lenis);
    }
    // Les polices changent la hauteur des titres : on recalcule les repères une fois qu'elles sont là.
    void document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
      if (location.hash) viser(location.hash, true);
    });
    return () => {
      gsap.ticker.remove(battre);
      definirLenis(null);
      lenis?.destroy();
    };
  }, []);

  const tracer = useCallback(() => {
    const { gauche: g, droite: d } = etat.current;
    const x = (p: number, signe: number) => `calc(${p * 100}vw + ${(p * 2 - 1) * 26 + signe * 26}vh)`;
    if (rideau.current)
      rideau.current.style.clipPath = `polygon(${x(g, 1)} 0, ${x(d, 1)} 0, ${x(d, -1)} 100%, ${x(g, -1)} 100%)`;
  }, []);

  const aller = useCallback(
    (href: string) => {
      const [page, ancre] = href.split('#');
      if ((page || chemin) === chemin) {
        viser(href, false);
        return;
      }
      if (enRoute.current) return;
      if (calme()) return router.push(href);
      enRoute.current = href;
      etat.current = { gauche: 0, droite: 0 };
      tracer();
      gsap.set(rideau.current, { visibility: 'visible' });
      gsap.to(etat.current, {
        droite: 1,
        duration: 0.5,
        ease: 'power3.in',
        onUpdate: tracer,
        onComplete: () => router.push(href, { scroll: !ancre }),
      });
    },
    [chemin, router, tracer],
  );

  // La nouvelle page est là : on se place au bon endroit, puis le slash finit sa course.
  useEffect(() => {
    const href = enRoute.current;
    if (!href) return;
    const suite = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      viser(href, true);
      gsap.to(etat.current, {
        gauche: 1,
        duration: 0.6,
        delay: 0.08,
        ease: 'power3.out',
        onUpdate: tracer,
        onComplete: () => {
          enRoute.current = null;
          gsap.set(rideau.current, { visibility: 'hidden' });
        },
      });
    });
    return () => cancelAnimationFrame(suite);
  }, [chemin, tracer]);

  return (
    <Aller value={aller}>
      {children}
      <div ref={rideau} className="balayage" aria-hidden="true" />
      <Curseur />
    </Aller>
  );
}

type LienProps = LinkProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode };

/** Lien interne. Un clic simple déclenche le passage animé, les autres (nouvel onglet) restent normaux. */
export function Lien({ href, onClick, ...reste }: LienProps) {
  const aller = useContext(Aller);
  const clic = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    aller(href);
  };
  return <Link href={href} onClick={clic} {...reste} />;
}
