import { build } from 'esbuild';

// Keep the direct-file entry in sync with the same modules used by the preview.
await build({
  entryPoints: ['src/main.js'],
  outfile: 'public/standalone.js',
  bundle: true,
  format: 'iife',
  platform: 'browser',
  define: { 'import.meta.url': 'new URL("./src/main.js", document.baseURI).href' },
});