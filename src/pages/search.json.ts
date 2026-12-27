import type { APIRoute } from 'astro';
import { curriculum, lessonUrl, modules, displayId } from '../lib/curriculum';
export const GET: APIRoute = async () => {
  const { entries } = await curriculum();
  return new Response(
    JSON.stringify(
      entries.map(({ data, body }) => ({
        id: data.lessonId,
        displayId: displayId(data.lessonId),
        title: data.title,
        domain: data.domainId,
        module: modules.find((m) => m.id === data.domainId)?.title ?? '',
        url: lessonUrl(data.domainId, data.slug),
        terms: data.glossary.map((g) => g.term).join(' '),
        body: body + ' ' + Object.values(data.start ?? {}).flat().join(' ') + ' ' + data.glossary.map((g) => g.term + ' ' + g.definition).join(' '),
      })),
    ),
    { headers: { 'Content-Type': 'application/json' } },
  );
};
