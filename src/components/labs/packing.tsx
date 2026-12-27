import { MeasureLab, Plot, Ledger } from './_simulation';
import { packing } from '../../lib/lab-info/providers-context';

export default function PackingLab() {
  return (
    <MeasureLab id="packing" model={packing}>
      {(kept, success, lost, solved) => (
        <>
          <Plot
            title="Evidence funnel · expected tasks"
            max={100}
            rows={[
              ['Assigned', 0, 100],
              ['Passage found', 0, 85],
              ['Passage retained', 0, kept],
              ['Answer correct', 0, solved],
            ]}
          />
          <Ledger
            title="Where the other tasks went"
            headings={['Stage', 'Lost']}
            rows={[
              ['Search', 15],
              ['Packing', lost],
              ['Answering', +((kept * (100 - success)) / 100).toFixed(2)],
            ]}
          />
        </>
      )}
    </MeasureLab>
  );
}
