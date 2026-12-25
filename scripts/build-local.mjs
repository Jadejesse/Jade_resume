// Produces a double-clickable copy without changing the normal, split Vite build.
// Map local ES chunks in memory so the radar and Three are still evaluated on demand.
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename, extname } from 'node:path';
import { strict as assert } from 'node:assert';

const compiled = await build({
  configFile: false,
  plugins: [react()],
  publicDir: false,
  define: { 'import.meta.env.VITE_PORTABLE': JSON.stringify('yes') },
  build: {
    write: false, cssCodeSplit: false, modulePreload: false, assetsInlineLimit: 1000000,
    rollupOptions: {input:'src/main.jsx',output:{chunkFileNames:'[name]-[hash].js',entryFileNames:'start.js'}},
  }
});
const data = (mime, bytes) => 'data:' + mime + ';base64,' + Buffer.from(bytes).toString('base64');
const mime = {'.mp3':'audio/mpeg','.pdf':'application/pdf','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'};
const images = {};
for (const path of [
  'assets/audio/lofi.mp3', 'assets/audio/tile.mp3', 'assets/audio/konami.mp3', 'assets/images/1336080.webp', 'assets/images/home-lofi-city.webp', 'legacy/1310224.jpeg', 'assets/images/sky-mobile.webp',
  'assets/images/avatar.jpg', 'assets/images/back_image.jpg', 'assets/companies/aws.png',
  'assets/companies/coles.png', 'Jade-Chen-CV.pdf',
]) images[path] = data(mime[extname(path)], readFileSync('public/' + path));

const imports = {};
const chunks = compiled.output.filter(file=>file.type === 'chunk');
for (const chunk of chunks) {
  let code = chunk.code;
  for (const dependency of [...chunk.imports, ...chunk.dynamicImports]) {
    code = code.replaceAll('./' + basename(dependency), 'jade/' + dependency);
  }
  assert.ok(!code.includes('import("./'), 'Unresolved import in ' + chunk.fileName);
  imports['jade/' + chunk.fileName] = data('text/javascript', code);
}
const css = compiled.output.find(file=>file.fileName.endsWith('.css')).source;
assert.ok(imports['jade/start.js'] && css.includes('data:font/'));
const html = readFileSync('index.html','utf8')
  .replace('</head>', () => '<style>' + css + '</style>\n</head>')
  .replace('<script type="module" src="/src/main.jsx"></script>', () => [
    '<script>window.jadeAssets=' + JSON.stringify(images) + ';window.jadeAssets["legacy/back_image.jpg"]=window.jadeAssets["assets/images/back_image.jpg"];</script>',
    // Some browsers block downloads from data: links, so serve the CV as a real file object.
    '<script>{const key="Jade-Chen-CV.pdf",raw=atob(window.jadeAssets[key].split(",")[1]);window.jadeAssets[key]=URL.createObjectURL(new Blob([Uint8Array.from(raw,c=>c.charCodeAt(0))],{type:"application/pdf"}));}</script>',
    '<script type="importmap">' + JSON.stringify({imports}) + '</script>',
    '<script type="module">import "jade/start.js";</script>',
  ].join('\n'));
assert.ok(!html.includes('/src/main.jsx'));
mkdirSync('local', {recursive:true});
writeFileSync('local/Jade-Resume-V8.4.html',html);
console.log('Local preview ready in local/Jade-Resume-V8.4.html');
