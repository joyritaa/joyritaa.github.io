import { getCollection, type CollectionEntry } from 'astro:content';
import { trackOf, type Track } from './categories';

export type Writeup = CollectionEntry<'writeups'>;
export type Certification = CollectionEntry<'certifications'>;

/**
 * Write-ups that are safe to show, newest first.
 * Drafts, and CTF write-ups for machines still marked "Active", never appear on the live site.
 * Both still show up when you preview locally with `npm run dev`.
 */
export async function getWriteups(): Promise<Writeup[]> {
  const all = await getCollection('writeups', ({ data }) =>
    import.meta.env.PROD ? !data.draft && data.machineStatus !== 'Active' : true,
  );
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getCertifications() {
  const all = await getCollection('certifications');
  const sorted = all.sort(
    (a, b) => a.data.order - b.data.order || (b.data.issued?.valueOf() ?? 0) - (a.data.issued?.valueOf() ?? 0),
  );
  return {
    all: sorted,
    active: sorted.filter((c) => c.data.status === 'Active'),
    pursuing: sorted.filter((c) => c.data.status === 'In progress'),
    expired: sorted.filter((c) => c.data.status === 'Expired'),
  };
}

export const postTrack = (post: Writeup): Track => trackOf(post.data.category);

export function formatDate(d: Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }): string {
  return d.toLocaleDateString('en-GB', { ...opts, timeZone: 'UTC' });
}

export function readingTime(text = ''): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** CVSS v3 qualitative rating */
export function cvssRating(score: number): string {
  if (score === 0) return 'None';
  if (score < 4) return 'Low';
  if (score < 7) return 'Medium';
  if (score < 9) return 'High';
  return 'Critical';
}

/** T1558.003 → https://attack.mitre.org/techniques/T1558/003/ */
export function attackUrl(id: string): string | undefined {
  const m = id.trim().toUpperCase().match(/^(T\d{4})(?:\.(\d{3}))?$/);
  if (!m) return undefined;
  return `https://attack.mitre.org/techniques/${m[1]}/${m[2] ? m[2] + '/' : ''}`;
}

export function initials(name: string): string {
  const clean = name.replace(/[^A-Za-z0-9 ]/g, ' ').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (clean.slice(0, 2) || '4').toUpperCase();
}

/** Add https:// to links typed without it (e.g. "www.linkedin.com/in/…") */
export function fixUrl(u?: string): string {
  const v = (u || '').trim();
  if (!v) return '';
  return /^(https?:|mailto:)/i.test(v) ? v : `https://${v.replace(/^\/+/, '')}`;
}

/** Write-ups that aren't the bundled "Template:" samples */
export const isRealPost = (p: Writeup) => !p.data.tags.includes('template') && !/^template:/i.test(p.data.title);
