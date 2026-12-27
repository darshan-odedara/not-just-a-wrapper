import { MeasureLab, Plot, Ledger } from './_simulation';
import { reads } from '../../lib/lab-info/memory-harness';

export default function ReadsLab() {
  return (
    <MeasureLab id="reads" model={reads}>
      {(bytes, misses, full, actual) => (
        <>
          <Plot
            title="Transfer across four edits"
            unit=" B"
            max={320000}
            rows={[
              ['Full files', 0, full],
              ['Initial reads', 0, 4 * bytes],
              ['With recovery', 0, actual],
            ]}
          />
          <Ledger
            title="One possible miss order"
            headings={['Edit', 'Initial bytes', 'Reread bytes']}
            rows={[1, 2, 3, 4].map((j) => [j, bytes, j <= misses ? 60000 : 0])}
          />
        </>
      )}
    </MeasureLab>
  );
}
