'use client';

import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';
import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MENU } from '@/contenu/site';
import { arreterDefilement, reprendreDefilement } from '@/lib/defilement';
import { Lien } from './Cadre';
import { Logo } from './Logo';
import { Mascotte } from './Mascotte';

const CADRE_MENU = { x: 0, y: 1, h: 3.1, fx: 0.5, fy: 0.45 };

/** Logo et liens en haut de page, puis un bouton « Menu » qui prend le relais quand on descend. */
export function Entete({ fond }: { fond?: 'bleu' | 'rouge' | 'vert' }) {
  const clair = fond === 'bleu';
  const [ouvert, setOuvert] = useState(false);
  const [enHaut, setEnHaut] = useState(true);
  const boite = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const suivre = () => setEnHaut(scrollY < innerHeight * 0.6);
    suivre();
    addEventListener('scroll', suivre, { passive: true });
    return () => {
      removeEventListener('scroll', suivre);
      reprendreDefilement();
    };
  }, []);

  const ouvrir = () => {
    boite.current?.showModal();
    arreterDefilement();
    setOuvert(true);
  };
  const fermer = () => {
    reprendreDefilement();
    setOuvert(false);
  };

  return (
    <>
      <header className="entete" data-entete data-fond={clair ? 'sombre' : undefined}>
        <Lien href="/" className="logo" aria-label="TeneLab, accueil">
          <Logo encre={clair ? '#fff' : undefined} fond={fond} />
        </Lien>
        <nav aria-label="Navigation principale" className={clair ? 'text-white' : undefined}>
          {MENU.map((l) => (
            <Lien key={l.ancre} href={`/#${l.ancre}`}>
              {l.nom}
            </Lien>
          ))}
          <Lien href="/#contact" className={`bouton ${clair ? 'blanc' : 'noir'}`}>
            Me contacter
          </Lien>
        </nav>
      </header>

      <div className="bouton-menu" data-fond="sombre" data-cache={enHaut || undefined}>
        <button type="button" className="bouton noir" onClick={ouvrir} aria-haspopup="dialog" aria-expanded={ouvert}>
          Menu
          <Menu aria-hidden="true" size={22} strokeWidth={3} />
        </button>
      </div>

      <dialog
        ref={boite}
        className="menu"
        data-fond="sombre"
        aria-label="Menu"
        onCancel={(e) => {
          e.preventDefault();
          fermer();
        }}
      >
        <LazyMotion features={domAnimation} strict>
          <MotionConfig reducedMotion="user">
            <AnimatePresence onExitComplete={() => boite.current?.close()}>
              {ouvert && (
                <m.div
                  data-lenis-prevent
                  initial={{ y: '-100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '-100%' }}
                  transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
                >
                  <div className="flex items-center justify-between">
                    <Lien href="/" onClick={fermer} aria-label="TeneLab, accueil">
                      <Logo encre="#fff" className="w-[clamp(150px,13.6vw,200px)]" />
                    </Lien>
                    <button type="button" className="bouton blanc" onClick={fermer}>
                      Fermer
                      <X aria-hidden="true" size={22} strokeWidth={3} />
                    </button>
                  </div>
                  <m.div
                    className="rond"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', delay: 0.35, stiffness: 180, damping: 18 }}
                  >
                    <Mascotte cadre={CADRE_MENU} className="absolute inset-0" priorite />
                  </m.div>
                  <ul className="relative mt-[5svh] pb-10">
                    {[...MENU, { nom: 'Contact', ancre: 'contact' }].map((l, i) => (
                      <li key={l.ancre} className="overflow-hidden">
                        <m.div
                          initial={{ y: '100%' }}
                          animate={{ y: 0 }}
                          transition={{ delay: 0.25 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <Lien href={`/#${l.ancre}`} onClick={fermer}>
                            {l.nom}
                          </Lien>
                        </m.div>
                      </li>
                    ))}
                  </ul>
                </m.div>
              )}
            </AnimatePresence>
          </MotionConfig>
        </LazyMotion>
      </dialog>
    </>
  );
}
