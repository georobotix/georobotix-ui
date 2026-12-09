import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: {
    // tsup's dts build sets `baseUrl` internally, which TypeScript 6 flags as deprecated.
    compilerOptions: { ignoreDeprecations: '6.0' },
  },
  clean: true,
});
