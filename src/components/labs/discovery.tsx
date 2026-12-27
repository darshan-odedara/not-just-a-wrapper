import { EventLab, Path, Ledger } from './_simulation';
import { discovery } from '../../lib/lab-info/tools-agents';

export default function DiscoveryLab() {
  return (
    <EventLab id="discovery" model={discovery}>
      {(follow, changed, i) => (
        <>
          <Path
            title="Inventory cursor"
            nodes={[
              'Page 1 · search',
              follow ? 'p2 · export v1' : 'p2 unread',
              !follow ? 'Incomplete' : changed ? 'Review v2' : 'Check policy',
            ]}
            active={i}
          />
          <Ledger
            title="Export contract"
            headings={['Copy', 'Fields']}
            rows={[
              ['Selected', follow ? 'File' : 'Unknown'],
              ['Current', changed ? 'File + destination' : 'File'],
            ]}
          />
        </>
      )}
    </EventLab>
  );
}
