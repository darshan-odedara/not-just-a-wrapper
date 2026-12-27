import { MeasureLab, Plot, Ledger } from './_simulation';
import { prune } from '../../lib/lab-info/tools-agents';

export default function PruneLab() {
  return (
    <MeasureLab id="prune" model={prune}>
      {(keep, budget, need, scored) => (
        <>
          <Ledger
            title="Plan tree · children scored left to right"
            headings={['Parent', 'Child 1', 'Child 2', 'Child 3']}
            rows={['A', 'B', 'C'].map((name, j) => [
              name,
              ...[0, 1, 2].map((k) => (j >= keep ? 'Cut' : j * 3 + k < scored ? 'Seen' : '?')),
            ])}
          />
          <Plot
            title="Search cost"
            max={12}
            mark={['Budget', budget]}
            rows={[
              ['Root options', 0, 3],
              ['Full expansion', 0, need],
              ['Actual cost', 0, 3 + scored],
            ]}
          />
        </>
      )}
    </MeasureLab>
  );
}
