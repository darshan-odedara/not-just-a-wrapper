import type { APIRoute } from 'astro';
import source from '../../data/milestones.py?raw';

const [preface, ...stages] = source.split(/^# Milestone /m);
export function getStaticPaths() {
  return stages.map((_, index) => ({ params: { number: String(index + 1) } }));
}
export const GET: APIRoute = ({ params }) => {
  const count = Number(params.number);
  const program = [preface, ...stages.slice(0, count)].join('# Milestone ');
  return new Response(program, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
