import { bindings, defineConfig, exports } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'notjustawrapper',
    entrypoint: './worker/index.ts',
    workersDev: true,
    previewUrls: false,
    assets: { runWorkerFirst: ['/api/*'] },
    exports: { Progress: exports.durableObject({ storage: 'sqlite' }) },
    env: {
      ISSUER: bindings.text('https://darshanodedara.cloudflareaccess.com'),
      AUDIENCE: bindings.text('1ca663a65dc2a66b1992175dbc7c178a7456a1d51902db9d1a2fc68c380ded6f'),
      OWNER_DIGEST: bindings.text(
        'd42441f3321f636956bda7e28fb5ebfbb8a6e05a49700c365e69d852012aafbb',
      ),
    },
    compatibilityDate: '2026-12-16',
    observability: {
      enabled: true,
    },
  },
});
