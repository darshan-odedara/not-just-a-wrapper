import { useEffect, useId, useState } from 'react';

// A diagram you step through: each step lights up the nodes and edges it talks about.
// Nodes sit on a grid. Wide screens draw it as authored; narrow screens draw it transposed
// (columns become rows), so a left-to-right pipeline becomes a top-to-bottom one.

export type WalkNode = { id: string; label: string; sub?: string; col: number; row: number };
export type WalkEdge = { from: string; to: string; label?: string };
export type WalkStep = { title: string; text: string; nodes: string[]; edges?: string[] };

const CELL_H = 104,
  BOX_H = 58;
type Grid = { cell: number; box: number };
// Wide diagrams with five or more columns, and narrow ones with three or more, use a tighter
// grid so labels stay readable at the width they are shown.
const gridFor = (cols: number, layout: Layout): Grid =>
  layout === 'wide'
    ? cols >= 5
      ? { cell: 146, box: 114 }
      : { cell: 170, box: 138 }
    : cols >= 3
      ? { cell: 150, box: 128 }
      : { cell: 170, box: 138 };

type Layout = 'wide' | 'tall';

function place(node: WalkNode, layout: Layout, g: Grid) {
  const col = layout === 'wide' ? node.col : node.row;
  const row = layout === 'wide' ? node.row : node.col;
  return { x: col * g.cell + g.cell / 2, y: row * CELL_H + CELL_H / 2 };
}

// Where the segment from a box centre toward a point leaves the box.
function exit(g: Grid, cx: number, cy: number, tx: number, ty: number, pad = 4) {
  const dx = tx - cx,
    dy = ty - cy;
  const sx = dx ? (g.box / 2 + pad) / Math.abs(dx) : Infinity;
  const sy = dy ? (BOX_H / 2 + pad) / Math.abs(dy) : Infinity;
  const s = Math.min(sx, sy);
  return { x: cx + dx * s, y: cy + dy * s };
}

const key = (e: WalkEdge) => e.from + '>' + e.to;

function Diagram({
  layout,
  nodes,
  edges,
  step,
  seen,
  uid,
}: {
  layout: Layout;
  nodes: WalkNode[];
  edges: WalkEdge[];
  step: WalkStep;
  seen: Set<string>;
  uid: string;
}) {
  const cols = Math.max(...nodes.map((n) => (layout === 'wide' ? n.col : n.row))) + 1;
  const rows = Math.max(...nodes.map((n) => (layout === 'wide' ? n.row : n.col))) + 1;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const activeEdges = new Set(step.edges ?? []);
  const g = gridFor(cols, layout);
  const lines = edges.map((e) => {
    const pa = place(byId.get(e.from)!, layout, g),
      pb = place(byId.get(e.to)!, layout, g);
    const s = exit(g, pa.x, pa.y, pb.x, pb.y),
      t = exit(g, pb.x, pb.y, pa.x, pa.y, 6);
    const dx = Math.abs(t.x - s.x),
      dy = Math.abs(t.y - s.y);
    return {
      id: key(e),
      label: e.label,
      on: activeEdges.has(key(e)),
      d: `M${s.x.toFixed(1)} ${s.y.toFixed(1)} L${t.x.toFixed(1)} ${t.y.toFixed(1)}`,
      kind: dy < 1 ? 'horizontal' : dx < 1 ? 'vertical' : 'diagonal',
      mx: (s.x + t.x) / 2,
      my: (s.y + t.y) / 2,
    };
  });  return (
    <svg
      className={'wt-diagram wt-' + layout}
      style={{ '--diagram-width': `${Math.ceil(cols * g.cell * 13 / 11.5)}px` } as React.CSSProperties}
      viewBox={`0 0 ${cols * g.cell} ${rows * CELL_H}`}
      role="img"
      aria-label={step.title}
    >
      <defs>
        <marker id={uid + layout + 'a'} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10z" className="wt-head" />
        </marker>
        <marker id={uid + layout + 'h'} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10z" className="wt-head-on" />
        </marker>
      </defs>
      {lines.map((l) => (
        <g key={l.id} className={'wt-edge' + (l.on ? ' is-on' : '')}>
          <path d={l.d} markerEnd={`url(#${uid + layout + (l.on ? 'h' : 'a')})`} />
          {l.on && (
            <circle r="6" className="wt-pip">
              <animateMotion dur="1.4s" repeatCount="indefinite" path={l.d} />
            </circle>
          )}
        </g>
      ))}
      {nodes.map((n) => {
        const p = place(n, layout, g);
        const state = step.nodes.includes(n.id) ? 'on' : seen.has(n.id) ? 'seen' : 'off';
        // Narrow screens drop the subtitle and enlarge the label.
        const sub = layout === 'wide' ? n.sub : undefined;
        return (
          <g key={n.id} className={'wt-node is-' + state} transform={`translate(${p.x - g.box / 2} ${p.y - BOX_H / 2})`}>
            <rect width={g.box} height={BOX_H} rx="12" />
            <text x={g.box / 2} y={sub ? 25 : 35} textAnchor="middle" className="wt-label">
              {n.label}
            </text>
            {sub && (
              <text x={g.box / 2} y="43" textAnchor="middle" className="wt-sub">
                {sub}
              </text>
            )}
          </g>
        );
      })}
      {/* Labels go last so boxes never cover them. Horizontal edges are short, so their labels
          sit above the boxes (below them on narrow screens); vertical ones sit beside the line. */}
      {lines.map(
        (l) =>
          l.label && (
            <text
              key={l.id}
              x={l.kind === 'vertical' ? l.mx + 10 : l.mx}
              y={l.kind === 'vertical' ? l.my + 4 : l.kind === 'horizontal'
                  ? layout === 'wide'
                    ? l.my - BOX_H / 2 - 7
                    : l.my + BOX_H / 2 + 16
                  : l.my - 8
              }
              textAnchor={l.kind === 'vertical' ? 'start' : 'middle'}
              className={'wt-edge-label' + (l.on ? ' is-on' : '')}
            >
              {l.label}
            </text>
          ),
      )}
    </svg>
  );
}

export default function Walkthrough({
  title,
  nodes,
  edges,
  steps,
}: {
  title: string;
  nodes: WalkNode[];
  edges: WalkEdge[];
  steps: WalkStep[];
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const uid = useId().replace(/:/g, '');
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (!playing) return;
    if (index >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setIndex((i) => i + 1), 3200);
    return () => clearTimeout(timer);
  }, [playing, index, steps.length]);
  const step = steps[index];
  const seen = new Set(steps.slice(0, index).flatMap((s) => s.nodes));
  const go = (i: number) => {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(steps.length - 1, i)));
  };
  return (
    <section
      className="walkthrough explain"
      aria-label={title}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLInputElement || (e.target as HTMLElement).closest('.wt-stage')) return;
        if (e.key === 'ArrowRight') go(index + 1);
        if (e.key === 'ArrowLeft') go(index - 1);
      }}
    >
      <header className="wt-head-row">
        <p className="eyebrow">Walkthrough</p>
        <h3 className="wt-title">{title}</h3>
      </header>
      <div className="wt-stage" tabIndex={0} role="region" aria-label="Step diagram, scroll horizontally if needed">
        <Diagram layout="wide" nodes={nodes} edges={edges} step={step} seen={seen} uid={uid} />
        <Diagram layout="tall" nodes={nodes} edges={edges} step={step} seen={seen} uid={uid} />
      </div>
      <div className="wt-panel">
        <p className="wt-count" aria-live="polite">
          Step {index + 1} of {steps.length}
        </p>
        <h4 className="wt-step-title">{step.title}</h4>
        <p className="wt-text">{step.text}</p>
        <div className="wt-controls">
          <button className="button" disabled={!ready || index === 0} onClick={() => go(index - 1)}>
            Back
          </button>
          <button
            className="button primary"
            disabled={!ready || index === steps.length - 1}
            onClick={() => go(index + 1)}
          >
            Next
          </button>
          <button
            className="button wt-play"
            disabled={!ready}
            onClick={() => {
              if (playing) setPlaying(false);
              else {
                if (index === steps.length - 1) setIndex(0);
                setPlaying(true);
              }
            }}
          >
            {playing ? 'Pause' : index === steps.length - 1 ? 'Replay' : 'Play all'}
          </button>
        </div>
        <div className="wt-dots">
          {steps.map((s, i) => (
            <button
              key={i}
              disabled={!ready}
              aria-label={'Go to step ' + (i + 1) + ': ' + s.title}
              aria-current={i === index ? 'step' : undefined}
              data-state={i < index ? 'done' : i === index ? 'current' : 'todo'}
              onClick={() => go(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
