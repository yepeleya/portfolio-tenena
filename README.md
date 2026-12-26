# TeneLab, le portfolio

Site public : intro, accueil, études de cas, page 404, formulaire de contact.

## Lancer le site

```bash
npm install
npm run dev      # http://localhost:3000
```

`npm run build` puis `npm start` pour la version de production. `npm run lint`, `npm run types` et `npm test` pour les vérifications (`npm test` se lance après `npm run build`).

## Où changer quoi

| Pour changer                                | Fichier                     |
| ------------------------------------------- | --------------------------- |
| Le parcours, le menu, le CV, la description | `src/contenu/site.ts`       |
| Les projets et leurs études de cas          | `src/contenu/projets.ts`    |
| Les outils du laboratoire                   | `src/contenu/outils.ts`     |
| Les captures d'écran                        | `public/captures/<projet>/` |
| Les couleurs et les polices                 | `src/app/globals.css`       |
| La mascotte 3D                              | `src/mascotte/`             |

L'intro ne se joue qu'une fois par visite. Pour la revoir, ouvrez le site dans une fenêtre privée.

## Formulaire de contact

Copiez `.env.example` en `.env.local` et remplissez `RESEND_API_KEY` et `CONTACT_EMAIL`. Tant que ces deux valeurs manquent, le formulaire répond qu'il n'est pas branché. Les fichiers `.env` ne partent jamais sur GitHub.

## Version de relecture

Chaque envoi sur `main` publie le site sur https://yepeleya.github.io/portfolio-tenena/. Cette version n'a pas de serveur : son formulaire n'envoie rien, et elle demande aux moteurs de recherche de ne pas l'afficher.
