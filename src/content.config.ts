import { defineCollection } from 'astro:content';
import { z } from 'zod';
import { visualizationIds } from './lib/visualizations';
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
    primerRefs: z.array(z.string()).default([]),
    start: z.object({
      hook: z.string().min(1),
      scene: z.string().min(1),
      steps: z.array(z.string().min(1)).min(2),
      question: z.string().min(1),
      hint: z.string().min(1),
      answer: z.string().min(1),
      trace: z.string().min(1),
      transfer: z.string().min(1),
    }).optional(),
    objectives: z.array(z.string()).min(2),
    glossary: z
      .array(z.object({ term: z.string().trim().min(1), definition: z.string().trim().min(1) }))
      .min(1),
    visualizationIds: z.array(z.enum([...visualizationIds, 'case', 'source'])).min(1),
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
    lab: z.object({
      task: z.string(),
      acceptance: z.array(z.string().trim().min(1)).min(1),
      solution: z.string().trim().min(1),
    }),
    references: z
      .array(
        z.object({
          title: z.string(),
          url: z.httpUrl(),
          author: z.string(),
          type: z.string(),
          publishedAt: z.string().optional(),
          verifiedAt: z.iso.date(),
          version: z.string(),
          status: z.enum(['verified', 'pending']),
        }),
      )
      .min(1),
    lastReviewed: z.iso.date(),
    contentVersion: z.number().int().positive(),
    status: z.enum(['reviewed', 'draft']),
  }),
});
const primer = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/primer' }),
  schema: z.object({
    key: z.string().regex(/^P\d{2}$/),
    title: z.string(),
    outcome: z.string(),
    aliases: z.array(z.string()),
    needs: z.array(z.string()),
    question: z.string(),
    hint: z.string(),
    answer: z.string(),
    source: z.httpUrl(),
  }),
});
export const collections = { curriculum, primer };
