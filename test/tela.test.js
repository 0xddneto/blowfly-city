import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const ler = f => readFileSync(new URL('../' + f, import.meta.url)), txt = f => ler(f).toString();
test('instalação: o manifesto abre deitado e todo ícone existe no tamanho declarado', () => {
  const m = JSON.parse(txt('src/web/manifest.webmanifest')); assert.equal(m.orientation, 'landscape'); assert.equal(m.display, 'fullscreen'); assert.ok(m.icons.some(i => i.purpose === 'maskable'));
  for (const i of m.icons) { const b = ler('src/web/' + i.src), w = b.readUInt32BE(16), h = b.readUInt32BE(20); assert.equal(`${w}x${h}`, i.sizes, i.src); }
});
test('todo arquivo citado na página existe e o servidor próprio também o entrega', () => {
  const html = txt('src/index.html'), app = txt('server/app.js'), l = [...html.matchAll(/<link[^>]*href="([^"]+)"/g)].map(m => m[1]); assert.ok(l.length >= 3);
  for (const f of [...l, 'sw.js', ...JSON.parse(txt('src/web/manifest.webmanifest')).icons.map(i => i.src)]) { assert.ok(existsSync(new URL('../src/web/' + f, import.meta.url)), f); assert.ok(app.includes(`'/${f}'`), 'servidor: ' + f); }
});
test('estilo: regra de celular em pé não vale para celular deitado', () => { for (const m of txt('src/style.css').matchAll(/@media([^{]*max-width:760px[^{]*)\{/g)) assert.match(m[1], /min-height:521px|orientation:portrait/); });
test('página guardada: só a inicial, e sempre rede primeiro', () => { const s = txt('src/web/sw.js'); assert.match(s, /pathname !== '\/'/); assert.ok(s.indexOf('respondWith(fetch(') > 0); });
