import { EventLab, Path, Ledger } from './_simulation';
import { lineage } from '../../lib/lab-info/memory-harness';

export default function LineageLab() {
  return (
    <EventLab id="lineage" model={lineage}>
      {(edit, parent, i) => (
        <>
          <Ledger
            title="Fork at message 2"
            headings={['Branch', 'Messages', 'Included']}
            rows={[
              ['Shared', '1 → 2', 'Yes'],
              ['Monday', '3 → 4', !edit ? 'Yes' : parent ? 'No' : 'Leak'],
              ['Tuesday', '5', edit ? 'Yes' : 'No'],
            ]}
            active={edit ? 2 : 1}
          />
          <Path
            title="Reconstructed context"
            nodes={[
              '1 → 2',
              edit && parent ? '5' : '3 → 4',
              edit ? (parent ? 'Fetch fare' : 'Stale fare at 5') : 'Use quote',
            ]}
            active={i}
          />
        </>
      )}
    </EventLab>
  );
}
