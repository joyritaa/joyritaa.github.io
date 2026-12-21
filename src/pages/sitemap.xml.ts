import type { APIRoute } from 'astro';
import { getWriteups, slugify } from '../lib/utils';

export const GET: APIRoute = async ({ site }) => {
  const posts = await getWriteups();
  const tags = [...new Set(posts.flatMap((p) => p.data.tags.map(slugify)).filter(Boolean))];
  const u = (path: string) => new URL(path, site).href;
  const entries = [
    { loc: u('/'), lastmod: posts[0]?.data.date },
    { loc: u('/writeups/'), lastmod: posts[0]?.data.date },
    { loc: u('/about/') },
    { loc: u('/resume/') },
    { loc: u('/security/') },
    ...posts.map((p) => ({ loc: u(`/writeups/${p.id}/`), lastmod: p.data.updated ?? p.data.date })),
    ...tags.map((t) => ({ loc: u(`/tags/${t}/`) })),
  ];
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries
      .map((e) => `  <url><loc>${e.loc}</loc>${e.lastmod ? `<lastmod>${e.lastmod.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`)
      .join('\n') +
    '\n</urlset>\n';
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
