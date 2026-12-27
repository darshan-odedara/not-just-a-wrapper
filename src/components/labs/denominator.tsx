import { MeasureLab, Plot, Ledger } from './_simulation';
import { denominator } from '../../lib/lab-info/infrastructure-evaluation';

export default function DenominatorLab() {
  return (
    <MeasureLab id="denominator" model={denominator}>
      {(failed, solved, rate) => (
        <>
          <Plot
            title="Success rate"
            unit="%"
            max={100}
            mark={['Baseline', 70]}
            rows={[
              ['Attempted only', 0, rate],
              ['All assigned', 0, solved],
            ]}
          />
          <Ledger
            title="Same numerator, different denominators"
            headings={['Cohort', 'Solved', 'Total']}
            rows={[
              ['Attempted', solved, 100 - failed],
              ['Assigned', solved, 100],
            ]}
          />
        </>
      )}
    </MeasureLab>
  );
}
