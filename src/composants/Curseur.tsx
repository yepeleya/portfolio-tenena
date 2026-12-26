'use client';

import { useEffect, useRef } from 'react';
import { calme, gsap, souris } from '@/lib/animation';

/**
 * Pastille qui suit la souris. Un élément `data-curseur="Ouvrir l'étude"` l'agrandit et y écrit son texte,
 * une zone `data-fond="sombre"` l'inverse. Les boutons sont légèrement aimantés.
 */
export function Curseur() {
  const pastille = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!souris() || calme()) return;
    const el = pastille.current!;
    const mot = el.firstElementChild as HTMLElement;
    const x = gsap.quickTo(el, 'x', { duration: 0.22, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.22, ease: 'power3' });
    let texte = '';
    let bouton: HTMLElement | null = null;
    gsap.set(el, { x: -60, y: -60, display: 'grid' });

    const relacher = () => {
      if (bouton) gsap.to(bouton, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1,.4)' });
      bouton = null;
    };
    const bouger = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      const cible = e.target instanceof Element ? e.target : null;
      const nouveau = cible?.closest<HTMLElement>('[data-curseur]')?.dataset.curseur ?? '';
      if (nouveau !== texte) {
        texte = nouveau;
        if (texte) mot.textContent = texte;
        const t = texte ? 132 : 18;
        gsap.to(el, { width: t, height: t, margin: -t / 2, duration: 0.35, ease: 'back.out(1.8)' });
        gsap.to(mot, { opacity: texte ? 1 : 0, duration: 0.2 });
      }
      el.classList.toggle(
        'sombre',
        !texte && !!cible?.closest('[data-fond=sombre]') && !cible.closest('.blanc, input, textarea'),
      );

      const b = cible?.closest<HTMLElement>('.bouton') ?? null;
      if (b !== bouton) relacher();
      bouton = b;
      if (b) {
        const r = b.getBoundingClientRect();
        gsap.to(b, {
          x: (e.clientX - r.left - r.width / 2) * 0.22,
          y: (e.clientY - r.top - r.height / 2) * 0.32,
          duration: 0.3,
        });
      }
    };
    addEventListener('pointermove', bouger, { passive: true });
    return () => {
      removeEventListener('pointermove', bouger);
      relacher();
      gsap.killTweensOf(el);
    };
  }, []);

  return (
    <div ref={pastille} className="curseur" aria-hidden="true">
      <span />
    </div>
  );
}
