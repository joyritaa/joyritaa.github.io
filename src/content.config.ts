import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// The admin panel may save an empty optional field as "" or null — treat those as "not set".
const optional = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => (v === '' || v === null ? undefined : v), schema.optional());

import { CATEGORIES } from './lib/categories';

const writeups = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writeups' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updated: optional(z.coerce.date()),
    summary: z.string(),
    category: z.enum(CATEGORIES),
    tags: z.array(z.string()).nullish().transform((t) => t ?? []),
    severity: optional(z.enum(['Informational', 'Low', 'Medium', 'High', 'Critical'])),
    tlp: optional(z.enum(['CLEAR', 'GREEN', 'AMBER', 'RED'])),
    cover: optional(z.string()),
    draft: z.boolean().nullish().transform((d) => d ?? false),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    headline: z.string(),
    role: optional(z.string()),
    location: optional(z.string()),
    photo: optional(z.string()),
    available: z.boolean().nullish().transform((a) => a ?? false),
    services: z
      .array(z.object({ title: z.string(), description: z.string() }))
      .nullish()
      .transform((s) => s ?? []),
    skills: z.array(z.string()).nullish().transform((s) => s ?? []),
    certifications: z
      .array(z.object({ name: z.string(), issuer: optional(z.string()), year: optional(z.coerce.string()) }))
      .nullish()
      .transform((c) => c ?? []),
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

export const collections = { writeups, pages };
