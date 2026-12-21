import { useState } from 'react';
import { LabFrame, Slider, Stats } from './ui';
import { LABEL } from './_retrieval';

const words =
  'Standard products may be returned within thirty days. Final sale products cannot be returned. Include order number with requests.'.split(
    ' ',
  );

export default function ChunkLab() {
  const [size, setSize] = useState(6);
  const [overlap, setOverlap] = useState(2);
  const chunks: string[][] = [];
  for (let i = 0; i < words.length; i += Math.max(1, size - overlap)) {
    chunks.push(words.slice(i, i + size));
    if (i + size >= words.length) break;
  }
  return (
    <LabFrame id="chunk" title="Chunk size and overlap" label={LABEL}>
      <Slider
        label="Chunk size (toy word units)"
        value={size}
        min={3}
        max={14}
        onChange={(next) => {
          setSize(next);
          setOverlap(Math.min(overlap, next - 1));
        }}
      />
      <Slider label="Overlap" value={overlap} min={0} max={size - 1} onChange={setOverlap} />
      {chunks.map((piece, i) => (
        <div
          className="border-l-4 border-[var(--color-accent-text)] p-2 mt-2 bg-[var(--color-accent-tint)]"
          key={i}
        >
          <span className="mono text-xs">
            Chunk {i + 1} at offset {i * (size - overlap)}
          </span>
          <p>{piece.join(' ')}</p>
        </div>
      ))}
      <Stats
        items={[
          ['Chunks', chunks.length],
          ['Duplicated units', chunks.reduce((n, c) => n + c.length, 0) - words.length],
        ]}
      />
    </LabFrame>
  );
}
