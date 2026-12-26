import type { Metadata } from 'next';
import { Lien } from '@/composants/Cadre';
import { Entete } from '@/composants/Entete';
import { Mascotte } from '@/composants/Mascotte';

export const metadata: Metadata = { title: 'Page introuvable' };

export default function Introuvable() {
  return (
    <div>
      <Entete />
      <main id="contenu" className="perdu">
        <p className="nombre" aria-hidden="true">
          404
        </p>
        <Mascotte cadre={{ x: 0.03, y: 0.383, h: 4.706, fx: 0.55, fy: 0.46 }} priorite />
        <div className="texte">
          <h1 className="text-[clamp(32px,3.4vw,52px)]">Cette page n’existe pas.</h1>
          <p className="mt-4 mb-6">L’adresse a changé ou contient une erreur.</p>
          <Lien href="/" className="bouton bleu">
            Revenir à l’accueil
          </Lien>
        </div>
      </main>
    </div>
  );
}
