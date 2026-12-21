export type SearchEntry = {
  id: string;
  displayId: string;
  title: string;
  domain: string;
  module: string;
  url: string;
  terms: string;
  body: string;
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Every term must start a word somewhere ("rag" finds RAG, not "storage"). Title hits rank
// first, then lesson ids, module names and glossary terms, then the body text.
export function rankResults(index: SearchEntry[], query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const phrase = terms.join(' ');
  const scored: { item: SearchEntry; score: number; at: number }[] = [];
  for (const [at, item] of index.entries()) {
    const title = item.title.toLowerCase();
    const fields = [
      [title, 10],
      [item.id.toLowerCase(), 12],
      [item.displayId.toLowerCase(), 12],
      [(item.domain + ' ' + item.module).toLowerCase(), 6],
      [item.terms.toLowerCase(), 4],
      [item.body.toLowerCase(), 1],
    ] as const;
    let score = 0;
    let all = true;
    for (const term of terms) {
      const re = new RegExp('(^|[^\\p{L}\\p{N}])' + escape(term), 'u');
      const best = Math.max(0, ...fields.map(([text, weight]) => (re.test(text) ? weight : 0)));
      if (!best) {
        all = false;
        break;
      }
      score += best;
    }
    if (!all) continue;
    if (title.startsWith(phrase)) score += 8;
    else if (title.includes(phrase)) score += 4;
    scored.push({ item, score, at });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.at - b.at)
    .map((s) => s.item);
}
