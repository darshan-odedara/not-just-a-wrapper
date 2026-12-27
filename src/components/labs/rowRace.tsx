import { EventLab, Path, Ledger } from './_simulation';
import { rowRace } from '../../lib/lab-info/tools-agents';

export default function RowRaceLab() {
  return (
    <EventLab id="rowRace" model={rowRace}>
      {(shift, stable, i) => (
        <>
          <Ledger
            title="Issue list · selected row highlighted"
            headings={['Row', 'Before', 'After refresh']}
            rows={(shift ? [25, 26, 27] : [26, 27]).map((id, j) => [j + 1, [26, 27][j] ?? '—', id])}
            active={shift && stable ? 2 : 1}
          />
          <Path
            title="Archive preview"
            nodes={[
              'Target 27',
              shift && !stable ? 'Found 26' : 'Found 27',
              shift && !stable ? 'Abort' : 'Confirm',
            ]}
            active={i}
          />
        </>
      )}
    </EventLab>
  );
}
