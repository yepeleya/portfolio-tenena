import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { Cadre } from '@/composants/Cadre';
import { DOSSIER } from '@/lib/adresse';
import { SITE } from '@/contenu/site';
import './globals.css';

const titre = localFont({
  src: '../polices/gabarito-latin-wght-normal.woff2',
  weight: '400 900',
  variable: '--police-titre',
});
const texte = localFont({
  src: '../polices/atkinson-hyperlegible-next-latin-wght-normal.woff2',
  weight: '200 800',
  variable: '--police-texte',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.titre, template: '%s | TeneLab' },
  description: SITE.description,
  authors: [{ name: 'Tenena Yeo' }],
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: SITE.nom,
    title: SITE.titre,
    description: SITE.description,
    images: [SITE.partage],
  },
  robots: SITE.apercu ? { index: false, follow: false } : undefined,
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#ffffff' };

// Décide avant le premier affichage si l'intro doit être jouée : accueil, première visite, animations permises.
const DECIDER_INTRO = `try{if(location.pathname.replace(/\\/$/,'')==='${DOSSIER}'&&!location.hash&&!sessionStorage.intro&&!matchMedia('(prefers-reduced-motion:reduce)').matches){sessionStorage.intro=1;document.documentElement.dataset.intro=''}}catch(e){}`;

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${titre.variable} ${texte.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: DECIDER_INTRO }} />
      </head>
      <body>
        <a href="#contenu" className="evitement bouton noir">
          Aller au contenu
        </a>
        <Cadre>{children}</Cadre>
      </body>
    </html>
  );
}
