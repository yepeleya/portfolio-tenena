'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import type { Capture } from '@/contenu/projets';
import { ScrollTrigger, calme, gsap, souris } from '@/lib/animation';

type Props = {
  capture: Capture;
  sizes: string;
  /** Au survol (ou au passage à l'écran sur téléphone), la page défile dans sa fenêtre. */
  defile?: boolean;
  priorite?: boolean;
};

/** Capture d'une vraie page dans une fenêtre de navigateur. */
export function Navigateur({ capture, sizes, defile, priorite }: Props) {
  const cadre = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!defile || calme()) return;
    const el = cadre.current!;
    // La carte entière réagit, pas seulement l'image.
    const zone = el.closest<HTMLElement>('a, button') ?? el;
    const img = el.querySelector('img')!;
    const fenetre = el.querySelector<HTMLElement>('.fenetre')!;
    let film: gsap.core.Tween | null = null;
    const animer = (actif: boolean) => {
      film?.kill();
      const course = Math.max(0, img.clientHeight - fenetre.clientHeight);
      film = actif
        ? gsap.to(img, { y: -course, duration: course / 210, ease: 'power1.inOut' })
        : gsap.to(img, { y: 0, duration: 0.9, ease: 'power3.out' });
    };
    const entrer = (e: PointerEvent) => e.pointerType === 'mouse' && animer(true);
    const sortir = () => animer(false);
    const viser = () => zone.matches(':focus-visible') && animer(true);
    zone.addEventListener('pointerenter', entrer);
    zone.addEventListener('pointerleave', sortir);
    zone.addEventListener('focus', viser);
    zone.addEventListener('blur', sortir);
    const repere = souris()
      ? null
      : ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 30%', onToggle: (s) => animer(s.isActive) });
    return () => {
      zone.removeEventListener('pointerenter', entrer);
      zone.removeEventListener('pointerleave', sortir);
      zone.removeEventListener('focus', viser);
      zone.removeEventListener('blur', sortir);
      repere?.kill();
      film?.kill();
    };
  }, [defile]);

  return (
    <span ref={cadre} className="navigateur">
      <i />
      <span className="fenetre block">
        <Image
          src={capture.src}
          width={capture.largeur}
          height={capture.hauteur}
          alt={capture.alt}
          sizes={sizes}
          preload={priorite}
        />
      </span>
    </span>
  );
}

export function Telephone({ capture, sizes }: { capture: Capture; sizes: string }) {
  return (
    <span className="telephone">
      <Image src={capture.src} width={capture.largeur} height={capture.hauteur} alt={capture.alt} sizes={sizes} />
    </span>
  );
}
