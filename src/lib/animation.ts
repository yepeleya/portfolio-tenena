import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

/** La personne a demandé moins d'animations dans son système. */
export const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Vraie souris : curseur personnalisé, survols et boutons aimantés. */
export const souris = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
export const petit = () => innerWidth <= 820;
