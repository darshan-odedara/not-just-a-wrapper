import { EventLab, Ledger } from './_simulation';
import { readiness } from '../../lib/lab-info/safety-design';

export default function ReadinessLab() {
  return (
    <EventLab id="readiness" model={readiness}>
      {(crash, recover, i) => (
        <Ledger
          title="Operation O9 · durable evidence"
          headings={['Moment', 'Local', 'Remote']}
          active={i}
          rows={[
            ['Approval', 'Intent O9', 'None'],
            ['Dispatch', crash ? 'Crash' : 'Saving', 'Ticket T7'],
            ['Recovery', !crash ? 'Saved T7' : recover ? 'Found T7' : 'Unknown', 'Ticket T7'],
            ['Release', crash && !recover ? 'Hold' : 'Verified T7', 'One ticket'],
          ]}
        />
      )}
    </EventLab>
  );
}
