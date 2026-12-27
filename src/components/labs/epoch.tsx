import { MeasureLab, Plot } from './_simulation';
import { epoch } from '../../lib/lab-info/memory-harness';

export default function EpochLab() {
  return (
    <MeasureLab id="epoch" model={epoch}>
      {(lease, pause, expiry, resume) => (
        <Plot
          title="Ownership since job start"
          unit=" s"
          max={92}
          mark={['A resumes', resume]}
          rows={[
            ['Epoch 7 valid', 10, expiry],
            ['A paused', 12, 12 + pause],
            ['Gap before claim', expiry, expiry + 1],
            ['Epoch 8 starts if unrenewed', 11 + lease, Math.min(11 + 2 * lease, 92)],
          ]}
        />
      )}
    </MeasureLab>
  );
}
