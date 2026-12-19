import type { APIRoute, GetStaticPaths } from 'astro';
import { curriculum } from '../../lib/curriculum';

export const getStaticPaths = (async () => {
  const { entries } = await curriculum();
  return entries.flatMap((entry) => {
    const examples = [
      ...(entry.body ?? '').matchAll(/^\x60{3}python\s*\r?\n([\s\S]*?)^\x60{3}/gm),
    ].map((match) => match[1]);
    if (!examples.length) return [];
    return [{ params: { lesson: entry.data.slug }, props: { examples, title: entry.data.title } }];
  });
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const content =
    '# ' +
    props.title +
    '\n# Run each independent fixture from this file with Python 3.11 or later.\n\n' +
    props.examples.join('\n\n');
  return new Response(content, { headers: { 'Content-Type': 'text/x-python; charset=utf-8' } });
};
