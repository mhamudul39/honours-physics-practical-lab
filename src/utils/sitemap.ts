export const SITEMAP_CANONICAL_ORIGIN =
  'https://honours-physics-practical-lab.physicslabbd.workers.dev';

/**
 * Extracts all READY experiment slugs directly from `experimentsRegistry.ts` source text
 * so Vite dev/build automatically includes every newly-readied experiment in sitemap.xml
 * without duplicating the registry or loading React lazy chunks in Node.
 */
export function extractReadySlugsFromRegistrySource(source: string): string[] {
  const slugs: string[] = [];
  const regex = /readyEntry\(\s*\{[\s\S]*?\bid:\s*['"]([a-z0-9-]+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(source)) !== null) {
    const slug = match[1];
    if (slug && !slugs.includes(slug)) {
      slugs.push(slug);
    }
  }
  return slugs;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates a valid XML sitemap listing the home URL, static pages (/about, /contact),
 * and every READY experiment real path.
 */
export function generateSitemapXml(
  baseUrl: string,
  readySlugs: string[],
  lastmod?: string
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const lastmodTag = lastmod ? `\n    <lastmod>${escapeXml(lastmod)}</lastmod>` : '';

  const urls = [
    `  <url>\n    <loc>${escapeXml(`${cleanBase}/`)}</loc>${lastmodTag}\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
    `  <url>\n    <loc>${escapeXml(`${cleanBase}/about`)}</loc>${lastmodTag}\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`,
    `  <url>\n    <loc>${escapeXml(`${cleanBase}/contact`)}</loc>${lastmodTag}\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`,
    ...readySlugs.map(
      (slug) =>
        `  <url>\n    <loc>${escapeXml(`${cleanBase}/${slug}`)}</loc>${lastmodTag}\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>`
    ),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

/**
 * Generates robots.txt allowing all crawlers and pointing to the canonical sitemap.xml.
 */
export function generateRobotsTxt(baseUrl: string = SITEMAP_CANONICAL_ORIGIN): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  return `User-agent: *\nAllow: /\n\nSitemap: ${cleanBase}/sitemap.xml\n`;
}
