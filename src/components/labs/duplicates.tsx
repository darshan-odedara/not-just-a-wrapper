import { MeasureLab, Ledger } from './_simulation';
import { duplicates } from '../../lib/lab-info/infrastructure-evaluation';

export default function DuplicatesLab() {
  return (
    <MeasureLab id="duplicates" model={duplicates}>
      {(n, d) => (
        <Ledger
          title="Ticket history · sampled after cleanup"
          headings={['Attempt', 'Service action', 'Final state']}
          rows={Array.from({ length: n }, (_, i) => [
            i + 1,
            !i ? 'Create T1' : d ? 'Reuse T1' : 'Create T' + (i + 1),
            !i ? 'Kept' : d ? 'No new row' : 'Deleted',
          ])}
        />
      )}
    </MeasureLab>
  );
}
