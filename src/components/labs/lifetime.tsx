import { EventLab, Ledger } from './_simulation';
import { lifetime } from '../../lib/lab-info/memory-harness';

export default function LifetimeLab() {
  return (
    <EventLab id="lifetime" model={lifetime}>
      {(reuse, consent, i) => (
        <Ledger
          title="Currency preference · EUR"
          headings={['Boundary', 'Record', 'Future access']}
          active={i}
          rows={[
            ['Scope', reuse ? 'Future invoices' : 'This invoice', reuse ? 'Eligible' : 'Blocked'],
            ['Consent', consent ? 'Active' : 'Revoked', consent ? 'Eligible' : 'Blocked'],
            [
              'Next invoice',
              reuse && consent ? 'EUR' : 'Unknown',
              reuse && consent ? 'Retrieve' : 'Ask',
            ],
          ]}
        />
      )}
    </EventLab>
  );
}
