import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { CATEGORIES } from './lib/categories';

// The admin panel may save an empty optional field as "" or null — treat those as "not set".
const optional = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => (v === '' || v === null ? undefined : v), schema.optional());

const list = () =>
  z
    .array(z.string())
    .nullish()
    .transform((t) => (t ?? []).map((s) => String(s).trim()).filter(Boolean));

// Posts live in track folders (red/, blue/, purple/, notes/). The URL uses only the file name.
const writeups = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/writeups',
    generateId: ({ entry }) => entry.replace(/^.*\//, '').replace(/\.md$/i, '').toLowerCase(),
  }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updated: optional(z.coerce.date()),
    summary: z.string(),
    category: z.enum(CATEGORIES),
    tags: list(),
    severity: optional(z.enum(['Informational', 'Low', 'Medium', 'High', 'Critical'])),
    tlp: optional(z.enum(['CLEAR', 'GREEN', 'AMBER', 'RED'])),
    cover: optional(z.string()),
    draft: z.boolean().nullish().transform((d) => d ?? false),
    // Red team extras
    platform: optional(z.string()),
    difficulty: optional(z.string()),
    machineStatus: optional(z.enum(['Retired', 'Active'])),
    cvss: optional(z.coerce.number().min(0).max(10)),
    // Shared extras
    attack: list(),
    tools: list(),
    repo: optional(z.string()),
  }),
});

const certifications = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/certifications' }),
  schema: z.object({
    name: z.string(),
    short: optional(z.string()),
    issuer: z.string(),
    status: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? 'Active' : v),
      z.enum(['Active', 'In progress', 'Expired']),
    ),
    track: optional(z.enum(['Red', 'Blue', 'Purple', 'General'])),
    issued: optional(z.coerce.date()),
    expires: optional(z.coerce.date()),
    target: optional(z.coerce.date()),
    progress: optional(z.coerce.number().min(0).max(100)),
    credentialId: optional(z.string()),
    verifyUrl: optional(z.string()),
    badge: optional(z.string()),
    featured: z.boolean().nullish().transform((f) => f ?? true),
    order: z.coerce.number().nullish().transform((o) => o ?? 100),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    headline: z.string(),
    role: optional(z.string()),
    location: optional(z.string()),
    available: z.boolean().nullish().transform((a) => a ?? false),
    services: z
      .array(z.object({ title: z.string(), description: z.string() }))
      .nullish()
      .transform((s) => s ?? []),
    redSkills: list(),
    blueSkills: list(),
    skills: list(),
    experience: z
      .array(
        z.object({
          role: z.string(),
          org: z.string(),
          period: optional(z.string()),
          description: optional(z.string()),
        }),
      )
      .nullish()
      .transform((e) => e ?? []),
  }),
});

export const collections = { writeups, certifications, pages };
