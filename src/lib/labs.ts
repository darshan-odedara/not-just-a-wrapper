import { experiments } from '../components/visualizations/experiments';
import { traces } from '../components/visualizations/traces';
import { curriculum, lessonUrl, allSeeds, displayId } from './curriculum';
import { groupOf, type GroupId } from './groups';
import type { LabInfo } from './lab-types';
import { info as models } from './lab-info/models';
import { info as contextProtocol } from './lab-info/context-protocol';
import { info as retrieval } from './lab-info/retrieval';
import { info as runtimeProduction } from './lab-info/runtime-production';

// The lab catalogue: every reusable lab plus every lesson case, with the lessons that use it.
export type LabEntry = LabInfo & {
  /** Key for <Lab id>: a lab id such as "kv", or "case" for lesson cases. */
  id: string;
  /** Lesson whose fixtures the lab needs (cases and lesson-tuned labs). */
  lessonId?: string;
  /** URL segment under /playground/. */
  slug: string;
  kind: 'lab' | 'case';
  module: string;
  group: GroupId;
  lessons: { displayId: string; title: string; url: string }[];
};

export const labInfo: Record<string, LabInfo> = {
  ...models,
  ...contextProtocol,
  ...retrieval,
  ...runtimeProduction,
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function caseInfo(lessonId: string): LabInfo {
  const experiment = experiments[lessonId];
  if (experiment) {
    const [a, b] = experiment.axes.map((axis) => axis[0].replace(/\s*\(.*\)$/, '').toLowerCase());
    const [r1, r2] = experiment.run(experiment.axes[0][1], experiment.axes[1][1]);
    return {
      title: experiment.title,
      summary: experiment.assumptions,
      howToUse: [
        `Move the ${a} slider.`,
        `Move the ${b} slider.`,
        'Read the two figures and the note under them.',
      ],
      whatToNotice: [
        `How ${r1[0].toLowerCase()} and ${r2[0].toLowerCase()} respond to each slider.`,
        'The point where the note changes its advice.',
      ],
    };
  }
  const [title, question, controls] = traces[lessonId];
  return {
    title,
    summary: question,
    howToUse: [
      `Switch “${controls[0]}” on or off.`,
      `Switch “${controls[1]}” on or off.`,
      'Step through the run with Next event.',
    ],
    whatToNotice: [
      'Which combination of switches changes the final step.',
      'Where the run stops early instead of guessing.',
    ],
  };
}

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
      const key = id === 'case' ? 'case:' + data.lessonId : id;
      const existing = catalog.get(key);
      if (existing) {
        existing.lessons.push(lesson);
        continue;
      }
      const info = id === 'case' ? caseInfo(data.lessonId) : labInfo[id];
      if (!info) throw new Error('No description for lab ' + id);
      catalog.set(key, {
        ...info,
        id,
        lessonId: id === 'case' ? data.lessonId : undefined,
        slug: slugify(info.title),
        kind: id === 'case' ? 'case' : 'lab',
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
