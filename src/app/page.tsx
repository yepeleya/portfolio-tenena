import type { Metadata } from 'next';
import { APropos } from '@/composants/accueil/APropos';
import { Contact } from '@/composants/accueil/Contact';
import { Experiences } from '@/composants/accueil/Experiences';
import { Heros } from '@/composants/accueil/Heros';
import { Laboratoire } from '@/composants/accueil/Laboratoire';
import { Realisations } from '@/composants/accueil/Realisations';
import { Entete } from '@/composants/Entete';
import { Pied } from '@/composants/Pied';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function Accueil() {
  return (
    <div>
      <Entete />
      <main id="contenu">
        <Heros />
        <Realisations />
        <Laboratoire />
        <APropos />
        <Experiences />
        <Contact />
      </main>
      <Pied />
    </div>
  );
}
