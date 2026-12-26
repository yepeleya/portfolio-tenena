import type { NextConfig } from 'next';

const dev = process.env.NODE_ENV === 'development';

// Les pages sont statiques : Next y insère ses propres scripts en ligne, d'où 'unsafe-inline'.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${dev ? ' ws:' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

// Version de relecture sur GitHub Pages : des fichiers seuls, sans serveur (voir .github/workflows/pages.yml).
const apercu: NextConfig = {
  output: 'export',
  basePath: process.env.NEXT_PUBLIC_DOSSIER,
  images: { unoptimized: true },
};

const site: NextConfig = {
  poweredByHeader: false,
  headers: async () => [
    {
      source: '/:chemin*',
      headers: [
        { key: 'Content-Security-Policy', value: csp },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
      ],
    },
  ],
};

export default process.env.NEXT_PUBLIC_APERCU === '1' ? apercu : site;
