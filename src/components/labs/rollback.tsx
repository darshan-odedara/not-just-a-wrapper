import { EventLab, Path, Ledger } from './_simulation';
import { rollback } from '../../lib/lab-info/infrastructure-evaluation';

export default function RollbackLab() {
  return (
    <EventLab id="rollback" model={rollback}>
      {(fail, all, i) => (
        <>
          <Path
            title="Rollout"
            nodes={[
              'Run v2',
              fail ? 'Canary fails' : 'Checks pass',
              !fail ? 'Promote' : all ? 'Revert all' : 'Partial revert',
            ]}
            active={i}
          />
          <Ledger
            title="Manifest after the decision"
            headings={['Component', 'Before', 'After']}
            rows={['Prompt', 'Schema', 'Index'].map((name, j) => [
              name,
              'v2',
              fail && (!j || all) ? 'v1' : 'v2',
            ])}
          />
        </>
      )}
    </EventLab>
  );
}
