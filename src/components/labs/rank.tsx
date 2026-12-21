import { useState } from 'react';
import { LabFrame, Slider, Stats } from './ui';
import { LABEL } from './_retrieval';

export default function RankLab() {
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
  return (
    <LabFrame
      id="rank"
      title="BM25 for an exact identifier"
      label={LABEL}
      intro="Query E_42 matches documents 1 and 4. Add occurrences to document 4 to change both its length and the corpus mean."
    >
      <Slider
        label="Occurrences in document 4"
        value={frequency}
        min={1}
        max={20}
        onChange={setFrequency}
      />
      <Slider label="Saturation k1" value={k1} min={0.1} max={3} step={0.1} onChange={setK1} />
      <Slider
        label="Length weight b"
        value={lengthWeight}
        min={0}
        max={1}
        step={0.05}
        onChange={setLengthWeight}
      />
      <Stats
        items={[
          ['IDF', idf.toFixed(3)],
          ['Mean length', meanLength.toFixed(2) + ' terms'],
        ]}
      />
      <ol>
        {ranked.map((doc) => (
          <li className="lesson-row" key={doc.id}>
            Doc {doc.id}: {doc.f} hits in {doc.length} terms{' '}
            <span className="mono">
              {idf.toFixed(3)} × {doc.multiplier.toFixed(3)} ≈ {doc.score.toFixed(3)}
            </span>
          </li>
        ))}
      </ol>
    </LabFrame>
  );
}
