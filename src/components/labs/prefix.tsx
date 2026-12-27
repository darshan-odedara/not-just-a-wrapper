import { MeasureLab, Plot } from './_simulation';
import { prefix } from '../../lib/lab-info/providers-context';

export default function PrefixLab() {
  return (
    <MeasureLab id="prefix" model={prefix}>
      {(hits, price, paid) => (
        <Plot
          title="Input charge in full-price token equivalents"
          max={10000}
          rows={[
            ['Without cache', 0, 10000],
            ['Suffix', 0, 2000],
            ['Prefix on misses', 0, 80 * (100 - hits)],
            ['Prefix on hits', 0, +(0.8 * hits * price).toFixed(2)],
            ['Expected bill', 0, paid],
          ]}
        />
      )}
    </MeasureLab>
  );
}
