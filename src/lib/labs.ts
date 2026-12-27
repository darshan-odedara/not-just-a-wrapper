import { curriculum, lessonUrl, allSeeds, displayId } from './curriculum';
import { groupOf, type GroupId } from './groups';
import type { LabInfo } from './lab-types';
import { info as models } from './lab-info/models';
import { info as contextProtocol } from './lab-info/context-protocol';
import { info as retrieval } from './lab-info/retrieval';
import { info as runtimeProduction } from './lab-info/runtime-production';

import * as providers from './lab-info/providers-context';
import * as agents from './lab-info/tools-agents';
import * as harness from './lab-info/memory-harness';
import * as services from './lab-info/infrastructure-evaluation';
import * as safety from './lab-info/safety-design';

export type LabEntry = LabInfo & {
  id: string;
  slug: string;
  module: string;
  group: GroupId;
  lessons: { displayId: string; title: string; url: string }[];
};

export const labInfo: Record<string, LabInfo> = {
  ...models,
  ...contextProtocol,
  ...retrieval,
  ...runtimeProduction,
  ...providers,
  ...agents,
  ...harness,
  ...services,
  ...safety,
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export async function labCatalog(): Promise<LabEntry[]> {
  const { entries } = await curriculum();
  const order = new Map(allSeeds.map((s, i) => [s.id, i]));
  const sorted = [...entries].sort(
    (a, b) => order.get(a.data.lessonId)! - order.get(b.data.lessonId)!,
  );
  const catalog = new Map<string, LabEntry>();
  for (const { data } of sorted) {
    const lesson = {
      displayId: displayId(data.lessonId),
      title: data.title,
      url: lessonUrl(data.domainId, data.slug),
    };
    for (const id of data.visualizationIds) {
      if (id === 'source') continue;
      const existing = catalog.get(id);
      if (existing) {
        existing.lessons.push(lesson);
        continue;
      }
      const info = labInfo[id];
      if (!info) throw new Error('No description for lab ' + id);
      catalog.set(id, {
        ...info,
        id,
        slug: slugify(info.title),
        module: data.domainId,
        group: groupOf(data.domainId),
        lessons: [lesson],
      });
    }
  }
  const all = [...catalog.values()];
  if (new Set(all.map((l) => l.slug)).size !== all.length)
    throw new Error('Two labs share a playground URL');
  return all;
}
