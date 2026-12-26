import {build} from 'esbuild';
import {writeFileSync,mkdirSync} from 'node:fs';
mkdirSync('build',{recursive:true});
writeFileSync('build/bench.html','<!doctype html><meta charset="utf-8"><base href="../"><link rel="icon" href="public/icon.svg"><script src="./build/bench.js" type="module"></script>');
await build({bundle:true,target:'chrome105',format:'esm',entryPoints:['tests/bench.js'],outfile:'build/bench.js'});
