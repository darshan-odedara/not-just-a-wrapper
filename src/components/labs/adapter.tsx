import { EventLab, Path, Ledger } from './_simulation';
import { adapter } from '../../lib/lab-info/providers-context';

export default function AdapterLab() {
  return (
    <EventLab id="adapter" model={adapter}>
      {(down, strict, i) => (
        <>
          <Path
            title="Strict output required"
            nodes={[
              'Request',
              down ? 'A offline' : 'A ready',
              !down ? 'Send to A' : strict ? 'Send to B' : 'Stop',
            ]}
            active={i}
          />
          <Ledger
            title="Which provider can honor the contract?"
            headings={['Route', 'Online', 'Strict output']}
            rows={[
              ['A', down ? 'No' : 'Yes', 'Yes'],
              ['B', 'Yes', strict ? 'Yes' : 'No'],
            ]}
            active={down ? 1 : 0}
          />
        </>
      )}
    </EventLab>
  );
}
