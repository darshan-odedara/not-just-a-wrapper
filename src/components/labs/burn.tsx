import { MeasureLab, Plot, Ledger } from './_simulation';
import { burn } from '../../lib/lab-info/infrastructure-evaluation';

export default function BurnLab() {
  return (
    <MeasureLab id="burn" model={burn}>
      {(n, f, consumed) => (
        <>
          <Plot
            title="Share of the million-request window"
            max={100}
            unit="%"
            rows={[
              ['Traffic seen', 0, n / 10000],
              ['Budget used', 0, consumed],
              ['Budget left', 0, 100 - consumed],
            ]}
          />
          <Ledger
            title="Window check"
            headings={['Failures', 'Count']}
            rows={[
              ['At target', n / 1000],
              ['Observed', f],
              ['Remaining budget', 1000 - f],
            ]}
          />
        </>
      )}
    </MeasureLab>
  );
}
