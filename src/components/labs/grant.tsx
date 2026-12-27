import { EventLab, Ledger } from './_simulation';
import { grant } from '../../lib/lab-info/tools-agents';

export default function GrantLab() {
  return (
    <EventLab id="grant" model={grant}>
      {(claim, grant, i) => (
        <Ledger
          title="Authority at each boundary"
          headings={['Source', 'Presented', 'Accepted for read']}
          rows={[
            ['Tool text', claim ? 'Admin claim' : 'Read request', 'No'],
            ['Incoming token', 'Connector only', 'No'],
            ['Document service', grant ? 'Scoped grant' : 'Absent', grant ? 'Yes' : 'No'],
          ]}
          active={i}
        />
      )}
    </EventLab>
  );
}
