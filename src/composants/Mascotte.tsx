'use client';

import { useEffect, useRef } from 'react';
import { adresse } from '@/lib/adresse';
import type { CadreScene, Cible, SceneMascotte } from '@/mascotte/moteur';

type Props = {
  cadre: CadreScene;
  cible?: Cible;
  className?: string;
  /** Description lue par les lecteurs d'écran. Sans elle, la mascotte est décorative. */
  label?: string;
  priorite?: boolean;
  /** Reçoit la scène quand elle est créée, puis null quand elle disparaît. */
  surScene?: (scene: SceneMascotte | null) => void;
};

/** Mascotte 3D. Le dessin du logo s'affiche d'abord, puis la 3D prend sa place quand elle est prête. */
export function Mascotte({ cadre, cible, className = '', label, priorite, surScene }: Props) {
  const boite = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cibleActuelle = useRef(cible);
  useEffect(() => {
    cibleActuelle.current = cible;
  });

  useEffect(() => {
    let s: SceneMascotte | null = null;
    let annule = false;
    const lancer = async () => {
      try {
        const { SceneMascotte: Scene } = await import('@/mascotte/moteur');
        if (annule || !canvas.current) return;
        s = new Scene(
          canvas.current,
          cadre,
          () => cibleActuelle.current?.() ?? null,
          () => boite.current?.setAttribute('data-prete', ''),
        );
        surScene?.(s);
      } catch {
        // Pas de WebGL : le dessin du logo reste en place.
      }
    };
    // La 3D ne se charge qu'à l'approche de la section, sauf pour l'accueil.
    const vue = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        vue.disconnect();
        void lancer();
      },
      { rootMargin: '600px' },
    );
    if (priorite) void lancer();
    else if (boite.current) vue.observe(boite.current);
    return () => {
      annule = true;
      vue.disconnect();
      s?.detruire();
      surScene?.(null);
    };
    // Le cadre est une constante de chaque section.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={boite}
      className={`mascotte ${className}`}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={adresse('/marque/buste.svg')}
        alt=""
        fetchPriority={priorite ? 'high' : undefined}
        loading={priorite ? undefined : 'lazy'}
        style={{ height: `${(4.2 / cadre.h) * 100}%`, top: `${((cadre.y + cadre.h / 2 - 2.24) / cadre.h) * 100}%` }}
      />
      <canvas ref={canvas} />
    </div>
  );
}
