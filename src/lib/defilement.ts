import type Lenis from 'lenis';

let lenis: Lenis | null = null;
export const definirLenis = (l: Lenis | null) => void (lenis = l);

export const arreterDefilement = () => lenis?.stop();
export const reprendreDefilement = () => lenis?.start();

/** Remonte ou descend jusqu'à une cible, avec Lenis s'il est actif. */
export function allerA(cible: number | HTMLElement, immediat = false) {
  if (lenis) {
    lenis.resize(); // la page vient peut-être de changer de hauteur
    lenis.scrollTo(cible, immediat ? { immediate: true, force: true } : { duration: 1.5 });
  } else if (typeof cible === 'number') scrollTo(0, cible);
  else cible.scrollIntoView();
}
