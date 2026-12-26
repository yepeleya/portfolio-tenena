'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { calme, gsap } from '@/lib/animation';

/** Entrée de l'étude : le nom et le résumé montent, la capture suit, la mascotte passe la tête. */
export function AnimationsEtude({ children }: { children: ReactNode }) {
  const zone = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (calme()) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: 0.15 })
        .from('h1, .resume > *', { y: 70, autoAlpha: 0, duration: 0.7, stagger: 0.09, ease: 'power3.out' })
        .from('.scene .navigateur', { y: 160, duration: 0.8, ease: 'power3.out' }, 0.15)
        .from('.scene .mascotte', { yPercent: 80, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.6)' }, 0.7);
    }, zone);
    return () => ctx.revert();
  }, []);
  return <div ref={zone}>{children}</div>;
}
