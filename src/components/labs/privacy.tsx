import { EventLab, Ledger } from './_simulation';
import { privacy } from '../../lib/lab-info/safety-design';

export default function PrivacyLab() {
  return (
    <EventLab id="privacy" model={privacy}>
      {(model, log, i) => (
        <Ledger
          title="Where each field travels"
          headings={['Destination', 'Region', 'Private marker']}
          rows={[
            ['Source', 'Present', 'Present'],
            ['Model', 'Present', model ? 'Removed' : 'Leaked'],
            ['Trace', 'Present', log ? 'Removed' : 'Leaked'],
            ['Release', '—', model && log ? 'Pass' : 'Blocked'],
          ]}
          active={i}
        />
      )}
    </EventLab>
  );
}
