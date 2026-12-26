import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Lien } from '@/composants/Cadre';
import { Navigateur, Telephone } from '@/composants/Capture';
import { Entete } from '@/composants/Entete';
import { AnimationsEtude } from '@/composants/etude/AnimationsEtude';
import { Architecture } from '@/composants/etude/Architecture';
import { Chevron } from '@/composants/Logo';
import { Mascotte } from '@/composants/Mascotte';
import { Pied } from '@/composants/Pied';
import { TitreAnime } from '@/composants/TitreAnime';
import { PROJETS, projetSuivant, trouverProjet } from '@/contenu/projets';
import { SITE } from '@/contenu/site';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PROJETS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = trouverProjet(slug);
  if (!p) return {};
  return {
    title: `${p.nom}, étude de cas`,
    description: p.phrase,
    alternates: { canonical: `/realisations/${slug}` },
    openGraph: { type: 'article', title: p.nom, description: p.phrase, images: [SITE.partage] },
  };
}

const CADRE = { x: 0, y: 1.12, h: 2.95, fx: 0.5, fy: 0.5 };
const etroite = (largeur: number) => largeur < 1000;

export default async function EtudeDeCas({ params }: Props) {
  const p = trouverProjet((await params).slug);
  if (!p) notFound();
  const suivant = projetSuivant(p.slug);
  const sombre = p.couleur === 'bleu' ? 'sombre' : undefined;

  return (
    <div>
      <Entete fond={p.couleur} />
      <main id="contenu" className="etude">
        <AnimationsEtude>
          <section className={`ouverture f-${p.couleur}`} data-fond={sombre}>
            <h1>{p.nom}</h1>
            <div className="resume">
              <div>
                <p className="phrase">{p.phrase}</p>
                {(p.lien || p.code) && (
                  <div className="mt-7 flex flex-wrap gap-3">
                    {p.lien && (
                      <a className="bouton blanc" href={p.lien} target="_blank" rel="noopener">
                        Voir le site en ligne
                      </a>
                    )}
                    {p.code && (
                      <a className="bouton noir" href={p.code} target="_blank" rel="noopener">
                        Voir le code sur GitHub
                      </a>
                    )}
                  </div>
                )}
              </div>
              <dl>
                {p.fiche.map((f) => (
                  <div key={f.nom} className="contents">
                    <dt>{f.nom}</dt>
                    <dd>{f.valeur}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="scene">
              <Mascotte cadre={CADRE} priorite />
              <div className="relative">
                <Navigateur capture={p.bureau} sizes="(max-width: 820px) 150vw, 94vw" defile priorite />
              </div>
            </div>
          </section>
        </AnimationsEtude>

        <section className="duotexte">
          <TitreAnime texte="Le problème" />
          <p>{p.probleme}</p>
        </section>

        <section className="duotexte !pt-0">
          <TitreAnime texte="Les objectifs" />
          <ul className="objectifs">
            {p.objectifs.map((o) => (
              <li key={o}>
                <Chevron sens="ferme" />
                {o}
              </li>
            ))}
          </ul>
        </section>

        <section className="construit">
          <TitreAnime texte="Ce que j’ai construit" />
          {p.fonctions.map((f, i) => (
            <div key={f.titre} className={`fonction ${i % 2 ? 'inverse' : ''}`}>
              <div className="visuel">
                {f.captures.length > 1 ? (
                  <div className="paire">
                    {f.captures.map((c) => (
                      <Telephone key={c.src} capture={c} sizes="(max-width: 820px) 46vw, 300px" />
                    ))}
                  </div>
                ) : (
                  <Navigateur capture={f.captures[0]} sizes="(max-width: 820px) 100vw, 60vw" />
                )}
              </div>
              <div>
                <h3>{f.titre}</h3>
                <p>{f.texte}</p>
              </div>
            </div>
          ))}
        </section>

        <Architecture {...p.architecture} />

        {!!p.difficultes?.length && (
          <section>
            <TitreAnime texte="Là où ça coinçait" />
            <ul className="coince mt-10">
              {p.difficultes.map((d) => (
                <li key={d.probleme}>
                  <p>{d.probleme}</p>
                  <svg viewBox="0 0 60 100" height="90" aria-hidden="true">
                    <path d="M44 0 60 8 16 100 0 92Z" fill="var(--color-rouge)" />
                  </svg>
                  <p className="font-semibold">{d.solution}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="ecrans">
          <TitreAnime texte="Tous les écrans" id="ecrans" />
          <div className="bande" role="region" aria-labelledby="ecrans" tabIndex={0}>
            {p.galerie.map((c) => (
              <figure key={c.src} className={etroite(c.largeur) ? 'etroit' : 'large'}>
                {etroite(c.largeur) ? (
                  <Telephone capture={c} sizes="285px" />
                ) : (
                  <Navigateur capture={c} sizes="(max-width: 1150px) 78vw, 900px" />
                )}
                <figcaption>{c.alt}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {p.resultats && (
          <section className="resultats">
            <TitreAnime texte="Les résultats" />
            <p>{p.resultats}</p>
          </section>
        )}

        <Lien
          href={`/realisations/${suivant.slug}`}
          className={`suivant f-${suivant.couleur}`}
          data-fond={suivant.couleur === 'bleu' ? 'sombre' : undefined}
        >
          Projet suivant
          <strong>{suivant.nom}</strong>
          <Chevron sens="ferme" couleur={suivant.couleur === 'bleu' ? '#fff' : '#080808'} />
        </Lien>
      </main>
      <Pied />
    </div>
  );
}
