import { MeasureLab, Plot } from './_simulation';
import { admission } from '../../lib/lab-info/tools-agents';

export default function AdmissionLab() {
  return (
    <MeasureLab id="admission" model={admission}>
      {(deadline, slots, need) => (
        <Plot
          title="Planned dispatch"
          unit=" ms"
          max={1500}
          mark={['Deadline', deadline]}
          rows={[
            ['Read A', 0, 450],
            ['Read B', slots === 2 ? 0 : 450, need - 200],
            ['Serialize', need - 200, need],
          ]}
        />
      )}
    </MeasureLab>
  );
}
