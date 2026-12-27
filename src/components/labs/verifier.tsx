import { EventLab, Path, Ledger } from './_simulation';
import { verifier } from '../../lib/lab-info/memory-harness';

export default function VerifierLab() {
  return (
    <EventLab id="verifier" model={verifier}>
      {(changed, verify, i) => (
        <>
          <Path
            title="Patch P3"
            nodes={[
              'Approve v7',
              'Report success',
              !verify ? 'Unverified' : changed ? 'Verified' : 'Failed',
            ]}
            active={i}
          />
          <Ledger
            title="Workspace observations"
            headings={['Observer', 'Revision', 'Evidence']}
            rows={[
              ['Actual file', changed ? '8' : '7', changed ? 'Expected diff' : 'No change'],
              [
                'Verifier',
                verify ? (changed ? '8' : '7') : 'Unknown',
                verify ? 'Reread' : 'Report only',
              ],
            ]}
          />
        </>
      )}
    </EventLab>
  );
}
