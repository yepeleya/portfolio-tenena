/** Dossier où le site est servi : vide sur un domaine, « /portfolio-tenena » sur GitHub Pages. */
export const DOSSIER = process.env.NEXT_PUBLIC_DOSSIER ?? '';

/** Adresse d'un fichier de /public. Next n'ajoute pas le dossier de lui-même devant les images. */
export const adresse = (chemin: string) => DOSSIER + chemin;
