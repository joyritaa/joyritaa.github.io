// RFC 9116 security.txt, served at /.well-known/security.txt
// Contact comes from your site settings; Expires renews every time the site rebuilds.
import type { APIRoute } from 'astro';
import settings from '../../data/settings.json';
import { fixUrl } from '../../lib/utils';

export function getStaticPaths() {
  return [{ params: { wellknown: '.well-known' } }];
}

export const GET: APIRoute = ({ site }) => {
  const base = new URL('/', site).href;
  const contacts = [
    settings.email ? `mailto:${settings.email}` : '',
    fixUrl(settings.socials.linkedin),
    fixUrl(settings.socials.github),
  ].filter(Boolean);
  const expires = new Date(Date.now() + 365 * 24 * 3600 * 1000);
  expires.setUTCHours(0, 0, 0, 0);
  const lines = [
    `# Security contact for ${settings.title}`,
    `# Found a security issue on this site? Thank you. Please report it privately first.`,
    ...contacts.map((c) => `Contact: ${c}`),
    `Expires: ${expires.toISOString()}`,
    `Preferred-Languages: en`,
    `Canonical: ${base}.well-known/security.txt`,
    `Policy: ${base}security/`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
