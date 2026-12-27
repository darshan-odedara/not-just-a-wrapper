import { MeasureLab, Plot, Ledger } from './_simulation';
import { briefs } from '../../lib/lab-info/tools-agents';

export default function BriefsLab() {
  return (
    <MeasureLab id="briefs" model={briefs}>
      {(n, t, full, brief) => (
        <>
          <Plot
            title="Coordinator traffic"
            unit=" tok"
            max={full}
            rows={[
              ['Broadcast + replies', 0, full],
              ['Briefs + replies', 0, brief],
              ['Replies alone', 0, n * 250],
            ]}
          />
          <Ledger
            title="Worker mailboxes"
            headings={['Worker', 'Brief in', 'Reply out']}
            rows={Array.from({ length: n }, (_, i) => [i + 1, t, 250])}
          />
        </>
      )}
    </MeasureLab>
  );
}
