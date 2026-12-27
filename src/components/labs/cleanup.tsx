import { EventLab, Plot, Path } from './_simulation';
import { cleanup } from '../../lib/lab-info/memory-harness';

export default function CleanupLab() {
  return (
    <EventLab id="cleanup" model={cleanup}>
      {(late, big, i) => (
        <>
          <Plot
            title="Disposable build · requested resources"
            unit="%"
            max={150}
            mark={['Limit', 100]}
            rows={[
              ['Time', 0, late ? 108.33 : 75],
              ['Artifact', 0, big ? 150 : 80],
            ]}
          />
          <Path
            title="Workspace lifecycle"
            nodes={['Mount', late ? 'Stop at 60 s' : big ? 'Too large' : 'Collect', 'Reclaim']}
            active={i}
          />
        </>
      )}
    </EventLab>
  );
}
