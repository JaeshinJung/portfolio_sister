import { build } from 'esbuild';
import { copyFile } from 'node:fs/promises';
await build({entryPoints:['upload.js','convert.js'],outdir:'dist/admin',bundle:true,
  format:'esm',platform:'browser',target:'es2022',minify:true});
for(const name of ['rhino3dm.js','rhino3dm.wasm']){
  await copyFile('node_modules/rhino3dm/'+name,'dist/admin/'+name);
}
