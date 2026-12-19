import type { APIRoute } from 'astro';
import { curriculum, lessonUrl } from '../lib/curriculum';
export const GET: APIRoute = async () => {
  const { entries } = await curriculum();
  return new Response(
    JSON.stringify(
      entries.map(({ data, body }) => ({
        title: data.title,
        domain: data.domainId,
        url: lessonUrl(data.domainId, data.slug),
        body:
          data.lessonId +
          ' ' +
          body +
          ' ' +
          data.glossary.map((g) => g.term + ' ' + g.definition).join(' '),
      })),
    ),
    { headers: { 'Content-Type': 'application/json' } },
  );
};
