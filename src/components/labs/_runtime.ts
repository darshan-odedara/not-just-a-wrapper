// Shared by the approval and policy labs: the host's decision for synthetic ticket T-7.
export function approvalDecision(authorized: boolean, approved: boolean, edited: boolean): string {
  if (approved && !edited && authorized) return 'ALLOW: exact action approved';
  if (!authorized) return 'DENY: missing resource authority';
  if (edited) return 'DENY: stale approval hash';
  return 'WAITING: approval required';
}

export const runtimeLabel = 'Interactive lab with a deterministic runtime';
export const productionLabel = 'Interactive lab with a synthetic workload';
