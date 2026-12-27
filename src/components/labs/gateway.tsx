import { MeasureLab, Plot, Ledger } from './_simulation';
import { gateway } from '../../lib/lab-info/infrastructure-evaluation';

export default function GatewayLab() {
  return (
    <MeasureLab id="gateway" model={gateway}>
      {(n, t, a, b) => (
        <>
          <Plot
            title="Calls per minute"
            max={120}
            mark={['Primary capacity', Math.min(60, Math.floor(90000 / t))]}
            rows={[
              ['Demand', 0, n],
              ['Primary', 0, a],
              ['Fallback', 0, b],
              ['Deferred', 0, n - a - b],
            ]}
          />
          <Ledger
            title="Primary quota use"
            headings={['Meter', 'Used', 'Limit']}
            rows={[
              ['Requests', a, 60],
              ['Tokens', t * a, 90000],
            ]}
          />
        </>
      )}
    </MeasureLab>
  );
}
