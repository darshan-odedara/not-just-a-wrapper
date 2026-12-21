import { useState } from 'react';
import { LabFrame, Slider, Toggle } from './ui';

// Shared fixture and keyword-ranking lab used by the retrieval set (query, rag, metrics, fusion).

export const LABEL = 'Interactive lab with a synthetic fixture';

export type RetrievalDoc = { id: string; text: string; terms: string[]; relevant: boolean };

export const documents: RetrievalDoc[] = [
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

/** Fixed dense-retriever ranking for the fusion lab. */
export const dense = ['B', 'A', 'E', 'D', 'C'];

export function queryTerms(query: string) {
  return query.toLowerCase().trim().split(/\s+/).filter(Boolean);
}

/** Count keyword matches per document and sort by score (stable). */
export function lexicalRank(docs: RetrievalDoc[], searchTerms: string[], keepZero = false) {
  return docs
    .map((doc) => ({
      ...doc,
      score: searchTerms.reduce((n, t) => n + (doc.terms.includes(t) ? 1 : 0), 0),
    }))
    .filter((doc) => doc.score > 0 || keepZero)
    .sort((a, b) => b.score - a.score);
}

/** Query, top-k and metrics. `authorization` adds the access switch for document B. */
export function KeywordRanking({
  id,
  title,
  authorization = false,
}: {
  id: string;
  title: string;
  authorization?: boolean;
}) {
  const [query, setQuery] = useState('return days');
  const [expanded, setExpanded] = useState(false);
  const [k, setK] = useState(3);
  const [allowed, setAllowed] = useState(true);
  const terms = queryTerms(query);
  const searchTerms = expanded ? [...terms, 'final', 'sale', 'order'] : terms;
  const eligible = documents.filter((doc) => !authorization || allowed || doc.id !== 'B');
  const top = lexicalRank(eligible, searchTerms).slice(0, k);
  const hits = top.filter((d) => d.relevant).length;
  const relevant = eligible.filter((doc) => doc.relevant).length;
  const first = top.findIndex((doc) => doc.relevant);
  const discount = (index: number) => 1 / Math.log2(index + 2);
  const gain = top.reduce((sum, doc, i) => sum + (doc.relevant ? discount(i) : 0), 0);
  const ideal = Array.from({ length: Math.min(relevant, k) }, (_, i) => discount(i)).reduce(
    (a, b) => a + b,
    0,
  );
  return (
    <LabFrame
      id={id}
      title={title}
      label={LABEL}
      intro="Rank by matches against curated keywords. The task stays fixed as you rewrite the search query. Find the return window, exceptions and process. A, B and D are relevant when accessible. Empty result slots count as misses."
    >
      <label className="block">
        Query
        <input className="field mt-1" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <Toggle label="Expand with final, sale, order" checked={expanded} onChange={setExpanded} />
      <Slider label="Top k" value={k} min={1} max={5} onChange={setK} />
      {authorization && (
        <Toggle
          label="Allow access to document B before ranking"
          checked={allowed}
          onChange={setAllowed}
        />
      )}
      {!top.length && <p role="status">No matching records</p>}
      {top.map((doc, i) => (
        <div className="lesson-row" key={doc.id}>
          <span>
            {i + 1}. {doc.id}: {doc.text}
          </span>
          <span className="mono">{doc.score}</span>
        </div>
      ))}
      <p className="mono mt-3">
        Precision@{k}: {(hits / k).toFixed(2)}, Recall@{k}: {(hits / relevant).toFixed(2)}
        <br />
        Reciprocal rank@{k}: {first < 0 ? '0.00' : (1 / (first + 1)).toFixed(2)}, nDCG@{k}:{' '}
        {(gain / ideal).toFixed(2)}
      </p>
    </LabFrame>
  );
}
