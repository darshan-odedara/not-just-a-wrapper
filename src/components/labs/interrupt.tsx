import { EventLab, Path, Ledger } from './_simulation';
import { interrupt } from '../../lib/lab-info/providers-context';

export default function InterruptLab() {
  return (
    <EventLab id="interrupt" model={interrupt}>
      {(found, safe, i) => (
        <>
          <Path
            title="Transport attempts"
            nodes={['R1 interrupted', 'Lookup O9', found ? 'Recover' : safe ? 'R2 · O9' : 'Pause']}
            active={i}
          />
          <Ledger
            title="One logical ticket"
            headings={['Evidence', 'Observation']}
            rows={[
              ['Lookup', found ? 'Existing ticket' : 'No result'],
              ['Key protection', safe ? 'Active' : 'Unconfirmed'],
              ['New dispatch', safe && !found ? 'Same payload and O9' : 'None'],
            ]}
          />
        </>
      )}
    </EventLab>
  );
}
