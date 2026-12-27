import type { LabInfo } from '../lab-types';

type Axis = [label: string, initial: number, min: number, max: number, step?: number];
type Reading = [label: string, value: number, unit: string];

export type Measurement = LabInfo & {
  axes: [Axis, Axis];
  run: (x: number, y: number) => [Reading, Reading, string];
};
export type Scenario = LabInfo & {
  controls: [string, string];
  run: (a: boolean, b: boolean) => string[];
};
export const rate = (v: number) => Number(v.toFixed(2));
