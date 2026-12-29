// Gera dist/index.html: um único arquivo, sem rede, que abre com dois cliques.
import { build } from 'esbuild';
import { plugin, banner } from './tools/i18n.mjs';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
const b64 = f => readFileSync(new URL('assets/' + f, import.meta.url)).toString('base64');
const out = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2022', legalComments: 'none', plugins: [plugin] });
let css = readFileSync('src/style.css', 'utf8').replace(/url\(assets\/([\w.-]+)\)/g, (_, f) =>
  `url(data:${f.endsWith('woff2') ? 'font/woff2' : 'image/webp'};base64,${b64(f)})`);
let html = readFileSync('src/index.html', 'utf8')
  .replace(/src="assets\/([\w.-]+)"/g, (_, f) => `src="data:image/webp;base64,${b64(f)}"`)
  .replace('/*CSS*/', () => css)
  .replace('/*JS*/', () => (banner() + out.outputFiles[0].text).replace(/<\/script/g, '<\\/script'));
const D = process.env.SAIDA || 'dist'; // SAIDA=pasta gera uma versão de teste sem publicar
mkdirSync(D, { recursive: true });
writeFileSync(D + '/index.html', html);
for (const f of readdirSync('src/web')) copyFileSync('src/web/' + f, D + '/' + f); // ícones, instalação e abertura sem internet
mkdirSync(D + '/gifs', { recursive: true }); for (const f of readdirSync('assets/gifs')) copyFileSync('assets/gifs/' + f, D + '/gifs/' + f); // GIFs do chat, feitos por tools/gifs.mjs
console.log('dist/index.html', (html.length / 1e6).toFixed(2) + ' MB');

// WalletConnect fica em arquivo à parte: só é baixado por quem clica no botão, e só existe se o servidor tiver WC_PROJECT_ID.
const wc = await build({ entryPoints: ['src/wc.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2022', legalComments: 'none', define: { 'process.env.NODE_ENV': '"production"', global: 'globalThis' }, plugins: [plugin], logLevel: 'error' });
writeFileSync(D + '/wc.js', wc.outputFiles[0].text); console.log('dist/wc.js', (wc.outputFiles[0].text.length / 1e6).toFixed(2) + ' MB');

// Música: motor e sons à parte, baixados só depois que o jogo abre.
const mus = await build({ entryPoints: ['src/musica.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2022', legalComments: 'none' });
const avisos = ['tone/LICENSE.md', 'standardized-audio-context/LICENSE', 'automation-events/LICENSE', 'tone/node_modules/tslib/LICENSE.txt', '@babel/runtime/LICENSE'].map(f => f.split('/LICENSE')[0] + '\n' + readFileSync('node_modules/' + f, 'utf8').replaceAll('*/', '* /')).join('\n\n'); // a licença MIT pede que o aviso acompanhe o arquivo
writeFileSync(D + '/musica.js', `/*\n${avisos}\n*/\n` + mus.outputFiles[0].text); copyFileSync('assets/musica/sons.json', D + '/sons.json'); console.log('dist/musica.js', (mus.outputFiles[0].text.length / 1e6).toFixed(2) + ' MB');
