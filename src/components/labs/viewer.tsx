import { EventLab, Ledger } from './_simulation';
import { viewer } from '../../lib/lab-info/memory-harness';

export default function ViewerLab() {
  return (
    <EventLab id="viewer" model={viewer}>
      {(seen, gone, i) => (
        <Ledger
          title="Event 51 and artifact A9"
          headings={['Layer', 'Stored state', 'Action']}
          active={i}
          rows={[
            ['Cursor', seen ? '51' : '50', seen ? 'Caught up' : 'Read 51'],
            ['Display', 'Event 51', seen ? 'Keep' : 'Insert once'],
            ['Object', gone ? 'Expired' : 'A9', gone ? 'Show expiry' : 'Check access'],
          ]}
        />
      )}
    </EventLab>
  );
}
