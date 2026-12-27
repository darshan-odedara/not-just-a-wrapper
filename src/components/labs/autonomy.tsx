import { MeasureLab, Plot } from './_simulation';
import { autonomy } from '../../lib/lab-info/safety-design';

export default function AutonomyLab() {
  return (
    <MeasureLab id="autonomy" model={autonomy}>
      {(n, c, agent, hybrid) => (
        <>
          <Plot
            title="Resolved out of 1,000"
            max={1000}
            rows={[
              ['Rules', 0, 760],
              ['Agent only', 0, 850],
              ['Hybrid', 0, 760 + n],
            ]}
          />
          <Plot
            title="Total spend"
            max={Math.max(agent, hybrid)}
            unit=" USD"
            rows={[
              ['Agent only', 0, agent],
              ['Rules + 240 calls', 0, hybrid],
            ]}
          />
          <p>Each agent call costs {c} cents. The rules cost $10 for the batch.</p>
        </>
      )}
    </MeasureLab>
  );
}
