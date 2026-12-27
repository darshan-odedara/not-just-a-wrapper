import { getCollection } from 'astro:content';
import { experiments } from '../components/visualizations/experiments';
import { traces } from '../components/visualizations/traces';
import manifest from '../data/curriculum.json';

// Display numbers follow the manifest. Stable lesson IDs remain the storage and fixture keys.
export const modules = manifest.map((module) => ({
  ...module,
  lessons: module.lessons.map((lesson, index) => ({
    ...lesson,
    displayId: module.id + '.' + String(index + 1).padStart(2, '0'),
  })),
}));
export const allSeeds = modules.flatMap((module) =>
  module.lessons.map((lesson) => ({ ...lesson, domainId: module.id })),
);
const displayIds = new Map(allSeeds.map((seed) => [seed.id, seed.displayId]));
export function displayId(id: string) {
  const value = displayIds.get(id);
  if (!value) throw new Error('Unknown lesson ID ' + id);
  return value;
}
export const lessonUrl = (domain: string, slug: string) =>
  '/learn/' + domain.toLowerCase() + '/' + slug + '/';
export async function curriculum() {
  const [entries, primer] = await Promise.all([
    getCollection('curriculum'),
    getCollection('primer'),
  ]);
  const units = new Map(
    primer
      .sort((a, b) => a.data.key.localeCompare(b.data.key))
      .map((unit) => [unit.data.key, unit]),
  );
  if (units.size !== primer.length) throw new Error('Duplicate primer keys');
  for (const { data } of primer) {
    if (data.needs.some((key) => !units.has(key) || key >= data.key))
      throw new Error('Missing or out-of-order primer dependency at ' + data.key);
  }
  const byId = new Map(entries.map((entry) => [entry.data.lessonId, entry]));
  if (byId.size !== entries.length) throw new Error('Duplicate lesson IDs');
  if (entries.length !== allSeeds.length)
    throw new Error('Every core lesson requires an authored entry');
  if (new Set(entries.map((e) => e.data.slug)).size !== entries.length)
    throw new Error('Lesson slugs must be unique across Python download routes');
  const visited = new Set<string>(),
    active = new Set<string>();
  function visit(id: string) {
    if (active.has(id)) throw new Error('Prerequisite cycle at ' + id);
    if (visited.has(id)) return;
    const entry = byId.get(id);
    if (!entry) throw new Error('Unknown prerequisite ' + id);
    active.add(id);
    entry.data.prerequisites.forEach(visit);
    active.delete(id);
    visited.add(id);
  }
  entries.forEach((entry) => {
    if (entry.data.primerRefs.some((key) => !units.has(key)))
      throw new Error('Unknown primer at ' + entry.id);
    const seed = allSeeds.find((item) => item.id === entry.data.lessonId);
    if (!seed || seed.domainId !== entry.data.domainId || seed.slug !== entry.data.slug)
      throw new Error('Manifest mismatch: ' + entry.data.lessonId);
    if (entry.data.quiz.some((item) => item.answer >= item.options.length))
      throw new Error('Invalid quiz answer: ' + entry.data.lessonId);
    const id = entry.data.lessonId;
    if (entry.data.visualizationIds.includes('case') !== Boolean(experiments[id] || traces[id]))
      throw new Error('Missing case or incorrect lesson mapping: ' + id);
    visit(entry.data.lessonId);
  });
  return { entries, byId, units };
}
