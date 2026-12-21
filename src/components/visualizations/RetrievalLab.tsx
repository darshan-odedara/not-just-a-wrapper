import { useState } from 'react';
const documents = [
  {
    id: 'A',
    text: 'standard products return within 30 days',
    terms: ['standard', 'return', 'days'],
    relevant: true,
  },
  {
    id: 'B',
    text: 'final sale products cannot be returned',
    terms: ['final', 'sale', 'products', 'return'],
    relevant: true,
  },
  {
    id: 'C',
    text: 'shipping takes five business days',
    terms: ['shipping', 'days'],
    relevant: false,
  },
  { id: 'D', text: 'request return with order number', terms: ['return', 'order'], relevant: true },
  {
    id: 'E',
    text: 'international warranty service terms',
    terms: ['warranty', 'service'],
    relevant: false,
  },
];
const dense = ['B', 'A', 'E', 'D', 'C'];
export default function RetrievalLab({ kind }: { kind: string }) {
  const [size, setSize] = useState(6),
    [overlap, setOverlap] = useState(2),
    [query, setQuery] = useState('return days'),
    [k, setK] = useState(3),
    [rrf, setRrf] = useState(60),
    [breadth, setBreadth] = useState(3),
    [angle, setAngle] = useState(50),
    [rotate, setRotate] = useState(25),
    [version, setVersion] = useState(1),
    [allowed, setAllowed] = useState(true),
    [expanded, setExpanded] = useState(false),
    [claim, setClaim] = useState('standard'),
    [depth, setDepth] = useState(2);
  const words =
    'Standard products may be returned within thirty days. Final sale products cannot be returned. Include order number with requests.'.split(
      ' ',
    );
  const chunks: string[][] = [];
  for (let i = 0; i < words.length; i += Math.max(1, size - overlap)) {
    chunks.push(words.slice(i, i + size));
    if (i + size >= words.length) break;
  }
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const [k1, setK1] = useState(1.2);
  const [lengthWeight, setLengthWeight] = useState(0.75);
  const [frequency, setFrequency] = useState(2);
  const corpus = [
    ['e_42', 'failure'],
    ['network', 'failure'],
    ['e_11'],
    [...Array<string>(frequency).fill('e_42'), 'network', 'failure', 'after', 'retry'],
  ];
  const meanLength = corpus.reduce((sum, doc) => sum + doc.length, 0) / corpus.length;
  const df = corpus.filter((doc) => doc.includes('e_42')).length;
  const idf = Math.log(1 + (corpus.length - df + 0.5) / (df + 0.5));
  const ranked = corpus
    .map((doc, i) => {
      const f = doc.filter((term) => term === 'e_42').length;
      const multiplier =
        (f * (k1 + 1)) / (f + k1 * (1 - lengthWeight + (lengthWeight * doc.length) / meanLength));
      return { id: i + 1, f, length: doc.length, multiplier, score: idf * multiplier };
    })
    .sort((a, b) => b.score - a.score);
  const searchTerms = expanded ? [...terms, 'final', 'sale', 'order'] : terms;
  const eligible = documents.filter((doc) => kind !== 'rag' || allowed || doc.id !== 'B');
  const sparse = eligible
    .map((doc) => ({
      ...doc,
      score: searchTerms.reduce((n, t) => n + (doc.terms.includes(t) ? 1 : 0), 0),
    }))
    .filter((doc) => doc.score > 0 || kind === 'fusion')
    .sort((a, b) => b.score - a.score);
  const fused = documents
    .map((doc) => ({
      id: doc.id,
      score:
        1 / (rrf + 1 + sparse.findIndex((d) => d.id === doc.id)) +
        1 / (rrf + 1 + dense.indexOf(doc.id)),
    }))
    .sort((a, b) => b.score - a.score);
  const top = sparse.slice(0, k),
    hits = top.filter((d) => d.relevant).length;
  const relevant = eligible.filter((doc) => doc.relevant).length;
  const first = top.findIndex((doc) => doc.relevant);
  const discount = (index: number) => 1 / Math.log2(index + 2);
  const gain = top.reduce((sum, doc, i) => sum + (doc.relevant ? discount(i) : 0), 0);
  const ideal = Array.from({ length: Math.min(relevant, k) }, (_, i) => discount(i)).reduce(
    (a, b) => a + b,
    0,
  );
  const radial = (angle * Math.PI) / 180,
    view = (rotate * Math.PI) / 180;
  const projected = (x: number, y: number, z: number) => [
    150 + 80 * (x * Math.cos(view) + z * Math.sin(view)),
    110 - 80 * y + 20 * (-x * Math.sin(view) + z * Math.cos(view)),
  ];
  const origin = projected(0, 0, 0),
    a = projected(1, 0, 0),
    b = projected(Math.cos(radial), 0, Math.sin(radial));
  return (
    <section className="figure">
      <div className="eyebrow">Interactive lab with a synthetic fixture</div>
      {kind === 'vector' ? (
        <>
          <h2 className="section-title mt-2">3D unit vectors</h2>
          <label className="block mt-3">
            Angle: {angle}°
            <input
              type="range"
              min={0}
              max={180}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
            />
          </label>
          <label className="block mt-3">
            View yaw: {rotate}°
            <input
              type="range"
              min={0}
              max={360}
              value={rotate}
              onChange={(e) => setRotate(Number(e.target.value))}
            />
          </label>
          <svg
            viewBox="0 0 300 220"
            className="w-full max-h-64"
            role="img"
            aria-label={'Projected 3D unit vectors separated by ' + angle + ' degrees'}
          >
            {[
              [1, 0, 0],
              [0, 1, 0],
              [0, 0, 1],
            ].map(([x, y, z], i) => {
              const point = projected(x, y, z);
              return (
                <g key={i}>
                  <line
                    x1={origin[0]}
                    y1={origin[1]}
                    x2={point[0]}
                    y2={point[1]}
                    stroke="var(--color-rule)"
                    strokeWidth="2"
                  />
                  <text x={point[0] + 5} y={point[1]} fill="var(--color-muted)">
                    {['x', 'y', 'z'][i]}
                  </text>
                </g>
              );
            })}
            <line
              x1={origin[0]}
              y1={origin[1]}
              x2={a[0]}
              y2={a[1]}
              stroke="var(--color-accent-text)"
              strokeWidth="4"
            />
            <line
              x1={origin[0]}
              y1={origin[1]}
              x2={b[0]}
              y2={b[1]}
              stroke="var(--color-signal-deep)"
              strokeWidth="4"
            />
            <circle cx={a[0]} cy={a[1]} r="4" fill="var(--color-accent-text)" />
            <circle cx={b[0]} cy={b[1]} r="4" fill="var(--color-signal-deep)" />
          </svg>
          <p className="mono">
            cosine {Math.cos(radial).toFixed(3)} · distance{' '}
            {Math.sqrt(2 - 2 * Math.cos(radial)).toFixed(3)}
          </p>
          <p className="muted">
            Projection changes with view yaw; the actual 3D angle and similarity do not.
          </p>
        </>
      ) : kind === 'rank' ? (
        <>
          <h2 className="section-title mt-2">BM25 for an exact identifier</h2>
          <p>
            Query E_42 matches documents 1 and 4. Add occurrences to document 4 to change both its
            length and the corpus mean.
          </p>
          <label className="block">
            Occurrences in document 4 · {frequency}
            <input
              type="range"
              min={1}
              max={20}
              value={frequency}
              onChange={(e) => setFrequency(Number(e.target.value))}
            />
          </label>
          <label className="block">
            Saturation k1 · {k1}
            <input
              type="range"
              min={0.1}
              max={3}
              step={0.1}
              value={k1}
              onChange={(e) => setK1(Number(e.target.value))}
            />
          </label>
          <label className="block">
            Length weight b · {lengthWeight}
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={lengthWeight}
              onChange={(e) => setLengthWeight(Number(e.target.value))}
            />
          </label>
          <p className="mono">
            IDF {idf.toFixed(3)} · mean length {meanLength.toFixed(2)} terms
          </p>
          <ol>
            {ranked.map((doc) => (
              <li className="lesson-row" key={doc.id}>
                Doc {doc.id} · {doc.f} hits / {doc.length} terms{' '}
                <span className="mono">
                  {idf.toFixed(3)} × {doc.multiplier.toFixed(3)} ≈ {doc.score.toFixed(3)}
                </span>
              </li>
            ))}
          </ol>
        </>
      ) : kind === 'chunk' ? (
        <>
          <h2 className="section-title mt-2">Chunk size and overlap</h2>
          <label className="block mt-3">
            Chunk size (toy word units): {size}
            <input
              type="range"
              min={3}
              max={14}
              value={size}
              onChange={(e) => {
                const next = Number(e.target.value);
                setSize(next);
                setOverlap(Math.min(overlap, next - 1));
              }}
            />
          </label>
          <label className="block mt-3">
            Overlap: {overlap}
            <input
              type="range"
              min={0}
              max={size - 1}
              value={overlap}
              onChange={(e) => setOverlap(Number(e.target.value))}
            />
          </label>
          {chunks.map((piece, i) => (
            <div className="border-l-4 border-[var(--color-accent-text)] p-2 mt-2 bg-[var(--color-accent-tint)]" key={i}>
              <span className="mono text-xs">
                #{i + 1} · offset {i * (size - overlap)}
              </span>
              <p>{piece.join(' ')}</p>
            </div>
          ))}
          <p className="mono mt-4">
            {chunks.length} chunks · {chunks.reduce((n, c) => n + c.length, 0) - words.length}{' '}
            duplicated units
          </p>
        </>
      ) : kind === 'ingest' ? (
        <>
          <h2 className="section-title mt-2">Document version and visibility</h2>
          <label className="block mt-3">
            Active document version
            <select
              className="field mt-1"
              value={version}
              onChange={(e) => setVersion(Number(e.target.value))}
            >
              <option value={1}>v1 — 30 days</option>
              <option value={2}>v2 — 21 days</option>
              <option value={0}>Deleted</option>
            </select>
          </label>
          <label className="flex gap-2 mt-3">
            <input
              type="checkbox"
              checked={allowed}
              onChange={(e) => setAllowed(e.target.checked)}
            />
            Caller has access
          </label>
          <div className="card mt-3">
            <p className="mono">source: returns-policy / page 4 / span P9</p>
            <p role="status">
              {version && allowed
                ? 'Indexed active v' + version + ': ' + (version === 1 ? '30' : '21') + ' days'
                : 'No eligible record'}
            </p>
          </div>
        </>
      ) : kind === 'ann' ? (
        <>
          <h2 className="section-title mt-2">Candidate search breadth</h2>
          <p className="muted">
            Toy visit order C → A → F → D → B → E. Exact top three are A, B, D. This illustrates
            candidate coverage, not a full HNSW implementation.
          </p>
          <label className="block mt-3">
            Visited candidates: {breadth}
            <input
              type="range"
              min={1}
              max={6}
              value={breadth}
              onChange={(e) => setBreadth(Number(e.target.value))}
            />
          </label>
          <div className="flex flex-wrap gap-2 mt-3">
            {['C', 'A', 'F', 'D', 'B', 'E'].map((id, i) => (
              <span className={'pill ' + (i < breadth ? 'bg-[var(--color-accent-tint)]' : '')} key={id}>
                {id} {i < breadth ? '✓' : ''}
              </span>
            ))}
          </div>
          <p className="mono mt-3">
            Exact neighbors discovered:{' '}
            {
              ['C', 'A', 'F', 'D', 'B', 'E']
                .slice(0, breadth)
                .filter((id) => ['A', 'B', 'D'].includes(id)).length
            }{' '}
            / 3
          </p>
        </>
      ) : kind === 'fusion' ? (
        <>
          <h2 className="section-title mt-2">Reciprocal rank fusion</h2>
          <label className="block mt-3">
            Ranking constant: {rrf}
            <input
              type="range"
              min={1}
              max={100}
              value={rrf}
              onChange={(e) => setRrf(Number(e.target.value))}
            />
          </label>
          <div className="grid grid-cols-3 gap-2 mt-4">
            <div>
              <strong>Lexical ranking</strong>
              {sparse.map((d) => (
                <p className="mono" key={d.id}>
                  {d.id}
                </p>
              ))}
            </div>
            <div>
              <strong>Dense fixture</strong>
              {dense.map((d) => (
                <p className="mono" key={d}>
                  {d}
                </p>
              ))}
            </div>
            <div>
              <strong>RRF result</strong>
              {fused.map((d) => (
                <p className="mono" key={d.id}>
                  {d.id}: {d.score.toFixed(4)}
                </p>
              ))}
            </div>
          </div>
        </>
      ) : kind === 'graph' ? (
        <>
          <h2 className="section-title mt-2">Relationship traversal</h2>
          <label className="block mt-3">
            Traversal depth: {depth}
            <input
              type="range"
              min={0}
              max={3}
              value={depth}
              onChange={(e) => setDepth(Number(e.target.value))}
            />
          </label>
          <div className="flex gap-2 flex-wrap mt-4">
            {['Service A', 'Endpoint E', 'Table T', 'Customer data'].map((item, i) => (
              <span
                className={'pill ' + (i <= depth ? 'bg-[var(--color-accent-tint)]' : 'opacity-50')}
                key={item}
              >
                {i > 0 ? '→ ' : ''}
                {item}
              </span>
            ))}
          </div>
          <p role="status" className="mt-3 mono">
            {depth === 3
              ? 'Reached customer data via three evidence-backed edges'
              : 'Traversal stops at ' + ['service', 'endpoint', 'table'][depth]}
          </p>
        </>
      ) : kind === 'ground' ? (
        <>
          <h2 className="section-title mt-2">Evidence-to-claim verification</h2>
          <div className="card mt-3">
            <p>Source A: Standard products may be returned within 30 days.</p>
            <p>Source B: Final sale products cannot be returned.</p>
          </div>
          <label className="block mt-3">
            Generated claim
            <select className="field mt-1" value={claim} onChange={(e) => setClaim(e.target.value)}>
              <option value="standard">Standard products qualify within 30 days.</option>
              <option value="all">All products qualify within 30 days.</option>
              <option value="unknown">Standard returns include free shipping.</option>
            </select>
          </label>
          <p role="status" className="mt-3 font-bold">
            {claim === 'standard'
              ? 'Supported by source A'
              : claim === 'all'
                ? 'Contradicted by source B'
                : 'Not supported by supplied evidence'}
          </p>
        </>
      ) : (
        <>
          <h2 className="section-title mt-2">
            {kind === 'metrics'
              ? 'Retrieval metric calculator'
              : kind === 'query'
                ? 'Query expansion'
                : kind === 'rag'
                  ? 'Retrieve authorized source records'
                  : 'Lexical ranking fixture'}
          </h2>
          <p className="muted">
            Rank by matches against curated keywords. The task stays fixed as you rewrite the search
            query. Find the return window, exceptions and process. A, B and D are relevant when
            accessible. Empty result slots count as misses.
          </p>
          <label className="block mt-3">
            Query
            <input
              className="field mt-1"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label className="flex gap-2 mt-3">
            <input
              type="checkbox"
              checked={expanded}
              onChange={(e) => setExpanded(e.target.checked)}
            />
            Expand with final, sale, order
          </label>
          <label className="block mt-3">
            Top k: {k}
            <input
              type="range"
              min={1}
              max={5}
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
            />
          </label>
          {kind === 'rag' && (
            <label>
              <input
                type="checkbox"
                checked={allowed}
                onChange={(e) => setAllowed(e.target.checked)}
              />{' '}
              Allow access to document B before ranking
            </label>
          )}
          {!top.length && <p role="status">No matching records</p>}
          {top.map((doc, i) => (
            <div className="lesson-row" key={doc.id}>
              <span>
                {i + 1}. {doc.id} · {doc.text}
              </span>
              <span className="mono">{doc.score}</span>
            </div>
          ))}
          <p className="mono mt-3">
            Precision@{k}: {(hits / k).toFixed(2)} · Recall@{k}: {(hits / relevant).toFixed(2)}
            <br />
            Reciprocal rank@{k}: {first < 0 ? '0.00' : (1 / (first + 1)).toFixed(2)} · nDCG@{k}:{' '}
            {(gain / ideal).toFixed(2)}
          </p>
        </>
      )}
    </section>
  );
}
