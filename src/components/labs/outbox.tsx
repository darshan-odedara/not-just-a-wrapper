import { EventLab, Path, Ledger } from './_simulation';
import { outbox } from '../../lib/lab-info/memory-harness';

export default function OutboxLab() {
  return (
    <EventLab id="outbox" model={outbox}>
      {(crash, dedup, i) => (
        <>
          <Path
            title="Approval relay"
            nodes={[
              'Commit E7',
              'Publish E7',
              crash ? 'Replay E7' : 'Delivered',
              crash && !dedup ? '2 updates' : '1 update',
            ]}
            active={i}
          />
          <Ledger
            title="Consumer history"
            headings={['Delivery', 'Event', 'Effect']}
            rows={[
              [1, 'E7', 'Apply'],
              ...(crash ? [[2, 'E7', dedup ? 'Skip duplicate' : 'Apply again']] : []),
            ]}
          />
        </>
      )}
    </EventLab>
  );
}
