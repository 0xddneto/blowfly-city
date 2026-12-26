// Gera a planilha da coleção Grubz: 3.000 combinações com raridade e aviso de repetidas, e os metadados no formato da OpenSea.
// Uso: npm run grubz            (só a tabela de raridade)
//      npm run grubz -- saida   (grava saida/1.json ... saida/3000.json e saida/raridade.csv)
import { mkdirSync, writeFileSync } from 'node:fs';
import { traits, TRAITS, JOBS } from '../src/traits.js';
import { GRUBZ } from '../src/collections.js';
const out = process.argv[2], nm = v => Array.isArray(v) ? v[0] : v, m = GRUBZ.traitMap.nomes, cnt = {}, seen = new Map(), all = [];
for (let i = 1; i <= GRUBZ.supply; i++) {
  const t = traits(i), a = [...Object.keys(m).map(k => ({ trait_type: m[k][0], value: nm(TRAITS[k][t[k]]) })), { trait_type: GRUBZ.jobTrait, value: JOBS[t.job] }], key = a.map(x => x.value).join('|');
  seen.set(key, (seen.get(key) || 0) + 1); for (const x of a) { const k = x.trait_type + '|' + x.value; cnt[k] = (cnt[k] || 0) + 1; } all.push({ name: `Grub #${i}`, description: 'Verme da cidade BlowFly.', image: `ipfs://TROCAR/${i}.png`, attributes: a });
}
const rows = Object.entries(cnt).map(([k, n]) => [...k.split('|'), n, (n / GRUBZ.supply * 100).toFixed(1) + '%']).sort((a, b) => a[0].localeCompare(b[0]) || b[2] - a[2]);
console.table(rows.map(([c, v, n, p]) => ({ categoria: c, valor: v, peças: n, chance: p }))); console.log('Combinações repetidas:', [...seen.values()].filter(n => n > 1).reduce((a, n) => a + n - 1, 0), 'de', GRUBZ.supply);
if (out) { mkdirSync(out, { recursive: true }); all.forEach((o, i) => writeFileSync(`${out}/${i + 1}.json`, JSON.stringify(o, null, 2))); writeFileSync(`${out}/raridade.csv`, '\ufeffcategoria;valor;peças;chance\n' + rows.map(r => r.join(';')).join('\n')); console.log('Gravado em', out); }
