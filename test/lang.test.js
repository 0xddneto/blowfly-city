import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import vm from 'node:vm';
import { DIC, KEYS, missing, banner, plugin, split } from '../tools/i18n.mjs';
const boot = (saved, languages = ['pt-BR']) => { const c = { localStorage: { getItem: () => saved }, navigator: { languages }, document: { documentElement: {}, querySelectorAll: () => [] } }; c.window = c; vm.createContext(c); vm.runInContext(banner(), c); return c; };
test('toda frase da tela tem inglês e espanhol', () => { assert.deepEqual(missing(), []); for (const k of KEYS) for (const l of ['en', 'es']) assert.ok(DIC[l][k]?.trim(), l + ': ' + k); });
test('traduções usam os mesmos valores e o mesmo HTML', () => {
  const v = s => new Set([...s.matchAll(/\{(\d+)/g)].map(m => m[1])), tags = s => (s.match(/<[^>]*>/g) || []).join('');
  for (const k of KEYS) for (const l of ['en', 'es']) { const t = DIC[l][k], a = v(k), b = v(t); for (const x of b) assert.ok(a.has(x), `${l}: ${k}`); if (!/\?/.test(t) && !/\w\{\d\}( |$)/.test(k)) for (const x of a) assert.ok(b.has(x), `${l} perdeu {${x}}: ${k}`); assert.equal(tags(t), tags(k), `${l}: ${k}`); if (/^[A-Z]@\w+ /.test(k)) assert.deepEqual(t.split('|').map(x => x.split(' ')[0]), k.split('|').map(x => x.split(' ')[0]), k); }
});
test('escolhe o idioma: o salvo, depois o do navegador, depois inglês', () => { assert.equal(boot('es').$LANG, 'es'); assert.equal(boot(null, ['fr', 'es-MX']).$LANG, 'es'); assert.equal(boot(null, ['de']).$LANG, 'en'); assert.equal(boot('constructor', ['pt-PT']).$LANG, 'pt'); });
test('mensagem do servidor, plural e nome guardado em outro idioma', () => {
  const e = boot('en'), s = boot('es'); assert.equal(e.$TR('Máximo de 3 estágios por dono'), 'Up to 3 internships per owner'); assert.equal(e.$TR('O Dormitório só dá conta de 2 bicos por vez'), 'The Dormitory can only handle 2 gigs at a time'); assert.equal(e.$TR('Faltam Selos'), 'Not enough Seals'); assert.equal(e.$TR('zzz'), 'zzz'); assert.equal(e.$TR(undefined), undefined); assert.equal(boot('pt').$TR('Faltam Selos'), 'Faltam Selos');
  const i = KEYS.indexOf('{0} presente{1} de visita'); assert.equal(e.$L(i, 1, ''), '1 gift from visitors'); assert.equal(s.$L(i, 2, 's'), '2 regalos de visitas'); assert.equal(e.$NOME('Doctor Lixiviado', ['Doutor Chorume']), 'Doctor Sludge'); assert.equal(e.$NOME('Sede', ['Doutor Chorume']), 'Sede');
});
test('divide HTML em frases sem perder nada', () => { for (const s of ['<p>Oi, <b>fulano</b>.</p>', '<b>Só</b>', 'a<b>b</b>', ' x ', '<i title="Oi \u00010\u0001">z</i>', '</b>fim<b>', '<b>a</b> e <b>b</b>']) assert.equal(split(s).map(p => p.raw ?? p.src).join(''), s); });
// As regras rodam também no navegador. Traduzidas, elas precisam dar o mesmo resultado que no servidor.
test('regras em inglês e espanhol geram a mesma cidade que em português', async () => {
  const out = await build({ stdin: { contents: "export * as C from './src/city.js'; export { fresh } from './src/state.js'; export * as G from './src/grid.js'; export * as D from './src/data.js'; export { traits } from './src/traits.js';", resolveDir: process.cwd() }, bundle: true, write: false, format: 'iife', globalName: 'J', plugins: [plugin] });
  const run = l => { const c = boot(l); c.globalThis = c; vm.runInContext(out.outputFiles[0].text + ';globalThis.J=J', c); return vm.runInContext(`(()=>{const S=J.fresh();S.t=1e12;S.tide.at=1e12+9e6;for(const r in S.res)S.res[r]=1e6;const path=[];for(let x=12;x<38;x++)path.push([x,24]);const log=[];let id=1;for(const k of ['road','canal','road']){const r=J.C.cityAct(S,'paint',{k,v:2,path,id:id++},1e12);log.push(r.ch.length,!!r.why)}const u=J.C.cityAct(S,'relevo',{m:'up',path,id:id++},1e12);log.push(u.ch.length,!!u.why);let e='';try{J.C.cityAct(S,'build',{t:'burger',x:0,z:0},1e12)}catch(x){e=x.message}return JSON.stringify({log,h:J.C.mapHash(S),tr:J.traits(77).pele,e,n:J.D.RES.gosma.n})})()`, c); };
  const [p, e, s] = ['pt', 'en', 'es'].map(l => JSON.parse(run(l))); assert.equal(e.n, 'Slime'); assert.equal(s.n, 'Baba'); assert.ok(p.e && p.e !== e.e && e.e !== s.e); for (const o of [p, e, s]) { delete o.e; delete o.n; } assert.deepEqual(e, p); assert.deepEqual(s, p);
});
// Palavra solta em minúscula costuma ser nome interno (lugar, peça, contador). Traduzida, ela quebra as regras: 'bico' travava a Toca fora do português.
test('nenhum nome interno entra no dicionário', () => { assert.deepEqual(KEYS.filter(k => /^[a-z_]\w*$/.test(k)).sort(), ['dias', 'ou']); });
test('tutorial e Toca usam os mesmos nomes internos nos três idiomas', async () => {
  const out = await build({ stdin: { contents: "export * as G from './src/guide.js'; export { roteiro } from './src/passeio.js'; export * as T from './src/season.js';", resolveDir: process.cwd() }, bundle: true, write: false, format: 'iife', globalName: 'J', plugins: [plugin], logLevel: 'silent' });
  const run = l => { const c = boot(l); c.globalThis = c; c.matchMedia = () => ({ matches: false }); c.document.getElementById = () => null; vm.runInContext(out.outputFiles[0].text + ';globalThis.J=J', c); return vm.runInContext(`(()=>{const P=J.roteiro({S:{b:[],st:{}},u:{}});for(const [k,l] of [['blow',J.G.BLOW],['grub',J.G.GRUB]])for(const s of l)if(!P[k][s.id]?.length)throw Error(k+':'+s.id);const s=J.G.GRUB.find(s=>s.p({st:{bico:1}})[0]===1&&s.p({st:{}})[0]===0);return JSON.stringify([J.G.BLOW.map(s=>s.id),J.G.GRUB.map(s=>s.id),s?.id,Object.keys(J.T.PTS_TOCA)])})()`, c); };
  const p = run('pt'); assert.equal(run('en'), p); assert.equal(run('es'), p); assert.match(p, /"bico"/);
});
test('gravação antiga em inglês ou espanhol volta ao nome certo', async () => { const { conserta } = await import('../src/net.js'); for (const w of ['gig', 'encargo']) assert.deepEqual(JSON.parse(conserta(`{"a":{"place":"${w}"},"st":{"${w}":2,"treino":1}}`)), { a: { place: 'bico' }, st: { bico: 2, treino: 1 } }); assert.equal(conserta(null), null); });
