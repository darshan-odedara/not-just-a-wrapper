import { MeasureLab, Plot, Ledger } from './_simulation';
import { backlog } from '../../lib/lab-info/infrastructure-evaluation';

export default function BacklogLab() {
  return (
    <MeasureLab id="backlog" model={backlog}>
      {(delay, n, peak, spare) => {
        const later = (t: number) => Math.max(0, peak - t * spare);
        return (
          <>
            <Plot
              title="Queued jobs after startup"
              max={Math.max(peak, later(120))}
              rows={[
                ['At ' + delay + ' s', 0, peak],
                ['30 s later', 0, later(30)],
                ['60 s later', 0, later(60)],
                ['120 s later', 0, later(120)],
              ]}
            />
            <Ledger
              title="Flow per second"
              headings={['Period', 'Arrive', 'Capacity']}
              rows={[
                ['Startup', 6, 4],
                ['Healthy', 6, n * 2],
              ]}
            />
          </>
        );
      }}
    </MeasureLab>
  );
}
