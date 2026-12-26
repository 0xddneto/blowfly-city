// Quanto tempo a Toca tem no que gastar. node tools/toca.mjs [dias]. Conta simples: bicos, pesca e escavação, sempre comprando o mais barato.
import * as g from '../src/guide.js';
import { ENFEITES, festaCost, monuCost, etapa } from '../src/lar.js';
import { PACE, setPace } from '../src/pace.js';
setPace('final'); const dias = +process.argv[2] || 120;
for (const [n, vis] of [[1, 1], [1, 3], [3, 3], [5, 3]]) {
  let G = 250, monu = 0, casa = 0, enfeites = 0, max = 0; const m = { quarto: 1, cozinha: 0, academia: 0 }, lv = Array(n).fill(1), enf = [], marco = {};
  for (let d = 1; d <= dias; d++) for (let v = 0; v < vis; v++) {
    const k = Math.min(n, m.quarto); for (let i = 0; i < n; i++) G += i < k ? g.bicoPay(lv[i], m.cozinha) : g.internPay(lv[i]); G += 30 + Math.min(8, 24 / vis * 3600 / PACE.pick) * 2.5; if (!v && d > 3 && G > festaCost(n) * 3) G -= festaCost(n);
    for (;;) { const o = []; for (const c in m) if (m[c] < g.CMAX) o.push([g.comodoCost(c, m[c]), () => m[c]++]); lv.forEach((l, i) => { if (l < g.trainCap(m.academia)) o.push([g.trainCost(l), () => lv[i]++]); }); for (const e in ENFEITES) if (!enf.includes(e)) o.push([ENFEITES[e].c, () => enf.push(e)]); o.push([monuCost(monu), () => monu++]); o.sort((a, b) => a[0] - b[0]); if (o[0][0] > G) break; G -= o[0][0]; o[0][1](); }
    if (!casa && Object.values(m).every(q => q >= g.CMAX) && lv.every(l => l >= 10)) casa = d; if (!enfeites && enf.length === Object.keys(ENFEITES).length) enfeites = d; if (etapa(monu) > (marco.e || 0)) { marco.e = etapa(monu); marco[marco.e] = d; } max = Math.max(max, G);
  }
  console.log(`${n} Grub, ${vis} visita(s): casa e treino dia ${casa || '-'}, enfeites dia ${enfeites || '-'}, etapas do monumento nos dias ${[1, 2, 3, 4, 5].map(e => marco[e] || '-').join('/')}, monumento ${monu} no dia ${dias}, maior saldo parado ${Math.round(max)}`);
}
