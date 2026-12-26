import { z } from 'zod';

/** Règles du formulaire de contact, partagées par la page et par l'API. */
export const schemaContact = z.object({
  nom: z.string().trim().min(2, 'Indiquez votre nom.').max(100, 'Ce nom est trop long.'),
  email: z.email('Indiquez une adresse e-mail valide, par exemple nom@exemple.com.').max(200),
  projet: z
    .string()
    .trim()
    .min(10, 'Décrivez votre projet en une phrase au moins.')
    .max(4000, 'Restez sous les 4 000 caractères.'),
  /** Champ invisible : seuls les robots le remplissent. */
  site: z.string().max(500).optional(),
});

export type ErreursContact = Partial<Record<'nom' | 'email' | 'projet', string>>;

export function lireErreurs(e: z.ZodError): ErreursContact {
  const erreurs: ErreursContact = {};
  for (const i of e.issues) {
    const champ = i.path[0] as keyof ErreursContact;
    erreurs[champ] ??= i.message;
  }
  return erreurs;
}
