import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
await build({
  entryPoints:[fileURLToPath(new URL('../src/server-hall.js',import.meta.url))],
  outfile:fileURLToPath(new URL('../public/server-hall.js',import.meta.url)),
  bundle:true,format:'esm',minify:true
});
