import * as esbuild from 'esbuild';
const empty = { name: 'empty-optional', setup(b) {
  const opt = /^$a/;
  b.onResolve({ filter: opt }, (a) => ({ path: a.path, namespace: 'empty' }));
  b.onLoad({ filter: /.*/, namespace: 'empty' }, () => ({ contents: 'export default {}; export const __empty = true;', loader: 'js' }));
} };
const r = await esbuild.build({
  entryPoints: ['src/main.jsx'], bundle: true, minify: true, format: 'esm', splitting: true, chunkNames: 'c-[hash]', target: ['es2020'],
  outdir: 'dist', entryNames: 'wallet', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"', global: 'globalThis' },
  plugins: [empty], logLevel: 'warning', metafile: true, legalComments: 'none',
});
const o=r.metafile.outputs;let t=0;for(const k in o)t+=o[k].bytes;console.log('files',Object.keys(o).length,'total',t,'entry',o['dist/wallet.js'].bytes);
