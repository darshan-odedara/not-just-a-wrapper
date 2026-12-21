// One object per module, drawn in a shared extruded style: light from the top left, a 5px side in the
// group's darkest step, the signal colour on the one detail that matters. Colours are tokens only.
const f = (n: number) => n.toFixed(1);
const fill = (c: string) => `fill:var(--color-${c})`;

// A flat shape with depth: the same path, offset and darker, under the face.
function ext(d: string, face: string, side = 'art-3', dx = 4, dy = 5) {
  return `<path d="${d}" transform="translate(${dx} ${dy})" style="${fill(side)};stroke:var(--color-${side});stroke-width:3;stroke-linejoin:round"/><path d="${d}" style="${fill(face)};stroke:var(--color-${face});stroke-width:3;stroke-linejoin:round"/>`;
}
// An upright cylinder seen from above: side, then the top ellipse.
function cyl(cx: number, cy: number, rx: number, ry: number, h: number, top: string, side: string) {
  return `<path d="M${f(cx - rx)} ${f(cy)}V${f(cy + h)}A${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(cy + h)}V${f(cy)}Z" style="${fill(side)}"/><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" style="${fill(top)}"/>`;
}
// An isometric slab: top, front-left and front-right faces.
function slab(cx: number, cy: number, w: number, d: number, h: number, c: [string, string, string]) {
  const P = (x: number, y: number, z = 0) => [cx + (x - y), cy + (x + y) / 2 - z];
  const poly = (p: number[][], c: string) => `<polygon points="${p.map((q) => q.map(f).join(',')).join(' ')}" style="${fill(c)};stroke:var(--color-${c});stroke-width:2;stroke-linejoin:round"/>`;
  return (
    poly([P(0, d, h), P(w, d, h), P(w, d), P(0, d)], c[1]) +
    poly([P(w, 0, h), P(w, d, h), P(w, d), P(w, 0)], c[2]) +
    poly([P(0, 0, h), P(w, 0, h), P(w, d, h), P(0, d, h)], c[0])
  );
}
const shadow = (cx = 80, cy = 106, rx = 46) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="7" style="fill:var(--color-shade)"/>`;
const dot = (cx: number, cy: number, r: number, c = 'art-s2') => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" style="${fill(c)}"/>`;
const line = (d: string, c: string, w = 4) => `<path d="${d}" style="fill:none;stroke:var(--color-${c});stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"/>`;

const ART: Record<string, string> = {
  // a stack of model layers; attention arcs run between the top layer's units
  M01:
    shadow(80, 106, 58) +
    slab(80, 60, 42, 42, 11, ['art-n1', 'art-n2', 'art-n3']) +
    slab(80, 40, 36, 36, 11, ['art-1', 'art-2', 'art-3']) +
    slab(80, 20, 30, 30, 11, ['art-1', 'art-2', 'art-3']) +
    [[-16, 0], [0, -8], [16, 0], [0, 8]].map(([x, y]) => dot(80 + x, 24 + y, 3.8, 'art-n1')).join('') +
    line('M64 21 Q72 2 80 14', 'art-s2', 3.5) +
    line('M80 14 Q88 2 96 21', 'art-s2', 3.5),
  // an inference chip: pins on every side, the die lit in the signal colour
  M02:
    shadow(80, 106, 44) +
    [0, 1, 2, 3].map((i) => line(`M${58 + i * 15} 20V12M${58 + i * 15} 96V104`, 'art-3', 4)).join('') +
    [0, 1, 2, 3].map((i) => line(`M34 ${38 + i * 13}H26M126 ${38 + i * 13}H134`, 'art-3', 4)).join('') +
    ext('M44 24H116Q122 24 122 30V88Q122 94 116 94H44Q38 94 38 88V30Q38 24 44 24Z', 'art-2') +
    `<rect x="58" y="40" width="44" height="38" rx="6" style="${fill('art-3')}"/><rect x="64" y="46" width="32" height="26" rx="4" style="${fill('art-s2')}"/>` +
    line('M70 59H90M80 50V68', 'art-s3', 3),
  // a context window: the prompt bubble, its lines, one line highlighted as the evidence that made the cut
  M03:
    shadow(82, 106, 48) +
    ext('M92 14H136Q144 14 144 22V48Q144 56 136 56H124L118 64L114 56H92Q84 56 84 48V22Q84 14 92 14Z', 'art-1', 'art-2') +
    ext('M26 30H104Q114 30 114 40V82Q114 92 104 92H56L42 104L44 92H26Q16 92 16 82V40Q16 30 26 30Z', 'art-2') +
    `<rect x="28" y="44" width="62" height="7" rx="3.5" style="${fill('art-n1')}"/><rect x="28" y="58" width="72" height="9" rx="4.5" style="${fill('art-s2')}"/><rect x="28" y="74" width="44" height="7" rx="3.5" style="${fill('art-n1')}"/>`,
  // embedding space: three axes, a cluster of vectors, one query point
  M04:
    shadow(80, 104, 50) +
    line('M60 86L60 20M60 86L130 86M60 86L28 106', 'art-3', 4) +
    `<path d="M56 24L60 14L64 24Z" style="${fill('art-3')}"/><path d="M126 82L136 86L126 90Z" style="${fill('art-3')}"/>` +
    line('M60 86L104 40', 'art-2', 4) +
    line('M60 86L118 58', 'art-2', 4) +
    [[104, 40, 8], [118, 58, 7], [92, 30, 6], [124, 44, 5]].map(([x, y, r]) => dot(x, y, r, 'art-2') + dot(x - r * 0.35, y - r * 0.35, r * 0.35, 'art-1')).join('') +
    line('M86 64L86 86', 'art-s3', 2) +
    dot(86, 64, 8, 'art-s2') +
    dot(83, 61, 2.8, 'art-s1'),
  // retrieval: an open book with a bookmark ribbon at the cited page
  M05:
    shadow(80, 104, 56) +
    ext('M80 30Q58 18 24 22V88Q58 84 80 96Z', 'art-n1', 'art-n3') +
    ext('M80 30Q102 18 136 22V88Q102 84 80 96Z', 'art-n1', 'art-n3') +
    line('M80 30V96', 'art-3', 4) +
    [40, 52, 64].map((y) => line(`M36 ${y}Q56 ${y - 4} 70 ${y + 2}`, 'art-1', 3.5)).join('') +
    [40, 52].map((y) => line(`M124 ${y}Q104 ${y - 4} 90 ${y + 2}`, 'art-1', 3.5)).join('') +
    line('M94 66Q108 61 120 64', 'art-2', 5) +
    `<path d="M106 18V48L112 42L118 48V16Z" style="${fill('art-s2')};stroke:var(--color-art-s3);stroke-width:2;stroke-linejoin:round"/>`,
  // a tool call: plug meets socket, the spark where the contract connects
  M06:
    shadow(80, 106, 54) +
    line('M14 82Q30 82 36 66', 'art-3', 6) +
    ext('M36 46H70Q76 46 76 52V80Q76 86 70 86H36Q30 86 30 80V52Q30 46 36 46Z', 'art-2') +
    `<rect x="76" y="54" width="14" height="6" rx="3" style="${fill('art-n3')}"/><rect x="76" y="72" width="14" height="6" rx="3" style="${fill('art-n3')}"/>` +
    ext('M104 40H134Q140 40 140 46V88Q140 94 134 94H104Q98 94 98 88V46Q98 40 104 40Z', 'art-1', 'art-2') +
    `<rect x="106" y="54" width="8" height="6" rx="2" style="${fill('art-3')}"/><rect x="106" y="72" width="8" height="6" rx="2" style="${fill('art-3')}"/>` +
    `<path d="M92 22L88 34H95L90 46" style="fill:none;stroke:var(--color-art-s2);stroke-width:4;stroke-linecap:round;stroke-linejoin:round"/>`,
  // the agent loop: observe, act, repeat, around one decision point
  M07:
    shadow(80, 106, 44) +
    `<path d="M80 22A38 38 0 1 1 46 42" transform="translate(4 5)" style="fill:none;stroke:var(--color-art-3);stroke-width:16;stroke-linecap:round"/>` +
    `<path d="M80 22A38 38 0 1 1 46 42" style="fill:none;stroke:var(--color-art-2);stroke-width:16;stroke-linecap:round"/>` +
    `<path d="M32 30L58 30L46 52Z" style="${fill('art-2')};stroke:var(--color-art-2);stroke-width:4;stroke-linejoin:round"/>` +
    dot(80, 60, 13, 'art-s2') +
    dot(76, 56, 4, 'art-s1'),
  // orchestration: a branching graph of workers joined by pipes
  M08:
    shadow(80, 106, 56) +
    line('M44 44L80 70L116 44M80 70L80 86', 'art-3', 7) +
    cyl(44, 38, 18, 8, 10, 'art-1', 'art-3') +
    cyl(116, 38, 18, 8, 10, 'art-1', 'art-3') +
    cyl(80, 66, 18, 8, 10, 'art-s1', 'art-s3') +
    cyl(80, 88, 22, 9, 8, 'art-2', 'art-3'),
  // memory: index cards fanned out, one pinned as the fact that persists
  M09:
    shadow(82, 106, 48) +
    `<g transform="rotate(-12 80 64)">${ext('M40 34H104Q110 34 110 40V88Q110 94 104 94H40Q34 94 34 88V40Q34 34 40 34Z', 'art-1', 'art-2')}</g>` +
    `<g transform="rotate(6 80 64)">${ext('M48 28H114Q120 28 120 34V84Q120 90 114 90H48Q42 90 42 84V34Q42 28 48 28Z', 'art-n1', 'art-n3')}</g>` +
    `<g transform="rotate(6 80 64)"><rect x="54" y="44" width="40" height="6" rx="3" style="${fill('art-2')}"/><rect x="54" y="58" width="54" height="6" rx="3" style="${fill('art-n2')}"/><rect x="54" y="72" width="30" height="6" rx="3" style="${fill('art-n2')}"/></g>` +
    dot(108, 32, 8, 'art-s2') +
    line('M108 40L104 54', 'art-s3', 3),
  // the harness: two gears, the runtime turning the model
  M10: (() => {
    const gear = (cx: number, cy: number, r: number, teeth: number) => {
      let d = '';
      for (let i = 0; i < teeth * 2; i++) {
        const a = (Math.PI * i) / teeth;
        const rr = i % 2 ? r : r + 7;
        const a2 = a + Math.PI / teeth;
        d += `${i ? 'L' : 'M'}${f(cx + rr * Math.cos(a))} ${f(cy + rr * Math.sin(a))}L${f(cx + rr * Math.cos(a2))} ${f(cy + rr * Math.sin(a2))}`;
      }
      return d + 'Z';
    };
    return (
      shadow(80, 106, 52) +
      ext(gear(62, 58, 28, 9), 'art-2') +
      dot(62, 58, 11, 'art-3') +
      dot(62, 58, 5, 'art-n1') +
      ext(gear(110, 38, 15, 7), 'art-s2', 'art-s3') +
      dot(110, 38, 6, 'art-s3')
    );
  })(),
  // infrastructure: a three-tier datastore with a ring of live traffic
  M11:
    shadow(80, 108, 44) +
    cyl(80, 82, 34, 12, 14, 'art-1', 'art-3') +
    cyl(80, 60, 34, 12, 14, 'art-1', 'art-3') +
    cyl(80, 38, 34, 12, 14, 'art-1', 'art-2') +
    dot(56, 64, 3.5, 'art-s2') +
    dot(66, 66, 3.5, 'art-s2') +
    dot(56, 86, 3.5, 'art-n1') +
    `<ellipse cx="80" cy="38" rx="20" ry="6" style="fill:none;stroke:var(--color-art-s2);stroke-width:3"/>`,
  // evaluation: a clipboard of graded cases, two passing, one flagged
  M12:
    shadow(80, 108, 42) +
    ext('M44 22H116Q122 22 122 28V96Q122 102 116 102H44Q38 102 38 96V28Q38 22 44 22Z', 'art-n1', 'art-n3') +
    `<rect x="62" y="14" width="36" height="16" rx="6" style="${fill('art-2')}"/>` +
    [44, 62, 80].map((y, i) => (i < 2 ? line(`M52 ${y + 2}L57 ${y + 7}L66 ${y - 3}`, 'art-s3', 4) : line(`M53 ${y - 2}L64 ${y + 9}M64 ${y - 2}L53 ${y + 9}`, 'art-2', 4)) + `<rect x="74" y="${y}" width="${i === 1 ? 30 : 38}" height="6" rx="3" style="${fill('art-n2')}"/>`).join(''),
  // observability: a gauge reading latency, the needle in the signal colour
  M13:
    shadow(80, 104, 52) +
    ext('M22 88A58 58 0 0 1 138 88Z', 'art-n1', 'art-n3') +
    `<path d="M34 88A46 46 0 0 1 61 46" style="fill:none;stroke:var(--color-art-1);stroke-width:10"/>` +
    `<path d="M61 46A46 46 0 0 1 104 47" style="fill:none;stroke:var(--color-art-2);stroke-width:10"/>` +
    `<path d="M104 47A46 46 0 0 1 126 88" style="fill:none;stroke:var(--color-art-3);stroke-width:10"/>` +
    line('M80 88L108 58', 'art-s3', 6) +
    dot(80, 88, 8, 'art-s2'),
  // security: a shield with a keyhole
  M14:
    shadow(80, 108, 40) +
    ext('M80 14L124 30V56Q124 86 80 102Q36 86 36 56V30Z', 'art-2') +
    `<path d="M80 26L112 38V57Q112 80 80 92Z" style="${fill('art-1')};opacity:.55"/>` +
    dot(80, 54, 10, 'art-s2') +
    `<path d="M75 58H85L88 78H72Z" style="${fill('art-s2')}"/>` +
    dot(80, 54, 4, 'art-s3'),
  // the capstone: ship it
  M15:
    shadow(80, 110, 36) +
    `<path d="M68 82Q80 112 92 82Z" style="${fill('art-s2')}"/><path d="M73 82Q80 100 87 82Z" style="${fill('art-s1')}"/>` +
    ext('M60 70L46 88L62 84Z', 'art-3', 'art-3', 2, 2) +
    ext('M100 70L114 88L98 84Z', 'art-3', 'art-3', 2, 2) +
    ext('M80 10Q104 30 100 78H60Q56 30 80 10Z', 'art-2') +
    dot(80, 44, 11, 'art-n1') +
    dot(80, 44, 6.5, 'art-s2') +
    line('M64 66H96', 'art-1', 4),
};

export function moduleArt(id: string) {
  return `<svg viewBox="0 0 160 120" aria-hidden="true" focusable="false">${ART[id.toUpperCase()] ?? ART.M01}</svg>`;
}

// A small pedestal for the lesson path: done in the group hue, the current lesson in the signal colour.
export function pedestal(kind: 'done' | 'now' | 'todo') {
  const c: [string, string, string] =
    kind === 'now' ? ['art-s1', 'art-s2', 'art-s3'] : ['art-1', 'art-2', 'art-3'];
  // lessons still to do keep the module's colour, faded, so the path reads on light and dark
  const body = slab(38, 12, 26, 26, 9, c);
  return `<svg viewBox="0 0 76 50" aria-hidden="true" focusable="false">${shadow(38, 42, 30)}${kind === 'todo' ? `<g opacity=".38">${body}</g>` : body}</svg>`;
}
