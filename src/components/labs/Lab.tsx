import type { ComponentType } from 'react';
import type { LabProps } from '../../lib/lab-types';

// Mounts one lab by its registry id. Each lab is a file in this folder named after its id.
const labs = import.meta.glob<{ default: ComponentType<LabProps> }>(
  ['./*.tsx', '!./_*', '!./Lab.tsx', '!./ui.tsx', '!./source.tsx'],
  { eager: true },
);

export default function Lab({ id, lessonId }: { id: string; lessonId?: string }) {
  const Component = labs['./' + id + '.tsx']?.default;
  return Component ? <Component lessonId={lessonId} /> : null;
}
