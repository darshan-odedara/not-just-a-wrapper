import { MeasureLab, Ledger, Tiles } from './_simulation';
import { tenants } from '../../lib/lab-info/infrastructure-evaluation';

export default function TenantsLab() {
  return (
    <MeasureLab id="tenants" model={tenants}>
      {(a, b, used, served) => (
        <>
          <Tiles
            title="Ten shared slots · A enters first"
            cells={Array.from({ length: 10 }, (_, i) => (i < a ? 'A' : i < a + served ? 'B' : '·'))}
          />
          <Ledger
            title="Tenant allocations · dots are idle"
            headings={['Tenant', 'Active', 'Waiting']}
            rows={[
              ['A', used, 10 - used],
              ['B', served, b - served],
            ]}
          />
        </>
      )}
    </MeasureLab>
  );
}
