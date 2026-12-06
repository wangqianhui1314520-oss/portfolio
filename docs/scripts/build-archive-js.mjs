import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const docs=fileURLToPath(new URL('../',import.meta.url));
const options=[
 '--yes','esbuild@0.27.7','assets/js/international-static.js','--bundle',
 '--format=esm','--target=es2022','--minify','--external:three',
 '--external:../vendor/three-0.161.0/examples/jsm/loaders/GLTFLoader.js',
 '--outfile=assets/js/international-static-fast.js',
];
const win=process.platform==='win32';
const result=spawnSync(win?'npx.cmd':'npx',options,{cwd:docs,stdio:'inherit',shell:win});
if(result.error) throw result.error;
if(result.status!==0) process.exit(result.status??1);
