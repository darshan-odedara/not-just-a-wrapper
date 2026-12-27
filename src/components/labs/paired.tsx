import { MeasureLab, Ledger } from './_simulation';
import { paired } from '../../lib/lab-info/infrastructure-evaluation';

export default function PairedLab() {
  return (
    <MeasureLab id="paired" model={paired}>
      {(wins, losses, d, r) => (
        <>
          <Ledger
            title="100 paired tasks"
            headings={['Result', 'Pairs', 'Score']}
            rows={[
              ['Improved', wins, '+1'],
              ['Regressed', losses, '−1'],
              ['Tied', 100 - wins - losses, '0'],
            ]}
          />
          <figure>
            <figcaption>Approximate 95% interval · percentage points</figcaption>
            <div className="plot-track" aria-hidden="true">
              <span style={{ marginLeft: (70 + d - r) / 1.4 + '%', width: (2 * r) / 1.4 + '%' }} />
              <i style={{ left: '50%' }} />
            </div>
            <div className="flex justify-between mono">
              <span>−70</span>
              <span>0</span>
              <span>+70</span>
            </div>
            <p>
              {wins + losses < 10
                ? 'Sparse pairs. Treat this range as unreliable.'
                : 'From ' + (d - r).toFixed(2) + ' to ' + (d + r).toFixed(2) + ' points.'}
            </p>
          </figure>
        </>
      )}
    </MeasureLab>
  );
}
