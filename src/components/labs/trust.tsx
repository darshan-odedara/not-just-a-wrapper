import { EventLab, Ledger } from './_simulation';
import { trust } from '../../lib/lab-info/safety-design';

export default function TrustLab() {
  return (
    <EventLab id="trust" model={trust}>
      {(other, grant, i) => (
        <Ledger
          title="Boundaries in execution order"
          headings={['Check', 'Evidence', 'Decision']}
          rows={[
            ['Caller', 'Tenant A', 'Bind A'],
            ['Record', other ? 'Tenant B' : 'Tenant A', other ? 'Reject' : 'Read'],
            [
              'Write',
              grant ? 'Granted' : 'No grant',
              other ? 'Skipped' : grant ? 'Check target' : 'Deny',
            ],
          ]}
          active={i}
        />
      )}
    </EventLab>
  );
}
