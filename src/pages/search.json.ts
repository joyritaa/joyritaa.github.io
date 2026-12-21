// Search index for the Ctrl+K search box
import type { APIRoute } from 'astro';
import { getWriteups, postTrack } from '../lib/utils';
import { TRACKS } from '../lib/categories';

export const GET: APIRoute = async () => {
  const posts = await getWriteups();
  const items = [
    ...posts.map((p) => ({
      t: p.data.title,
      u: `/writeups/${p.id}/`,
      s: p.data.summary,
      k: `${TRACKS[postTrack(p)].label} · ${p.data.category}`,
      tr: postTrack(p),
      x: [p.data.category, p.data.platform, ...p.data.tags, ...p.data.attack, ...p.data.tools].filter(Boolean).join(' '),
    })),
    { t: 'About me', u: '/about/', s: 'Bio, certifications, skills and platforms', k: 'Page', tr: 'page', x: 'about bio certifications skills' },
    { t: 'Résumé', u: '/resume/', s: 'Printable résumé and PDF', k: 'Page', tr: 'page', x: 'resume cv hire contact' },
    { t: 'All write-ups', u: '/writeups/', s: 'Red, blue and purple team work', k: 'Page', tr: 'page', x: 'writeups posts blog' },
    { t: 'Security policy', u: '/security/', s: 'How to report a security issue', k: 'Page', tr: 'page', x: 'security.txt vulnerability disclosure' },
  ];
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
