import { MeasureLab, Plot } from './_simulation';
import { eventLoop } from '../../lib/lab-info/infrastructure-evaluation';

export default function EventLoopLab() {
  return (
    <MeasureLab id="eventLoop" model={eventLoop}>
      {(n, wait, blocking, finish) => (
        <>
          <Plot
            title="Cooperative reads · serial setup, overlapping waits"
            max={finish}
            unit=" ms"
            rows={Array.from({ length: n }, (_, j): [string, number, number] => [
              'Wait ' + (j + 1),
              10 * (j + 1),
              10 * (j + 1) + wait,
            ])}
          />
          <Plot
            title="Last completion"
            max={blocking}
            unit=" ms"
            rows={[
              ['Blocking', 0, blocking],
              ['Cooperative', 0, finish],
            ]}
          />
        </>
      )}
    </MeasureLab>
  );
}
