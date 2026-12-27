import { EventLab, Path, Ledger } from './_simulation';
import { redelivery } from '../../lib/lab-info/infrastructure-evaluation';

export default function RedeliveryLab() {
  return (
    <EventLab id="redelivery" model={redelivery}>
      {(stored, lookup, i) => (
        <>
          <Path
            title="Job J · worker B"
            nodes={[
              'Redelivery',
              stored ? 'Saved result' : lookup ? 'Lookup' : 'Intent only',
              stored || lookup ? 'Acknowledge' : 'Quarantine',
            ]}
            active={i}
          />
          <Ledger
            title="Evidence available to B"
            headings={['Location', 'Ticket status']}
            rows={[
              ['Local store', stored ? 'Confirmed' : 'Unresolved'],
              ['Remote service', lookup ? 'Found by key' : 'Lookup unavailable'],
              ['New writes', '0'],
            ]}
          />
        </>
      )}
    </EventLab>
  );
}
