import { MeasureLab, Plot, Ledger } from './_simulation';
import { reviewers } from '../../lib/lab-info/safety-design';

export default function ReviewersLab() {
  return (
    <MeasureLab id="reviewers" model={reviewers}>
      {(n, m, capacity, growth) => (
        <>
          <Plot
            title="Reviews per hour"
            max={Math.max(120, capacity)}
            mark={['Arrivals', 120]}
            rows={[
              ['One reviewer', 0, +(60 / m).toFixed(2)],
              ['Team of ' + n, 0, capacity],
            ]}
          />
          <Ledger
            title="Pending actions from an empty queue"
            headings={['Elapsed', 'Expected backlog']}
            rows={[1, 2, 4].map((h) => [
              h + ' h',
              +(h * Math.max(0, 120 - (n * 60) / m)).toFixed(2),
            ])}
          />
          <p>
            {growth
              ? 'Backlog accumulates while capacity falls short.'
              : 'No sustained growth under constant arrivals.'}
          </p>
        </>
      )}
    </MeasureLab>
  );
}
