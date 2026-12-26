import { TitreAnime } from '../TitreAnime';
import { PluieDeChevrons } from './PluieDeChevrons';
import { Regard } from './Regard';
import { SlashElastique } from './SlashElastique';

export function Experiences() {
  return (
    <section id="experiences" className="experiences">
      <div className="grid items-end gap-6 lg:grid-cols-[2fr_1fr]">
        <TitreAnime texte="Ici, je casse des choses exprès." />
        <p className="text-[clamp(18px,1.6vw,23px)] leading-[1.45]">
          Des essais jouables, sans client ni cahier des charges.
        </p>
      </div>
      <div className="essais">
        <Regard />
        <SlashElastique />
        <PluieDeChevrons />
      </div>
    </section>
  );
}
