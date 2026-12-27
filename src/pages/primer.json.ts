import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
export const GET: APIRoute = async () =>
  Response.json(
    (await getCollection('primer')).map(({ id, data, body }) => ({
      id: data.key,
      displayId: data.key,
      title: data.title,
      domain: 'Primer',
      module: 'Basics',
      url: '/primer/' + id + '/',
      terms: data.aliases.join(' '),
      body: [data.outcome, body, data.question, data.answer].join(' '),
    })),
  );
