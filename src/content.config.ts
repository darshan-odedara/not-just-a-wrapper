import { defineCollection } from 'astro:content';
import { z } from 'zod';
import { glob } from 'astro/loaders';

const curriculum = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/curriculum' }),
  schema: z.object({
    lessonId: z.string(),
    domainId: z.string(),
    slug: z.string(),
    title: z.string(),
    level: z.enum(['Foundation', 'Intermediate', 'Advanced']),
    estimatedMinutes: z.number().positive(),
    prerequisites: z.array(z.string()),
    objectives: z.array(z.string()).min(2),
    glossary: z.array(z.object({ term: z.string(), definition: z.string() })),
    visualizationIds: z.array(z.string()),
    quiz: z
      .array(
        z.object({
          question: z.string(),
          options: z.array(z.string()).min(2),
          answer: z.number().int().nonnegative(),
          explanation: z.string(),
        }),
      )
      .min(3)
      .max(5),
    lab: z.object({ task: z.string(), acceptance: z.array(z.string()), solution: z.string() }),
    references: z.array(
      z.object({
        title: z.string(),
        url: z.url(),
        author: z.string(),
        type: z.string(),
        publishedAt: z.string().optional(),
        verifiedAt: z.string(),
        version: z.string(),
        status: z.enum(['verified', 'pending']),
      }),
    ),
    lastReviewed: z.string(),
    contentVersion: z.number().int().positive(),
    status: z.enum(['reviewed', 'draft']),
  }),
});
export const collections = { curriculum };
