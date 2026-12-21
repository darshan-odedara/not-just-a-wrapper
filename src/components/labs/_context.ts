// Fixtures shared by the context engineering labs.
export const blocks = [
  { name: 'Trusted instructions', tokens: 700, required: true },
  { name: 'Current task', tokens: 100, required: true },
  { name: 'Tool schemas', tokens: 900, required: true },
  { name: 'Retrieved evidence', tokens: 1100, required: false },
  { name: 'Recent history', tokens: 700, required: false },
  { name: 'Old conversation', tokens: 1300, required: false },
];

export const facts = [
  'Run ID R-7',
  'Branch feature/a',
  'Tests failed',
  'Approval pending',
  'Old repeated logs',
];

export const CONTEXT_LABEL = 'Interactive lab with a synthetic fixture';
