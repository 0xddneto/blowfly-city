// Maré tóxica: o mar sobe, deixa achados na costa e traz uma criatura. Regras puras, sem desenho.
import { N, T, TIDE_LOOT, LOOT, BEAST } from './data.js';
import { PACE } from './pace.js';
import * as G from './grid.js';
import { rng } from './state.js';
export const newTide = now => ({ at: now + PACE.tide.first * 1000, n: 0, on: null, loot: [], calm: 0 });
// Beiradas livres da ilha: sem prédio, córrego, rua nem cosmético em cima.
export function shore(S) {
  const o = []; for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { if (!G.open(S, x, z) || G.canal(S, x, z) || G.road(S, x, z) || G.buildingAt(S, x, z) || G.lotDeco(S, x, z)) continue; const s = G.SIDE.findIndex(([a, b]) => !G.land(S, x + a, z + b)); if (s >= 0) o.push([x, z, s]); } return o;
}
export function wash(S) {
  const r = rng(S.tide.n * 7717 + 5), src = shore(S), out = []; for (let i = src.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [src[i], src[j]] = [src[j], src[i]]; }
  for (const gap of [5, 3, 1]) for (const [x, z, s] of src) if (out.length < TIDE_LOOT && out.every(o => Math.hypot(o.x - x, o.z - z) >= gap)) { const i = out.length; out.push({ id: S.tide.n * 100 + i, x, z, s, k: i < 2 ? 'perola' : ['bau', 'gosmento', 'motor'][Math.floor(r() * 3)] }); } return out;
}
export function tideStep(S, now, hold) {
  const t = S.tide; if (!t.on && now >= t.at) { t.n++; t.on = { end: now + PACE.tide.last * 1000, v: S.sea || 1, won: false }; t.loot = wash(S); return 'sobe'; }
  if (t.on && now >= t.on.end && !hold) { t.on = null; t.last = now; t.at = t.h === undefined ? now + PACE.tide.every * 1000 : nextAt(t.h, now + PACE.tide.every * 500); return 'desce'; } return null;
}
// Próxima vez que o relógio marca a hora escolhida (0 a 11, em UTC): duas marés por dia.
export function nextAt(h, after) { const H = 36e5, d = Math.floor(after / (12 * H)) * 12 * H + h * H; return d >= after ? d : d + 12 * H; }
// Maré que passou inteira sem ninguém olhando não conta. Resolve de uma vez, sem repetir cada ciclo.
export function tideSkip(S, now) {
  const t = S.tide, L = PACE.tide.last * 1000; if (t.on || t.at + L > now) return; if (PACE.id === 'demo') { t.at = now + 12000; return; }
  const p = t.h === undefined ? L + PACE.tide.every * 1000 : 432e5; t.at += Math.ceil((now - t.at - L + 1) / p) * p;
}
export function repel(S, now) { const t = S.tide; if (!t.on || t.on.won) return null; t.on.won = true; t.on.end = now + 15000; t.calm = now + PACE.tide.calm * 1000; const L = G.hqLevel(S); return { grub: 40 + 15 * L, perola: 3, [BEAST[t.on.v].res]: BEAST[t.on.v].res === 'muta' ? 6 + 2 * L : 80 * L }; }
export function take(S, id) { const i = S.tide.loot.findIndex(l => l.id == id); if (i < 0) return null; const [l] = S.tide.loot.splice(i, 1); return { l, r: LOOT[l.k].r(G.hqLevel(S)) }; }
export const lootPos = l => { const [a, b] = G.SIDE[l.s], H = N * T / 2; return [(l.x + .5) * T - H + a * .3, (l.z + .5) * T - H + b * .3, a, b]; };
