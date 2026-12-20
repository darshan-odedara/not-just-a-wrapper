import type { CloudflareConfig } from 'cf/config';

export default {
  worker: {
    name: 'notjustawrapper',
    compatibilityDate: '2026-12-16',
    observability: {
      enabled: true,
    },
  },
} satisfies CloudflareConfig;
