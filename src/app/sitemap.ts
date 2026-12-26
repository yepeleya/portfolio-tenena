import type { MetadataRoute } from 'next';
import { PROJETS } from '@/contenu/projets';
import { SITE } from '@/contenu/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE.url }, ...PROJETS.map((p) => ({ url: `${SITE.url}/realisations/${p.slug}` }))];
}
