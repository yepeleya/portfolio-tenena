/** Familles d'outils : leur couleur vient du logo. */
export const FAMILLES = {
  interface: { nom: 'Interface', fond: 'var(--color-bleu)', encre: '#fff' },
  mouvement: { nom: 'Mouvement', fond: 'var(--color-rouge)', encre: 'var(--color-noir)' },
  donnees: { nom: 'Serveur et données', fond: 'var(--color-vert)', encre: 'var(--color-noir)' },
  qualite: { nom: 'Qualité', fond: '#fff', encre: 'var(--color-noir)' },
} as const;
export type Famille = keyof typeof FAMILLES;

export type Outil = { symbole: string; nom: string; famille: Famille; colonne: number; ligne: number; texte: string };

// Placement dans le tableau (8 colonnes, 3 lignes) d'après la maquette.
export const OUTILS: Outil[] = [
  {
    symbole: 'Nx',
    nom: 'Next.js',
    famille: 'interface',
    colonne: 1,
    ligne: 1,
    texte: 'Les pages, le rendu et l’API dans un seul projet.',
  },
  {
    symbole: 'Pw',
    nom: 'Playwright',
    famille: 'qualite',
    colonne: 8,
    ligne: 1,
    texte: 'Les tests et les captures d’écran automatiques.',
  },
  { symbole: 'Re', nom: 'React', famille: 'interface', colonne: 1, ligne: 2, texte: 'Les composants de l’interface.' },
  {
    symbole: 'Ts',
    nom: 'TypeScript',
    famille: 'interface',
    colonne: 2,
    ligne: 2,
    texte: 'Les erreurs se voient avant la mise en ligne.',
  },
  {
    symbole: 'Pr',
    nom: 'Prisma',
    famille: 'donnees',
    colonne: 6,
    ligne: 2,
    texte: 'L’accès aux données, typé de bout en bout.',
  },
  {
    symbole: 'My',
    nom: 'MySQL',
    famille: 'donnees',
    colonne: 7,
    ligne: 2,
    texte: 'Le stockage des projets et des messages.',
  },
  {
    symbole: 'Zd',
    nom: 'Zod',
    famille: 'qualite',
    colonne: 8,
    ligne: 2,
    texte: 'La vérification de chaque donnée reçue.',
  },
  {
    symbole: 'Tw',
    nom: 'Tailwind CSS',
    famille: 'interface',
    colonne: 1,
    ligne: 3,
    texte: 'Les styles, au même endroit que les composants.',
  },
  {
    symbole: 'Lu',
    nom: 'Lucide',
    famille: 'interface',
    colonne: 2,
    ligne: 3,
    texte: 'Les icônes, toutes du même trait.',
  },
  {
    symbole: 'Mo',
    nom: 'Motion',
    famille: 'mouvement',
    colonne: 3,
    ligne: 3,
    texte: 'Les réactions au clic et à l’ouverture.',
  },
  {
    symbole: 'Gs',
    nom: 'GSAP',
    famille: 'mouvement',
    colonne: 4,
    ligne: 3,
    texte: 'Les animations liées au défilement et l’intro.',
  },
  {
    symbole: 'Ln',
    nom: 'Lenis',
    famille: 'mouvement',
    colonne: 5,
    ligne: 3,
    texte: 'Un défilement souple, calé sur les animations.',
  },
  { symbole: 'Th', nom: 'Three.js', famille: 'mouvement', colonne: 6, ligne: 3, texte: 'La mascotte en 3D que voici.' },
  {
    symbole: 'Ap',
    nom: 'API Next.js',
    famille: 'donnees',
    colonne: 7,
    ligne: 3,
    texte: 'Le lien entre le site et ses données.',
  },
];
