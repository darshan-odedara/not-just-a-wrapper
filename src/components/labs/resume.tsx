import { EventLab, Plot, Path } from './_simulation';
import { resume } from '../../lib/lab-info/memory-harness';

export default function ResumeLab() {
  return (
    <EventLab id="resume" model={resume}>
      {(more, changed, i) => (
        <>
          <Plot
            title="Rows at restart"
            max={1000}
            mark={['Checkpoint', 400]}
            rows={[
              ['Destination', 0, more ? 450 : 400],
              ['Remaining (offsets)', more ? 450 : 400, 1000],
            ]}
          />
          <Path
            title="Resume decision"
            nodes={[
              'Read ledger',
              changed ? 'New source' : more ? 'Verify 50' : 'No gap',
              changed ? 'Reconcile' : more ? 'Row 451' : 'Row 401',
            ]}
            active={i}
          />
        </>
      )}
    </EventLab>
  );
}
