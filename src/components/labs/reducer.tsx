import { EventLab, Ledger } from './_simulation';
import { reducer } from '../../lib/lab-info/tools-agents';

export default function ReducerLab() {
  return (
    <EventLab id="reducer" model={reducer}>
      {(reverse, union, i) => (
        <Ledger
          title="Stored evidence after each delivery"
          headings={['Event', 'Incoming', 'Stored IDs']}
          active={i}
          rows={(reverse ? ['2, 3', '1, 2', '1, 2'] : ['1, 2', '2, 3', '2, 3']).map((ids, j) => [
            j === 2 ? 'Replay' : j + 1,
            ids,
            union && j > 0 ? '1, 2, 3' : ids,
          ])}
        />
      )}
    </EventLab>
  );
}
