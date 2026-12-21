import { useState } from 'react';
import { LabFrame, Slider } from './ui';
import { LABEL, dense, documents, lexicalRank, queryTerms } from './_retrieval';

// The lexical list ranks every document against the fixed query "return days".
const sparse = lexicalRank(documents, queryTerms('return days'), true);

export default function FusionLab() {
  const [rrf, setRrf] = useState(60);
  const fused = documents
    .map((doc) => ({
      id: doc.id,
      score:
        1 / (rrf + 1 + sparse.findIndex((d) => d.id === doc.id)) +
        1 / (rrf + 1 + dense.indexOf(doc.id)),
    }))
    .sort((a, b) => b.score - a.score);
  return (
    <LabFrame id="fusion" title="Reciprocal rank fusion" label={LABEL}>
      <Slider label="Ranking constant" value={rrf} min={1} max={100} onChange={setRrf} />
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
    </LabFrame>
  );
}
