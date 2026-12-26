export const SITE = {
  nom: 'TeneLab',
  titre: 'TeneLab, portfolio de Tenena Yeo',
  description:
    'Tenena Yeo, créateur de TeneLab, conçoit et développe des sites et des applications, de l’interface à la base de données.',
  /** Adresse publique, à définir dans NEXT_PUBLIC_URL_SITE au moment de la mise en ligne. */
  url: process.env.NEXT_PUBLIC_URL_SITE ?? 'http://localhost:3000',
  /** Version de relecture sur GitHub Pages : pas de serveur, donc pas d'envoi de message ni de référencement. */
  apercu: process.env.NEXT_PUBLIC_APERCU === '1',
  /** Image affichée quand on partage un lien du site. */
  partage: { url: '/partage.jpg', width: 1200, height: 630, alt: 'L’accueil de TeneLab, avec la mascotte en 3D' },
  /** Chemin du CV dans /public. Tant qu'il est vide, les boutons « Télécharger mon CV » sont masqués. */
  cv: null as string | null,
};

export const MENU = [
  { nom: 'Réalisations', ancre: 'realisations' },
  { nom: 'Laboratoire', ancre: 'laboratoire' },
  { nom: 'À propos', ancre: 'a-propos' },
  { nom: 'Expériences', ancre: 'experiences' },
];

/** Repris du CV publié par Tenena dans son ancien portfolio. À relire. */
export const PARCOURS = [
  { quand: '2022', texte: 'Licence 1 à l’ESATIC : systèmes informatiques et génie logiciel.' },
  { quand: '2023', texte: 'Entrée à l’ISTC Polytechnique, en arts et images numériques.' },
  { quand: '2025', texte: 'Responsable du département web d’EYOPKA, à l’ISTC Polytechnique.' },
  { quand: 'Aujourd’hui', texte: 'TeneLab, mon identité et mon laboratoire.' },
];
