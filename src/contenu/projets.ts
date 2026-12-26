import type { Famille } from './outils';

export type Capture = { src: string; largeur: number; hauteur: number; alt: string };
export type Etape = { nom: string; role: string; famille: Famille };

export type Projet = {
  slug: string;
  nom: string;
  phrase: string;
  couleur: 'bleu' | 'rouge' | 'vert';
  /** Lignes affichées en tête de l'étude (rôle, année, durée). Ce qui n'est pas connu n'est pas affiché. */
  fiche: { nom: string; valeur: string }[];
  lien?: string;
  code?: string;
  bureau: Capture;
  mobile: Capture;
  probleme: string;
  objectifs: string[];
  fonctions: { titre: string; texte: string; captures: Capture[] }[];
  architecture: { note: string; etapes: Etape[] };
  difficultes?: { probleme: string; solution: string }[];
  galerie: Capture[];
  /** Chiffres vérifiables uniquement. Sans source, la section n'apparaît pas. */
  resultats?: string;
};

const capture = (chemin: string, alt: string, hauteur?: number): Capture => {
  const mobile = chemin.endsWith('-mobile');
  return {
    src: `/captures/${chemin}.webp`,
    largeur: mobile ? 640 : 1440,
    hauteur: hauteur ?? (mobile ? 1385 : 900),
    alt,
  };
};

/**
 * Les captures viennent des vraies applications, lancées depuis leur code.
 * Les textes sont rédigés d'après ce code : ils restent à relire par Tenena.
 */
export const PROJETS: Projet[] = [
  {
    slug: 'capedig-coop',
    nom: 'CAPEDIG-COOP CA',
    phrase:
      'Le site d’une coopérative de cacao ivoirienne, avec un espace pour ses producteurs et un back-office pour ses équipes.',
    couleur: 'bleu',
    fiche: [
      { nom: 'Année', valeur: '2026' },
      { nom: 'Type', valeur: 'Site et espace membre' },
    ],
    code: 'https://github.com/yepeleya/capedig-coop-ca',
    bureau: capture(
      'capedig-coop/accueil',
      'Page d’accueil de CAPEDIG-COOP CA : des cabosses de cacao, les services et les actualités',
      3964,
    ),
    mobile: capture('capedig-coop/accueil-mobile', 'Page d’accueil de CAPEDIG-COOP CA sur téléphone', 4200),
    probleme:
      'Une coopérative parle à deux publics à la fois : les partenaires qui la découvrent, et les producteurs qui ont besoin de leurs documents, des annonces et d’un contact direct.',
    objectifs: [
      'Présenter la coopérative, ses activités et ses actualités',
      'Donner à chaque producteur un espace à lui',
      'Laisser l’équipe tout gérer sans toucher au code',
    ],
    fonctions: [
      {
        titre: 'Les activités, triées par thème',
        texte:
          'Projets agricoles, sociaux ou environnementaux : un filtre et une recherche mènent droit au bon projet.',
        captures: [capture('capedig-coop/activites', 'Page des activités de la coopérative, avec ses filtres')],
      },
      {
        titre: 'Un espace pour les producteurs',
        texte:
          'L’inscription est confirmée par un code reçu par SMS. Le producteur retrouve ensuite ses documents et ses échanges avec la coopérative.',
        captures: [
          capture('capedig-coop/connexion-producteur-mobile', 'Connexion à l’espace producteur sur téléphone'),
          capture('capedig-coop/accueil-mobile', 'Accueil de la coopérative sur téléphone', 4200),
        ],
      },
    ],
    architecture: {
      note: 'Le site et le serveur sont séparés. Les espaces producteur et administration ne s’ouvrent qu’avec un jeton valide.',
      etapes: [
        { nom: 'Navigateur', role: 'React, Tailwind CSS', famille: 'interface' },
        { nom: 'API', role: 'PHP', famille: 'donnees' },
        { nom: 'Accès', role: 'Jetons JWT', famille: 'mouvement' },
        { nom: 'MySQL', role: 'Requêtes préparées', famille: 'qualite' },
      ],
    },
    galerie: [
      capture('capedig-coop/connexion-admin', 'Connexion à l’espace d’administration'),
      capture('capedig-coop/connexion-producteur-mobile', 'Connexion producteur sur téléphone'),
      capture('capedig-coop/activites', 'Activités et projets de la coopérative'),
    ],
  },
  {
    slug: 'bara',
    nom: 'Bara',
    phrase:
      'Une plateforme qui rapproche celles et ceux qui cherchent un petit job et ceux qui recrutent, en Côte d’Ivoire.',
    couleur: 'rouge',
    fiche: [
      { nom: 'Année', valeur: '2026' },
      { nom: 'Type', valeur: 'Plateforme web' },
      { nom: 'État', valeur: 'En construction' },
    ],
    code: 'https://github.com/yepeleya/recru_plateform',
    bureau: capture(
      'bara/accueil',
      'Page d’accueil de Bara : « Le bon bara pour chaque petit job en Côte d’Ivoire »',
      4283,
    ),
    mobile: capture('bara/accueil-mobile', 'Page d’accueil de Bara sur téléphone', 4200),
    probleme:
      'Missions ponctuelles, jobs de vacances, coups de main : ces offres circulent de bouche à oreille. Beaucoup de candidats n’ont ni CV ni profil à montrer.',
    objectifs: [
      'Créer un CV directement dans l’application',
      'Rendre chaque profil visible par métier',
      'Permettre aux entreprises et aux particuliers de publier une offre',
    ],
    fonctions: [
      {
        titre: 'Un CV qui se dessine en direct',
        texte:
          'Le formulaire est à gauche, le CV à droite : chaque champ rempli apparaît aussitôt dans le modèle choisi.',
        captures: [capture('bara/editeur-cv', 'Éditeur de CV de Bara, avec le formulaire et l’aperçu')],
      },
      {
        titre: 'Les métiers comme porte d’entrée',
        texte:
          'Chauffeur, graphiste, cuisinière : chaque métier a sa page, pensée pour être trouvée dans les moteurs de recherche.',
        captures: [
          capture('bara/metiers-mobile', 'Liste des métiers sur téléphone'),
          capture('bara/offres-mobile', 'Offres de petits jobs sur téléphone'),
        ],
      },
    ],
    architecture: {
      note: 'Un seul dépôt réunit le site, l’API et les types partagés, pour que les deux côtés parlent la même langue.',
      etapes: [
        { nom: 'Next.js', role: 'Pages et référencement', famille: 'interface' },
        { nom: 'Types', role: 'Partagés, en TypeScript', famille: 'qualite' },
        { nom: 'NestJS', role: 'API', famille: 'mouvement' },
        { nom: 'Prisma', role: 'Accès à MySQL', famille: 'donnees' },
      ],
    },
    galerie: [
      capture('bara/metiers', 'Tous les métiers couverts par Bara'),
      capture('bara/editeur-cv-mobile', 'Éditeur de CV sur téléphone'),
      capture('bara/editeur-cv', 'Éditeur de CV sur ordinateur'),
    ],
  },
  {
    slug: 'parrainage-ae-istc',
    nom: 'Parrainage AE-ISTC',
    phrase:
      'Le tirage au sort des parrains et des filleuls de l’ISTC Polytechnique, de la liste Excel à la liste officielle en PDF.',
    couleur: 'vert',
    fiche: [{ nom: 'Type', valeur: 'Application web' }],
    code: 'https://github.com/yepeleya/projet-parrainage-aeistc',
    bureau: capture('parrainage-istc/import', 'Import des listes de parrains et de filleuls'),
    mobile: capture('parrainage-istc/filieres-mobile', 'Choix de la filière sur téléphone'),
    probleme:
      'Attribuer un parrain à chaque nouvel étudiant, filière par filière, demande un tirage équitable, puis une liste officielle à afficher.',
    objectifs: [
      'Partir des listes Excel que l’école possède déjà',
      'Tirer au sort de façon équitable',
      'Sortir une liste officielle prête à imprimer',
    ],
    fonctions: [
      {
        titre: 'Cinq étapes, dans l’ordre',
        texte:
          'Filière, import, attribution, résultats, historique : l’écran ne montre que ce qui est utile à l’étape en cours.',
        captures: [capture('parrainage-istc/filieres', 'Choix de la filière, première étape sur cinq')],
      },
      {
        titre: 'La même chose sur un téléphone',
        texte:
          'Les cartes s’empilent et les zones de dépôt restent larges : pas besoin d’ordinateur pour lancer le tirage.',
        captures: [
          capture('parrainage-istc/import-mobile', 'Import des listes sur téléphone'),
          capture('parrainage-istc/filieres-mobile', 'Choix de la filière sur téléphone'),
        ],
      },
    ],
    architecture: {
      note: 'Le tirage utilise l’algorithme de Fisher-Yates : toutes les attributions possibles ont la même chance de sortir.',
      etapes: [
        { nom: 'Navigateur', role: 'React', famille: 'interface' },
        { nom: 'Express', role: 'API', famille: 'mouvement' },
        { nom: 'MySQL', role: 'Historique des tirages', famille: 'donnees' },
        { nom: 'PDF', role: 'Liste officielle', famille: 'qualite' },
      ],
    },
    galerie: [
      capture('parrainage-istc/import', 'Import des listes, sur ordinateur'),
      capture('parrainage-istc/import-mobile', 'Import des listes, sur téléphone'),
      capture('parrainage-istc/filieres', 'Choix de la filière, sur ordinateur'),
    ],
  },
];

export const trouverProjet = (slug: string) => PROJETS.find((p) => p.slug === slug);
export const projetSuivant = (slug: string) =>
  PROJETS[(PROJETS.findIndex((p) => p.slug === slug) + 1) % PROJETS.length];
