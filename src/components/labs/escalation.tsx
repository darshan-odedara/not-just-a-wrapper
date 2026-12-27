import { MeasureLab, Plot, Ledger } from './_simulation';
import { escalation } from '../../lib/lab-info/tools-agents';

export default function EscalationLab() {
  return (
    <MeasureLab id="escalation" model={escalation}>
      {(sent, p, total) => (
        <>
          <Plot
            title="Resolution paths · 100 tickets"
            max={100}
            rows={[
              ['Rules', 0, 84],
              ['With agent', 0, total],
              ['Still unresolved', 0, +(100 - total).toFixed(2)],
            ]}
          />
          <Ledger
            title="The 16 exceptions"
            headings={['Decision', 'Tickets']}
            rows={[
              ['No escalation', 16 - sent],
              ['Agent succeeds', (sent * p) / 100],
              ['Agent fails', (sent * (100 - p)) / 100],
            ]}
          />
        </>
      )}
    </MeasureLab>
  );
}
