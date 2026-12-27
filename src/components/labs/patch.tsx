import { EventLab, Ledger } from './_simulation';
import { patch } from '../../lib/lab-info/memory-harness';

export default function PatchLab() {
  return (
    <EventLab id="patch" model={patch}>
      {(changed, passed, i) => (
        <Ledger
          title="Parser repair · final line fixture"
          headings={['Gate', 'Expected', 'Observed']}
          active={i}
          rows={[
            ['Reproduce', 'Missing line', 'Fails at v7'],
            ['Apply', 'Base v7', changed ? 'v8 · stop' : 'v7 · apply'],
            ['Retest', 'All pass', changed ? 'Skipped' : passed ? 'Pass' : 'Failure'],
          ]}
        />
      )}
    </EventLab>
  );
}
