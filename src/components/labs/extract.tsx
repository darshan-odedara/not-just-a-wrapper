import { EventLab, Path, Ledger } from './_simulation';
import { extract } from '../../lib/lab-info/providers-context';

export default function ExtractLab() {
  return (
    <EventLab id="extract" model={extract}>
      {(strict, estimate, i) => (
        <>
          <Path
            title="Delivery record"
            nodes={[
              strict ? 'Delivery only' : 'First date',
              estimate ? 'Expected May 3' : 'Delivered May 3',
              strict && estimate ? 'Missing' : '2026-05-03',
            ]}
            active={i}
          />
          <Ledger
            title="Regression suite · selected input highlighted"
            headings={['Input', 'Expected result', 'Rule output']}
            rows={[
              ['Delivered', 'May 3', 'May 3 ✓'],
              ['Expected', 'Missing', strict ? 'Missing ✓' : 'May 3 ✕'],
            ]}
            active={Number(estimate)}
          />
        </>
      )}
    </EventLab>
  );
}
