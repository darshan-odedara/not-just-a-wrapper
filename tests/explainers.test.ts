// Checks every explainer component in lesson MDX without a full site build: references resolve,
// layouts fit, labels fit their boxes and glossary terms exist. Set EXPLAINERS_DIR to check one
// module folder, for example EXPLAINERS_DIR=05-rag.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createProcessor } from '@mdx-js/mdx';
import remarkMath from 'remark-math';

type Node = {
  type: string;
  name?: string;
  value?: string;
  attributes?: { type: string; name: string; value: unknown }[];
  children?: Node[];
};

const root = 'src/content/curriculum';
const only = process.env.EXPLAINERS_DIR;
const files = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.mdx'))
  .filter((f) => !only || f.replace(/\\/g, '/').startsWith(only));

const known = new Set([
  'Lab',
  'CodeGuide',
  'KeyIdeas',
  'Walkthrough',
  'Flow',
  'Sequence',
  'Compare',
  'Stack',
  'Callout',
  'Cheatsheet',
  'Term',
]);

function attrs(node: Node): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const a of node.attributes ?? []) {
    if (a.type !== 'mdxJsxAttribute') continue;
    const v = a.value as { type?: string; value?: string } | string | null;
    out[a.name] =
      v && typeof v === 'object' && v.type === 'mdxJsxAttributeValueExpression'
        ? new Function('return (' + v.value + ')')()
        : (v ?? true);
  }
  return out;
}
const text = (node: Node): string =>
  node.type === 'text' ? (node.value ?? '') : (node.children ?? []).map(text).join('');

function walk(node: Node, visit: (n: Node) => void) {
  visit(node);
  node.children?.forEach((c) => walk(c, visit));
}

// Does the segment p→q pass through the box centred at c with half-sizes hw, hh?
function crosses(p: number[], q: number[], c: number[], hw: number, hh: number) {
  for (let i = 1; i < 40; i++) {
    const t = i / 40;
    const x = p[0] + (q[0] - p[0]) * t,
      y = p[1] + (q[1] - p[1]) * t;
    if (Math.abs(x - c[0]) < hw && Math.abs(y - c[1]) < hh) return true;
  }
  return false;
}

type Problem = string;
function checkWalkthrough(a: Record<string, unknown>, problems: Problem[]) {
  const nodes = a.nodes as { id: string; label: string; sub?: string; col: number; row: number }[];
  const edges = a.edges as { from: string; to: string; label?: string }[];
  const steps = a.steps as { title: string; text: string; nodes: string[]; edges?: string[] }[];
  if (typeof a.title !== 'string') problems.push('Walkthrough needs a title');
  if (!Array.isArray(nodes) || !Array.isArray(edges) || !Array.isArray(steps))
    return problems.push('Walkthrough needs nodes, edges and steps arrays');
  const ids = new Set(nodes.map((n) => n.id));
  if (ids.size !== nodes.length) problems.push('Walkthrough node ids must be unique');
  const cells = new Set(nodes.map((n) => n.col + ',' + n.row));
  if (cells.size !== nodes.length) problems.push('Two walkthrough nodes share a grid cell');
  const cols = Math.max(...nodes.map((n) => n.col)) + 1;
  const rows = Math.max(...nodes.map((n) => n.row)) + 1;
  if (cols > 5) problems.push(`Walkthrough is ${cols} columns wide; use at most 5`);
  if (rows > 3) problems.push(`Walkthrough is ${rows} rows tall; use at most 3`);
  const tight = cols >= 5 || rows >= 3;
  const maxLabel = tight ? 14 : 16;
  const maxSub = cols >= 5 ? 16 : 19;
  for (const n of nodes) {
    if (!Number.isInteger(n.col) || !Number.isInteger(n.row) || n.col < 0 || n.row < 0)
      problems.push(`Node ${n.id} needs whole-number col and row`);
    if (n.label.length > maxLabel)
      problems.push(`Node label "${n.label}" is longer than ${maxLabel} characters`);
    if (n.sub && n.sub.length > maxSub)
      problems.push(`Node subtitle "${n.sub}" is longer than ${maxSub} characters`);
  }
  const edgeKeys = new Set<string>();
  for (const e of edges) {
    if (!ids.has(e.from) || !ids.has(e.to)) problems.push(`Edge ${e.from}>${e.to} names a missing node`);
    edgeKeys.add(e.from + '>' + e.to);
    if (e.label && e.label.length > 16) problems.push(`Edge label "${e.label}" is longer than 16 characters`);
  }
  // No edge may run through a third node, in either the wide or the transposed layout.
  const at = new Map(nodes.map((n) => [n.id, n]));
  for (const layout of ['wide', 'tall'] as const) {
    const pos = (n: { col: number; row: number }) =>
      layout === 'wide' ? [n.col * 10 + 5, n.row * 10 + 5] : [n.row * 10 + 5, n.col * 10 + 5];
    for (const e of edges) {
      const a1 = at.get(e.from),
        b1 = at.get(e.to);
      if (!a1 || !b1) continue;
      for (const n of nodes) {
        if (n.id === e.from || n.id === e.to) continue;
        if (crosses(pos(a1), pos(b1), pos(n), 4, 3))
          problems.push(`Edge ${e.from}>${e.to} passes through node ${n.id} (${layout} layout)`);
      }
    }
  }
  if (steps.length < 3 || steps.length > 12) problems.push('Walkthrough needs 3 to 12 steps');
  for (const s of steps) {
    if (!s.title || !s.text) problems.push('Every step needs a title and text');
    for (const id of s.nodes ?? []) if (!ids.has(id)) problems.push(`Step "${s.title}" names missing node ${id}`);
    for (const k of s.edges ?? []) if (!edgeKeys.has(k)) problems.push(`Step "${s.title}" names missing edge ${k}`);
  }
}

function checkLesson(file: string): Problem[] {
  const source = readFileSync(root + '/' + file, 'utf8');
  const field = (name: string) => JSON.parse(source.match(new RegExp('^' + name + ': (.*)$', 'm'))![1]);
  const glossary: { term: string }[] = field('glossary');
  const kinds: string[] = field('visualizationIds');
  const body = source.replace(/^---[\s\S]*?\n---\r?\n/, '');
  const problems: Problem[] = [];
  let tree: Node;
  try {
    tree = createProcessor({ remarkPlugins: [remarkMath] }).parse(body) as unknown as Node;
  } catch (e) {
    return ['MDX does not parse: ' + (e as Error).message];
  }
  const count: Record<string, number> = {};
  walk(tree, (n) => {
    if (n.type !== 'mdxJsxFlowElement' && n.type !== 'mdxJsxTextElement') return;
    const name = n.name ?? '';
    count[name] = (count[name] ?? 0) + 1;
    if (!known.has(name)) return void problems.push(`Unknown component <${name}>`);
    let a: Record<string, unknown>;
    try {
      a = attrs(n);
    } catch (e) {
      return void problems.push(`<${name}> has a prop that is not valid JavaScript: ${(e as Error).message}`);
    }
    const strings = JSON.stringify(a);
    if (strings.includes(' · ')) problems.push(`<${name}> text uses a middle dot`);
    if (strings.includes('—')) problems.push(`<${name}> text uses an em dash`);
    if (name === 'Lab') {
      if (!kinds.includes(a.id as string)) problems.push(`<Lab id="${a.id}"> is not in visualizationIds`);
      if ((a.id === 'case' || a.id === 'workflow') && !a.lesson) problems.push(`<Lab id="${a.id}"> needs lesson`);
    }
    if (name === 'Walkthrough') checkWalkthrough(a, problems);
    if (name === 'Flow') {
      const steps = a.steps as unknown[];
      if (!Array.isArray(steps) || steps.length < 2 || steps.length > 6) problems.push('Flow needs 2 to 6 steps');
      else if (a.direction === 'row' && steps.length > 4) problems.push('A row Flow fits at most 4 steps');
    }
    if (name === 'Sequence') {
      const actors = a.actors as string[];
      const messages = a.messages as { from: number; to: number; label: string }[];
      if (!Array.isArray(actors) || actors.length < 2 || actors.length > 4) problems.push('Sequence needs 2 to 4 actors');
      else
        for (const m of messages ?? [])
          if (m.from === m.to || !actors[m.from] || !actors[m.to]) problems.push(`Sequence message "${m.label}" has bad actors`);
    }
    if (name === 'Compare') {
      const cols = a.columns as { points: string[] }[];
      if (!Array.isArray(cols) || cols.length < 2 || cols.length > 3) problems.push('Compare needs 2 or 3 columns');
    }
    if (name === 'Stack') {
      const layers = a.layers as unknown[];
      if (!Array.isArray(layers) || layers.length < 2 || layers.length > 6) problems.push('Stack needs 2 to 6 layers');
    }
    if (name === 'Cheatsheet') {
      const rows = a.rows as unknown[][];
      if (!Array.isArray(rows) || rows.length < 3 || rows.length > 7 || rows.some((r) => r.length !== 2))
        problems.push('Cheatsheet needs 3 to 7 [symptom, fix] rows');
    }
    if (name === 'Term') {
      const wanted = ((a.term as string) ?? text(n)).toLowerCase();
      if (!a.def && !glossary.some((g) => g.term.toLowerCase() === wanted))
        problems.push(`<Term> "${wanted}" is not in this lesson's glossary`);
    }
  });
  for (const k of kinds) if (k !== 'source' && !body.includes(`<Lab id="${k}"`)) problems.push(`Lab ${k} is not placed`);
  // Every lesson carries the core explainers.
  if (count.KeyIdeas !== 1) problems.push('Needs exactly one <KeyIdeas>');
  if ((count.Walkthrough ?? 0) < 1) problems.push('Needs a <Walkthrough>');
  if (count.Cheatsheet !== 1) problems.push('Needs exactly one <Cheatsheet>');
  const figures = ['Flow', 'Sequence', 'Compare', 'Stack'].reduce((s, k) => s + (count[k] ?? 0), 0);
  if (figures < 1) problems.push('Needs at least one Flow, Sequence, Compare or Stack figure');
  return problems;
}

test('lesson explainers are valid and every lesson has the core set', () => {
  assert.ok(files.length > 0, 'No lessons matched');
  const failures = files
    .map((f) => [f, checkLesson(f)] as const)
    .filter(([, p]) => p.length)
    .map(([f, p]) => f + '\n  - ' + p.join('\n  - '));
  assert.equal(failures.length, 0, failures.length + ' lessons have problems:\n' + failures.join('\n'));
});
