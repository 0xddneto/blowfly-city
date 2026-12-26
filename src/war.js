// Guerra Geral: uma vez por mês, enxame contra enxame, por 7 territórios. Quem joga pouco e bem disputa com quem é muitos.
// Cada território reparte os seus pontos pela raiz da força dividida pela raiz do número de donos.
import { rng } from './state.js';
import { PACE } from './pace.js';
import { TERR, WCAP, WPT, WRANK, warPower, level } from './roles.js';
const DAY = 864e5, dirty = db => (db.dirty ||= new Set()).add('meta:w');
export const need = () => Math.ceil(PACE.war.turns / 3); // turnos para ter direito ao prêmio de colocação
export function nextWar(now) { if (PACE.war.every) return now + PACE.war.every * 1000; const d = new Date(now), at = m => Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + m, 22); return at(0) > now ? at(0) : at(1); }
const fresh = now => ({ n: 0, on: 0, at: PACE.war.every ? now + 60000 : nextWar(now), sw: {}, part: {}, last: null, hall: [] });
// Rivais e aliados inventados da demonstração: a força muda a cada turno, sempre a partir da mesma semente.
const ghost = (w, id, base) => { const r = rng(w.n * 997 + w.turn * 31 + String(id).charCodeAt(String(id).length - 1) * 7), k = TERR.map(t => .15 + r() * t.v), s = k.reduce((a, b) => a + b); return k.map(v => v / s * base * 1.35); };
function start(db, w) {
  const l = Object.values(db.swarm).filter(s => s.members.length), sim = l.some(s => s.sim); if (l.length < 2 && !sim) { w.at = nextWar(w.at); w.few = 1; return; } w.few = 0; w.n++; w.on = 1; w.turn = 1; w.end = w.at + PACE.war.turn * 1000; w.fim = w.at + PACE.war.turn * PACE.war.turns * 1000; w.part = {}; w.last = null; w.sim = sim ? 1 : 0;
  w.sw = Object.fromEntries(l.map(s => [s.id, { n: s.name, mem: s.members.map(m => m.a), m: s.members.length, pts: 0, ...(s.sim ? { base: 15 } : {}) }])); if (sim) for (const [i, n, m, b] of [[1, 'Mofo Unido', 6, 27], [2, 'Bando da Larva', 4, 17], [3, 'Chorume FC', 5, 21]]) w.sw['v' + i] = { n, mem: [], m, pts: 0, base: b };
}
// Contratos do dia e Academia valem até 15% de força: quem cuida de casa chega mais forte.
export function bonus(db, a, now) { const d = Math.floor(now / DAY); let c = 0; for (const q of Object.values(db.city)) if (q.owner === a && q.S?.dia?.d === d) c = Math.max(c, q.S.dia.l.length); return 1 + Math.max(.05 * Math.min(3, c), .03 * (db.acc[a]?.toca?.m.academia || 0)); }
export function lines(db, w, jobOf, now) {
  const own = new Map(), p = {}, cnt = new Map(), used = [], bn = new Map(); for (const [id, s] of Object.entries(w.sw)) { p[id] = s.base ? ghost(w, id, s.base) : TERR.map(() => 0); for (const a of s.mem) if (String(db.acc[a]?.swarm) === id) own.set(a, id); }
  for (const id of Object.keys(db.grub).sort()) { const r = db.grub[id]; if (r.place !== 'guerra' || !own.has(r.acc) || !TERR[r.ref]) continue; const n = cnt.get(r.acc) || 0; if (n >= WCAP) continue; cnt.set(r.acc, n + 1); used.push(id); if (!bn.has(r.acc)) bn.set(r.acc, bonus(db, r.acc, now)); p[own.get(r.acc)][r.ref] += warPower(r.job ?? jobOf(id), level(r.xp, id[0] === 'L'), +r.ref) * bn.get(r.acc); }
  return { p, used };
}
export const share = (w, p) => TERR.map((t, i) => { const k = Object.entries(w.sw).map(([id, s]) => [id, Math.sqrt(p[id][i]) / Math.sqrt(s.m)]), sum = k.reduce((a, b) => a + b[1], 0); return Object.fromEntries(k.filter(q => q[1] > 0).map(([id, v]) => [id, Math.round(WPT * t.v * v / sum * 10) / 10])); });
const top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
function turn(db, w, jobOf) {
  const { p, used } = lines(db, w, jobOf, w.end - 1), sh = share(w, p); sh.forEach(o => { for (const id in o) w.sw[id].pts += o[id]; }); w.last = sh.map(o => ({ o: top(o), s: o }));
  for (const id of used) { const r = db.grub[id]; r.xp += 6; (db.dirty ||= new Set()).add('grub:' + id); (w.part[r.acc] ||= {})[w.turn] = 1; } w.turn++; w.end += PACE.war.turn * 1000; if (w.turn > PACE.war.turns) finish(db, w);
}
function finish(db, w) {
  const rank = Object.entries(w.sw).sort((a, b) => b[1].pts - a[1].pts); rank.forEach(([id, s], i) => { for (const a of s.mem) { const n = Object.keys(w.part[a] || {}).length, c = db.acc[a]; if (!n || !c || String(c.swarm) !== id) continue; const ok = n >= need(), g = n + (ok ? WRANK[i] ?? 5 : 0); c.selos += g; if (ok && !i) c.chest.bandeira = (c.chest.bandeira || 0) + 1; c.war = { n: w.n, pos: i + 1, selos: g, band: ok && !i ? 1 : 0 }; db.dirty.add('acc:' + a); } });
  w.hall.unshift({ n: w.n, w: rank[0][1].n, v: Math.round(rank[0][1].pts), at: w.fim }); w.hall.length = Math.min(6, w.hall.length); w.on = 0; w.at = nextWar(w.fim);
  for (const id of Object.keys(db.grub)) if (db.grub[id].place === 'guerra') { Object.assign(db.grub[id], { place: 'ninho', ref: null, end: 0 }); (db.dirty ||= new Set()).add('grub:' + id); }
}
export function warTick(db, now, jobOf) {
  const w = db.meta.w || (dirty(db), db.meta.w = fresh(now)); if (w.on ? now < w.end : now < w.at) return w; dirty(db); const span = PACE.war.turn * PACE.war.turns * 1000;
  for (let i = 0; i < 80; i++) { if (w.on) { if (now < w.end) break; turn(db, w, jobOf); } else { if (now < w.at) break; if (now >= w.at + span) { w.at = PACE.war.every ? now : nextWar(now); if (!PACE.war.every) break; } start(db, w); } } return w; // servidor desligado durante a guerra inteira: ela não acontece sem ninguém
}
export function warView(db, a, now, jobOf) {
  const w = db.meta.w; if (!w) return null; const id = String(db.acc[a]?.swarm || ''), me = w.sw[id], inn = !!(w.on && me?.mem.includes(a)); let p = null; if (inn) p = lines(db, w, jobOf, now).p[id].map(v => Math.round(v * 10));
  return { on: w.on, n: w.n, at: w.at, turn: w.turn, turns: PACE.war.turns, end: w.end, fim: w.fim, sim: w.sim || 0, few: w.few || 0, in: inn, id, p, bonus: Math.round((bonus(db, a, now) - 1) * 100), fought: Object.keys(w.part[a] || {}).length, need: need(), sw: Object.entries(w.sw).map(([k, s]) => ({ id: k, n: s.n, m: s.m, v: Math.round(s.pts) })).sort((x, y) => y.v - x.v), last: w.last, hall: w.hall, res: db.acc[a]?.war || null };
}
