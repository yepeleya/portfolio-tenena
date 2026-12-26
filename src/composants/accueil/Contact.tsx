'use client';

import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef, useState, type SyntheticEvent } from 'react';
import { SITE } from '@/contenu/site';
import type { ErreursContact } from '@/lib/contact';
import type { SceneMascotte } from '@/mascotte/moteur';
import { Mascotte } from '../Mascotte';
import { TitreAnime } from '../TitreAnime';

const CADRE = { x: 0.03, y: 0.383, h: 4.706, fx: 0.55, fy: 0.46 };

type Etat = { type: 'repos' | 'envoi' | 'envoye' } | { type: 'echec'; message: string };

export function Contact() {
  const [etat, setEtat] = useState<Etat>({ type: 'repos' });
  const [erreurs, setErreurs] = useState<ErreursContact>({});
  const scene = useRef<SceneMascotte>(null);
  const champActif = useRef<HTMLElement | null>(null);

  const signaler = (formulaire: HTMLFormElement, e: ErreursContact) => {
    setErreurs(e);
    setEtat({ type: 'repos' });
    const premier = Object.keys(e)[0];
    if (premier) (formulaire.elements.namedItem(premier) as HTMLElement | null)?.focus();
  };

  const envoyer = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formulaire = e.currentTarget;
    const donnees = Object.fromEntries(new FormData(formulaire));
    setEtat({ type: 'envoi' });
    try {
      // Les règles ne sont chargées qu'au moment de l'envoi.
      const { lireErreurs, schemaContact } = await import('@/lib/contact');
      const lecture = schemaContact.safeParse(donnees);
      if (!lecture.success) return signaler(formulaire, lireErreurs(lecture.error));
      setErreurs({});
      if (SITE.apercu)
        return setEtat({
          type: 'echec',
          message: 'Ceci est une version de relecture : votre message n’est pas parti.',
        });
      const reponse = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lecture.data),
      });
      const retour = (await reponse.json()) as { message?: string; erreurs?: ErreursContact };
      if (retour.erreurs) return signaler(formulaire, retour.erreurs);
      if (!reponse.ok) return setEtat({ type: 'echec', message: retour.message ?? 'Le message n’est pas parti.' });
      formulaire.reset();
      setEtat({ type: 'envoye' });
      scene.current?.reagir();
    } catch {
      setEtat({ type: 'echec', message: 'La connexion a échoué. Vérifiez votre réseau, puis renvoyez le message.' });
    }
  };

  const champ = (nom: keyof ErreursContact) => ({
    id: `contact-${nom}`,
    name: nom,
    required: true,
    'aria-invalid': erreurs[nom] ? true : undefined,
    'aria-describedby': erreurs[nom] ? `contact-${nom}-erreur` : undefined,
  });
  const erreur = (nom: keyof ErreursContact) =>
    erreurs[nom] && (
      <p id={`contact-${nom}-erreur`} className="erreur">
        {erreurs[nom]}
      </p>
    );

  return (
    <section id="contact" className="contact" data-fond="sombre">
      <div>
        <TitreAnime texte="Racontez-moi votre projet." />
        <form
          onSubmit={envoyer}
          onFocus={(e) => (champActif.current = e.target)}
          onBlur={() => (champActif.current = null)}
          noValidate
        >
          <div>
            <label htmlFor="contact-nom">Votre nom</label>
            <input {...champ('nom')} autoComplete="name" maxLength={100} />
            {erreur('nom')}
          </div>
          <div>
            <label htmlFor="contact-email">Votre e-mail</label>
            <input {...champ('email')} type="email" autoComplete="email" maxLength={200} />
            {erreur('email')}
          </div>
          <div>
            <label htmlFor="contact-projet">Votre projet</label>
            <textarea {...champ('projet')} maxLength={4000} />
            {erreur('projet')}
          </div>
          <div className="piege" aria-hidden="true">
            <label htmlFor="contact-site">Ne pas remplir</label>
            <input id="contact-site" name="site" tabIndex={-1} autoComplete="off" />
          </div>
          <div>
            <button type="submit" className="bouton blanc" disabled={etat.type === 'envoi'}>
              {etat.type === 'envoi' ? 'Envoi en cours' : 'Envoyer le message'}
            </button>
          </div>
          <div aria-live="polite" className="min-h-14 text-[20px] font-semibold">
            <LazyMotion features={domAnimation} strict>
              <MotionConfig reducedMotion="user">
                <AnimatePresence mode="wait">
                  {(etat.type === 'envoye' || etat.type === 'echec') && (
                    <m.p
                      key={etat.type}
                      initial={{ y: 16, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      {etat.type === 'echec' ? etat.message : 'Message envoyé. Je vous réponds par e-mail.'}
                    </m.p>
                  )}
                </AnimatePresence>
              </MotionConfig>
            </LazyMotion>
          </div>
        </form>
      </div>
      <Mascotte
        cadre={CADRE}
        surScene={(s) => void (scene.current = s)}
        cible={() => {
          const r = champActif.current?.getBoundingClientRect();
          return r ? { x: r.left + r.width * 0.6, y: r.top + r.height / 2 } : null;
        }}
      />
    </section>
  );
}
