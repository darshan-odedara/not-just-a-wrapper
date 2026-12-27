import { MeasureLab, Ledger } from './_simulation';
import { outcome } from '../../lib/lab-info/infrastructure-evaluation';

export default function OutcomeLab() {
  return (
    <MeasureLab id="outcome" model={outcome}>
      {(n, m) => (
        <Ledger
          title="Ticket database · assistant says success"
          headings={['Order', 'Required', 'Found']}
          rows={[
            [17, 1, n],
            ['Other', 0, m],
          ]}
          active={m ? 1 : 0}
        />
      )}
    </MeasureLab>
  );
}
