import { MeasureLab, Plot } from './_simulation';
import { join } from '../../lib/lab-info/tools-agents';

export default function JoinLab() {
  return (
    <MeasureLab id="join" model={join}>
      {(price, deadline, serial, parallel) => (
        <Plot
          title="Quote schedules"
          max={2200}
          mark={['Deadline', deadline]}
          unit=" ms"
          rows={[
            ['Route', 0, 100],
            ['Inventory', 100, 500],
            ['Price', 100, 100 + price],
            ['Format', parallel - 150, parallel],
            ['Parallel finish', 0, parallel],
            ['Serial finish', 0, serial],
          ]}
        />
      )}
    </MeasureLab>
  );
}
