import { MeasureLab, Plot } from './_simulation';
import { resident } from '../../lib/lab-info/safety-design';

export default function ResidentLab() {
  return (
    <MeasureLab id="resident" model={resident}>
      {(active, wait, total, busy) => (
        <>
          <Plot
            title="One job · seconds"
            max={active + wait}
            unit=" s"
            rows={[
              ['Worker active', 0, active],
              ['Waiting', active, active + wait],
            ]}
          />
          <Plot
            title="Mean jobs at two arrivals per second"
            max={total}
            rows={[
              ['In system', 0, total],
              ['Using workers', 0, busy],
              ['Persisted wait', 0, total - busy],
            ]}
          />
        </>
      )}
    </MeasureLab>
  );
}
