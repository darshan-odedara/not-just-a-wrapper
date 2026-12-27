import { EventLab, Ledger } from './_simulation';
import { deletion } from '../../lib/lab-info/memory-harness';

export default function DeletionLab() {
  return (
    <EventLab id="deletion" model={deletion}>
      {(deleted, check, i) => (
        <Ledger
          title="Index publication race"
          headings={['Time', 'Source', 'Index worker']}
          active={i}
          rows={[
            ['Read', 'v4', 'Prepare v4'],
            ['Change', deleted ? 'v5 deleted' : 'v4', check ? 'Check version' : 'No check'],
            [
              'Publish',
              deleted ? 'Deny reads' : 'v4',
              deleted ? (check ? 'Reject v4' : 'Stale v4') : 'Current v4',
            ],
          ]}
        />
      )}
    </EventLab>
  );
}
