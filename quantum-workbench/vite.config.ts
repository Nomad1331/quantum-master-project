import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Single-file output is the deliverable: the classroom laptop may have no node,
// no server and no network. Everything — fonts, the 3D model, the code — is
// inlined into one index.html that opens by double-click.
export default defineConfig({
  plugins: [react(), viteSingleFile({ removeViteModuleLoader: true })],
  base: './',
  assetsInclude: ['**/*.glb'],
  build: {
    assetsInlineLimit: 8_000_000,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 12_000,
  },
});
