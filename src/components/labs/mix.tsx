import { MeasureLab, Plot, Ledger } from './_simulation';
import { mix } from '../../lib/lab-info/infrastructure-evaluation';

export default function MixLab() {
  return (
    <MeasureLab id="mix" model={mix}>
      {(hard, success, observed, adjusted) => (
        <>
          <Ledger
            title="Expected successes per 100 requests"
            headings={['Week', 'Easy', 'Hard']}
            rows={[
              ['Last', 76, 12],
              ['Current', +((100 - hard) * 0.95).toFixed(2), (hard * success) / 100],
              ['Reweighted', 76, success / 5],
            ]}
          />
          <Plot
            title="Total success"
            max={100}
            mark={['Alert below', 85]}
            unit="%"
            rows={[
              ['Last week', 0, 88],
              ['Current mix', 0, observed],
              ['Last week’s mix', 0, adjusted],
            ]}
          />
        </>
      )}
    </MeasureLab>
  );
}
