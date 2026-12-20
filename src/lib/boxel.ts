// Boxel: the unfolded box, folded up and given a face. Pip, the signal dot, floats beside it.
// Returns an SVG string; every colour is a token so each module group re-tints it.
export type Mood = 'idle' | 'think' | 'happy' | 'oops' | 'sleep';

const f = (n: number) => n.toFixed(1);
const pts = (a: number[][]) => a.map((p) => p.map(f).join(',')).join(' ');
let uid = 0;

function face(mood: Mood) {
  const ink = 'var(--color-pupil)';
  const line = `stroke:${ink};stroke-linecap:round;stroke-linejoin:round;fill:none`;
  const look = mood === 'think' ? [4, -5] : [1, 1];
  let eyes: string;
  if (mood === 'happy') eyes = `<path d="M18 50 Q31 33 44 50 M56 50 Q69 33 82 50" style="${line};stroke-width:6"/>`;
  else if (mood === 'sleep') eyes = `<path d="M19 46 Q31 57 43 46 M57 46 Q69 57 81 46" style="${line};stroke-width:5.5"/>`;
  else if (mood === 'oops')
    eyes = `<path d="M19 31 L41 37 M81 31 L59 37" style="${line};stroke-width:4.5"/><ellipse cx="31" cy="50" rx="10" ry="8" style="fill:var(--color-eye)"/><ellipse cx="69" cy="50" rx="10" ry="8" style="fill:var(--color-eye)"/><circle cx="31" cy="52" r="5" style="fill:${ink}"/><circle cx="69" cy="52" r="5" style="fill:${ink}"/>`;
  else
    eyes = `<g class="blink"><ellipse cx="31" cy="46" rx="13" ry="16" style="fill:var(--color-eye)"/><ellipse cx="69" cy="46" rx="13" ry="16" style="fill:var(--color-eye)"/><circle cx="${31 + look[0]}" cy="${47 + look[1]}" r="7" style="fill:${ink}"/><circle cx="${69 + look[0]}" cy="${47 + look[1]}" r="7" style="fill:${ink}"/><circle cx="${34 + look[0]}" cy="${43 + look[1]}" r="2.6" style="fill:var(--color-eye)"/><circle cx="${72 + look[0]}" cy="${43 + look[1]}" r="2.6" style="fill:var(--color-eye)"/></g>`;
  const mouth =
    mood === 'happy'
      ? `<path d="M37 64 Q50 86 63 64 Z" style="fill:${ink};stroke:${ink};stroke-width:2;stroke-linejoin:round"/>`
      : mood === 'oops'
        ? `<path d="M37 74 Q43 68 50 74 T63 74" style="${line};stroke-width:4.5"/>`
        : mood === 'sleep'
          ? `<ellipse cx="50" cy="72" rx="4" ry="3" style="fill:${ink}"/>`
          : `<path d="M41 67 Q50 77 59 67" style="${line};stroke-width:5"/>`;
  const cheeks = `<ellipse cx="14" cy="64" rx="7" ry="4.5" style="fill:var(--color-signal);opacity:.55"/><ellipse cx="86" cy="64" rx="7" ry="4.5" style="fill:var(--color-signal);opacity:.55"/>`;
  return eyes + mouth + cheeks;
}

export function boxel(size = 96, mood: Mood = 'idle', label = 'Boxel, the study companion', key?: string) {
  const u = 40,
    H = 40,
    id = key ? 'bx-' + key : 'bx' + uid++;
  const open = mood !== 'sleep';
  const lean = mood === 'happy' ? [0.34, -0.86] : [0.16, -0.92];
  const back = [0, -u / 2],
    right = [u, 0],
    left = [-u, 0];
  const soft = (c: string) => `fill:var(${c});stroke:var(${c});stroke-width:5;stroke-linejoin:round`;
  const shade = `<polygon points="__P__" fill="url(#${id})"/>`;
  const L = [[-u, 0], [0, u / 2], [0, u / 2 + H], [-u, H]];
  const R = [[0, u / 2], [u, 0], [u, H], [0, u / 2 + H]];
  const top = [[0, -u / 2], [u, 0], [0, u / 2], [-u, 0]];
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--color-eye);stop-opacity:.22"/><stop offset="1" style="stop-color:var(--color-pupil);stop-opacity:.12"/></linearGradient></defs>`;
  s += `<ellipse cx="0" cy="${f(H + u / 2 + 6)}" rx="${f(u * 1.08)}" ry="${f(u * 0.2)}" style="fill:var(--color-shade)"/>`;
  let body = '';
  if (open) {
    const lid = [back, right, [right[0] + lean[0] * u, right[1] + lean[1] * u], [back[0] + lean[0] * u, back[1] + lean[1] * u]];
    const flap = [left, back, [back[0] - 0.12 * u, back[1] - 0.62 * u], [left[0] - 0.12 * u, left[1] - 0.62 * u]];
    body += `<polygon points="${pts(lid)}" style="${soft('--color-art-1')}"/>${shade.replace('__P__', pts(lid))}`;
    body += `<polygon points="${pts(flap)}" style="${soft('--color-art-2')}"/>`;
    body += `<polygon points="${pts(top)}" style="${soft('--color-art-3')}"/>`;
    body += `<polygon points="${pts([[0, -u / 2 + 6], [u - 11, 0], [0, u / 2 - 6], [-u + 11, 0]])}" style="fill:var(--color-accent-deep);opacity:.6"/>`;
  } else {
    body += `<polygon points="${pts(top)}" style="${soft('--color-art-1')}"/>${shade.replace('__P__', pts(top))}`;
  }
  body += `<polygon points="${pts(L)}" style="${soft('--color-art-2')}"/>${shade.replace('__P__', pts(L))}`;
  body += `<polygon points="${pts(R)}" style="${soft('--color-art-3')}"/>${shade.replace('__P__', pts(R))}`;
  body += `<g transform="matrix(${f(u / 100)},${f(u / 200)},0,${f(H / 100)},${f(-u)},0)"><ellipse cx="16" cy="12" rx="9" ry="4.5" style="fill:var(--color-eye);opacity:.35"/>${face(mood)}</g>`;
  s += `<g class="breathe">${body}</g>`;
  if (mood === 'sleep') {
    s += `<text x="${f(u * 0.7)}" y="${f(-u * 0.55)}" style="font:700 13px var(--font-mono);fill:var(--color-muted)">z</text><text x="${f(u * 0.98)}" y="${f(-u * 0.95)}" style="font:700 16px var(--font-mono);fill:var(--color-muted)">z</text>`;
  } else {
    const px = mood === 'think' ? u * 1.05 : u * 0.6;
    const py = mood === 'oops' ? -u * 1.05 : -u * 1.42;
    const cls = mood === 'happy' ? 'pip-hop' : mood === 'oops' ? '' : 'pip';
    s += `<g class="${cls}"${mood === 'oops' ? ' opacity=".55"' : ''}><circle cx="${f(px)}" cy="${f(py)}" r="7.5" style="fill:var(--color-signal);stroke:var(--color-signal-deep);stroke-width:1.5"/><circle cx="${f(px - 2.4)}" cy="${f(py - 2.4)}" r="2.4" style="fill:var(--color-eye);opacity:.85"/></g>`;
  }
  const vb = [-u * 1.45, -u * 1.85, u * 2.9, u * 3.75].map(f).join(' ');
  return `<svg viewBox="${vb}" width="${size}" height="${f((size * 3.75) / 2.9)}" role="img" aria-label="${label}">${s}</svg>`;
}

// The flat mark: the box unfolded into its net, the inside face in the group's hue.
export function mark(size = 28, title = 'Not Just A Wrapper') {
  return `<svg width="${size}" height="${f((size * 46) / 61)}" viewBox="0 0 61 46" ${title ? `role="img" aria-label="${title}"` : 'aria-hidden="true"'} style="fill:none;stroke:currentColor;stroke-width:3.2;stroke-linejoin:round"><rect x="16" y="1.6" width="14" height="14" rx="2"/><rect x="1.6" y="16" width="14" height="14" rx="2"/><rect x="16" y="16" width="14" height="14" rx="2" style="fill:var(--color-accent);stroke:var(--color-accent)"/><rect x="30.4" y="16" width="14" height="14" rx="2"/><rect x="44.8" y="16" width="14" height="14" rx="2"/><rect x="16" y="30.4" width="14" height="14" rx="2"/></svg>`;
}
