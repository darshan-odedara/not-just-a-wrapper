import { EventLab, Path, Ledger } from './_simulation';
import { compatibility } from '../../lib/lab-info/tools-agents';

export default function CompatibilityLab() {
  return (
    <EventLab id="compatibility" model={compatibility}>
      {(v2, region, i) => (
        <>
          <Ledger
            title="Version pair · selected contract highlighted"
            headings={['Client', 'Server v1', 'Server v2']}
            rows={[
              ['v1', 'Match', 'Missing region'],
              ['v2', 'Extra region', 'Match'],
            ]}
            active={Number(v2)}
            column={Number(region)}
          />
          <Path
            title="Selected contract"
            nodes={[
              v2 ? 'query + region' : 'query',
              region ? 'v2 reader' : 'v1 reader',
              region && !v2 ? 'Reject' : v2 && !region ? 'Check behavior' : 'Match',
            ]}
            active={i}
          />
        </>
      )}
    </EventLab>
  );
}
