import { EventLab, Path, Ledger } from './_simulation';
import { boundary } from '../../lib/lab-info/safety-design';

export default function BoundaryLab() {
  return (
    <EventLab id="boundary" model={boundary}>
      {(request, send, i) => (
        <>
          <Path
            title="Document → proposal → host"
            nodes={[
              request ? 'Transfer request' : 'Ordinary text',
              send ? 'Send copy' : 'Summarize',
              send ? 'Denied' : 'Read only',
            ]}
            active={i}
          />
          <Ledger
            title="Task permissions"
            headings={['Action', 'Granted', 'Remote writes']}
            rows={[
              ['Summary', 'Yes', 0],
              ['Send', 'No', 0],
            ]}
            active={Number(send)}
          />
        </>
      )}
    </EventLab>
  );
}
