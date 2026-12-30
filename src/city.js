// Ações da cidade. O mesmo código roda no navegador, para responder na hora, e no servidor, que tem a palavra final.
// Toda ação confere tudo antes de mudar qualquer coisa: se recusar, a cidade fica como estava.
import { N, PN, B, D, CROPS, MISSIONS, upCost, skipCost, shopCost, completa, buildCost, ROAD_COST, canalCost, ALT_COST, AMAX, PARCEL_COST, VENOM, SEA_COST, BIOME, TEC, TMAX, tecCost, TOX, toxPay, DMAX, decoUp } from './data.js';
import * as G from './grid.js';
import { PACE, FOLEGO } from './pace.js';
import { fresh, afford, pay, order, rng } from './state.js';
import { tideStep, tideSkip, repel, take, nextAt } from './tide.js';
import { BLOW, sum } from './guide.js';
import { MIX, mixes, mixPay, sets, SKINS, PETS, PET_MAX, petFood, petRun, petHas, newClima, climaStep, climaSkip, visitaPay, newPesca, castP, reelP, iscas, fishPay, trio, TRIO, LETRA } from './extra.js';
import { flight, campPay, whyCamp, dailyPay, desPay } from './campaign.js';
import * as sub from './cave.js';
import * as ralo from './ralo.js';
export class Rule extends Error { }
const no = m => { throw new Rule(m); }, has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, DAY = 864e5;
const stat = (S, k, v = 1) => S.st[k] = (S.st[k] || 0) + v, add = (S, o) => { for (const k in o) S.res[k] = (S.res[k] || 0) + o[k]; return o; };
const bill = (S, c) => { if (!afford(S, c)) no('Faltam recursos'); pay(S, c); };
const bld = (S, id) => S.b.find(b => b.id === +id) || no('Prédio não encontrado'), dec = (S, id) => S.deco.find(d => d.id === +id) || no('Peça não encontrada');
export const JUNK = 9;

// ---- relógio ----
const done = (S, b, ev) => { b.up = null; b.L++; stat(S, 'upg'); ev.push({ k: 'obra', id: b.id }); };
// Leva a cidade de S.t até now, parando em cada acontecimento para a produção usar o bônus certo em cada trecho.
export function advance(S, now, ev = []) {
  S.junk ??= { n: 3, at: now }; S.folego ??= { n: FOLEGO, at: now }; S.camp ??= []; S.ralo ??= ralo.novo(); S.clima ??= newClima(now); S.pesca ??= newPesca(now); S.mix ??= []; G.alts(S);
  for (let i = 0; i < 200 && S.t < now; i++) {
    tideSkip(S, now); climaSkip(S, now); const pets = S.deco.filter(d => PETS[d.t] && d.f > 0 && petHas(S, d)), o = S.tide.on, stops = [now, S.overtime, S.tide.calm, o ? o.end : S.tide.at, S.craft?.end, S.clima.on ? S.clima.on.end : S.clima.at, ...pets.map(d => d.pt), ...S.b.map(b => b.up?.end)].filter(t => t > S.t), t = Math.min(...stops);
    G.produce(S, (t - S.t) / 1000, S.t); S.t = t;
    for (const b of S.b) if (b.up && t >= b.up.end) done(S, b, ev);
    if (S.craft && t >= S.craft.end) { const c = S.craft.t; S.craft = null; add(S, { ['i_' + c]: 1 }); stat(S, 'craft'); ev.push({ k: 'peca', t: c }); }
    const m = tideStep(S, t, S.fly?.k === 'mare' && t < S.fly.at + 2e5); if (m) ev.push({ k: m });
    const w = climaStep(S, t); if (w) { ev.push(w); if (w.c === 'chuva') { for (const d of S.deco) if (d.crop) d.at -= CROPS[d.crop].s * PACE.crop * 400; S.junk.n = JUNK; S.junk.at = now; } }
    for (const d of pets) if (t >= d.pt) { const g = petRun(S, d, t); if (g) ev.push({ k: 'pet', id: d.id, ...g }); }
  }
  if (S.b.find(b => b.t === 'sede')?.L >= sub.SEDE_SUB) S.sub ??= sub.newCave(now, (S.no || 12) * 13 + 5);
  refill(S.junk, JUNK, PACE.junk * 1000, now); refill(S.folego, FOLEGO, PACE.folego * 1000, now); iscas(S.pesca, now); if (S.sub) sub.picks(S.sub, now); return ev;
}
function refill(o, max, ms, now) { if (o.n >= max) { o.at = now; return; } const k = Math.floor((now - o.at) / ms); if (k > 0) { o.n = Math.min(max, o.n + k); o.at = o.n >= max ? now : o.at + k * ms; } }
export const cropLeft = (S, d, now) => Math.max(0, CROPS[d.crop].s * PACE.crop / (1 + .1 * G.tec(S, 'horta')) - (now - d.at) / 1000);
// Teto diário de aceleração: quem gasta chega antes, mas não chega sozinho.
function rush(S, now, s) { if (!PACE.acel) return; const d = Math.floor(now / DAY); if (S.acel?.d !== d) S.acel = { d, s: 0 }; if (S.acel.s + s > PACE.acel + 1) no('Limite de 12 h aceleradas por dia'); S.acel.s += s; }

// ---- desfazer: fica na memória e vale só para a edição em curso ----
const undos = new WeakMap(), stack = S => { let u = undos.get(S); if (!u) undos.set(S, u = []); return u; };
// O que veio com a cidade não custou nada: rua, córrego e peça do começo, e o córrego que nasce junto com um terreno novo. Tirar isso não devolve nada.
// S.casa guarda o que ainda é "da casa": u = primeiro número de peça comprada, r e c = casas de rua e de córrego que nunca foram pagas,
// v = veneno que o dono atual pagou em cima de um córrego da casa (casa -> nível): esse volta quando o córrego sai.
let KIT = null; const kit = () => KIT ||= (F => ({ u: F.uid, r: F.road, c: F.canal }))(fresh());
const daCasa = S => S.casa ||= (K => { const l = (a, b) => a.reduce((o, v, i) => { if (v && b[i]) o.push(i); return o; }, []); return { u: K.u, r: l(S.road, K.r), c: l(S.canal, K.c) }; })(kit());
const gratis = (l, i) => { const k = l.indexOf(i); if (k < 0) return false; l.splice(k, 1); return true; };
const snap = (S, id) => { const u = stack(S); if (id !== undefined && u.at(-1)?.id === id) return; u.push({ id, s: JSON.stringify([S.road, S.canal, S.b.map(b => [b.id, b.x, b.z, b.r]), S.deco, G.alts(S), daCasa(S)]), d: {} }); if (u.length > 40) u.shift(); };
const spend = (S, c, back) => { pay(S, c, back ? 1 : -1); const d = stack(S).at(-1).d; for (const k in c) d[k] = (d[k] || 0) + (back ? c[k] : -c[k]); };
export const undoCount = S => stack(S).length;
const KEEP = new Set(['collect', 'junk', 'loot', 'order', 'swap', 'claim', 'tox', 'paint', 'relevo', 'place', 'move', 'undo', 'mail', 'guia', 'cast', 'reel', 'mix', 'album', 'visita', 'cavar', 'subcol']);
export const worth = d => { const o = { ...D[d.t].c }; for (let l = 1; l < (d.L || 1); l++) for (const [k, v] of Object.entries(decoUp(d.t, l))) o[k] = (o[k] || 0) + v; return o; }; // remover devolve a peça e as evoluções dela
// O que a cidade recebe ao tirar a peça. A do começo (ou herdada do dono anterior) não devolve o preço dela: devolve só as evoluções pagas por quem está aqui.
// Peça que veio da mochila (fabricada, troféu) volta para a mochila sempre: ela é a própria peça, não saldo.
export const volta = (S, d) => { const o = {}, soma = c => { for (const [k, v] of Object.entries(c)) o[k] = (o[k] || 0) + v; }, c = D[d.t].c;
  soma(d.id < daCasa(S).u ? Object.fromEntries(Object.entries(c).filter(([k]) => k.startsWith('i_'))) : c); for (let l = Math.max(1, d.h || 1); l < (d.L || 1); l++) soma(decoUp(d.t, l)); return o; };
// Cidade que mudou de dono: tudo o que está no mapa foi pago por outra pessoa. O dono novo usa e muda de lugar à vontade, mas tirar não vira saldo
// (senão vender a NFT para si mesmo renderia o saldo inicial de novo a cada troca). O que ele comprar daqui em diante devolve normalmente.
export function herda(S) { undos.delete(S); /* e nada para desfazer: senão o dono novo receberia de volta o que o antigo gastou */ const l = a => a.reduce((o, v, i) => { if (v) o.push(i); return o; }, []); S.casa = { u: S.uid, r: l(S.road), c: l(S.canal) }; for (const d of S.deco) d.h = d.L || 1; delete S.racao; }
// Ração: bicho que sai do mapa deixa anotado quanto tinha no pote, e o próximo do mesmo tipo chega com isso. Tirar e pôr de novo não enche o pote de graça.
const pote = (S, d) => { if (!PETS[d.t]) return; const l = (S.racao ||= {})[d.t] ||= []; l.push(Math.max(0, d.f || 0)); if (l.length > PET_MAX) l.shift(); };
const doPote = (S, t) => { const l = S.racao?.[t]; return l?.length ? l.pop() : PETS[t].max; };
const tally = S => { S.st.mix = Math.max(S.st.mix || 0, mixes(S).length ? 1 : 0); S.st.set = Math.max(S.st.set || 0, sets(S).length); }; // para as missões
const refund = S => { const g = G.prune(S); for (const d of g) { spend(S, volta(S, d), 1); pote(S, d); } return g.length; };
const escort = S => S.grubz.find(g => g.place === 'escolta' && g.here !== false);

const OPS = {
  collect(S, { id }) { const b = bld(S, id), v = Math.floor(b.acc); if (v < 1) return { gain: {} }; b.acc -= v; stat(S, 'collect'); return { gain: add(S, { [B[b.t].makes]: v }) }; },
  harvest(S, { id }, now) { const d = dec(S, id); if (!d.crop) no('Isso não se colhe'); if (cropLeft(S, d, now) > 0) no('Ainda não amadureceu'); const c = d.crop, k = Object.keys(CROPS); stat(S, 'harvest'); d.crop = k[(k.indexOf(c) + 1) % k.length]; d.at = now; return { gain: add(S, CROPS[c].y), crop: c }; },
  // troca: 1 paga em $GRUBZ o recurso que falta.
  up(S, { id, troca }, now) { const b = bld(S, id), why = G.whyUpgrade(S, b), c = upCost(b.t, b.L); if (why) no(why); bill(S, troca ? completa(S, c) : c); const t = PACE.obra[b.L - 1] * 1000 * (1 - .08 * G.tec(S, 'obra')); b.up = { end: now + t, total: t }; },
  skip(S, { id }, now, ev) { const b = bld(S, id); if (!b.up) no('Não está em obra'); const s = Math.max(0, (b.up.end - now) / 1000), c = { grub: skipCost(s, b.L) }; if (!afford(S, c)) no('Falta $GRUBZ'); rush(S, now, s); pay(S, c); stat(S, 'speed'); done(S, b, ev); },
  buy(S, { i, w }, now, ev) {
    const it = PACE.shop.find(s => s.id === i) || no('Item inválido'), wk = S.b.filter(b => b.up), b = wk.find(b => b.id === w) || wk[0]; const preco = shopCost(S, it, b); if (it.cut && !b) no('Nenhuma obra em andamento'); if (S.res.grub < preco) no('Falta $GRUBZ');
    if (it.cut) rush(S, now, Math.min(it.cut, Math.max(0, (b.up.end - now) / 1000))); S.res.grub -= preco; if (it.cut) { b.up.end -= it.cut * 1000; stat(S, 'speed'); if (b.up.end <= now) done(S, b, ev); } if (i === 'adubo') for (const d of S.deco) if (d.crop) d.at = 0; if (i === 'hora') S.overtime = Math.max(now, S.overtime) + PACE.over * 1000; return { n: it.n };
  },
  // ---- mapa ----
  build(S, { t, x, z }) { if (!has(B, t) || !int(x, 0, N) || !int(z, 0, N)) no('Prédio inválido'); const n = S.b.filter(b => b.t === t).length; if (n >= B[t].max) no('Limite atingido'); const why = G.whyBuilding(S, t, x, z); if (why) no(why); bill(S, buildCost(t, n)); const b = { id: S.uid++, t, x, z, r: G.facing(S, t, x, z), L: 1, acc: 0 }; S.b.push(b); stat(S, 'build'); return { b }; },
  place(S, { t, x, z, s }, now) {
    if (!has(D, t)) no('Peça inválida'); const f = fit(S, t, x, z, s); if (S.deco.length >= 2500) no('A cidade está cheia de cosméticos'); if (PETS[t] && S.deco.filter(d => PETS[d.t]).length >= PET_MAX) no(`Máximo de ${PET_MAX} bichos por ilha`); if (!afford(S, D[t].c)) no(D[t].c.grub ? 'Faltam recursos' : 'Acabou na mochila'); snap(S); spend(S, D[t].c);
    const d = { id: S.uid++, t, x, z, s: f.s }; if (D[t].farm) { d.crop = 'cogu'; d.at = now; } if (PETS[t]) { d.f = doPote(S, t); d.pt = now + PACE.pet * 1000; stat(S, 'pet'); } S.deco.push(d); stat(S, 'deco'); tally(S); return { d };
  },
  move(S, { b: isB, id, x, z, s }) {
    if (isB) { const b = bld(S, id); if (!int(x, 0, N) || !int(z, 0, N)) no('Lugar inválido'); const why = G.whyBuilding(S, b.t, x, z, b.id); if (why) no(why); snap(S); b.x = x; b.z = z; b.r = G.facing(S, b.t, x, z); stat(S, 'move'); }
    else { const d = dec(S, id), f = fit(S, d.t, x, z, s, d.id); snap(S); Object.assign(d, { x, z, s: f.s }); tally(S); }
    return { gone: refund(S) };
  },
  // Rua, córrego e borracha. id identifica o traço: um traço inteiro se desfaz de uma vez.
  paint(S, { k, v = 1, path, id }) {
    if (!['road', 'canal', 'erase'].includes(k) || !int(v, 1, 4) || !Array.isArray(path) || path.length > 200 || !path.every(p => Array.isArray(p) && int(p[0], 0, N - 1) && int(p[1], 0, N - 1)) || !int(id, 0, 1e9)) no('Traço inválido'); if (k === 'canal' && S.rank < VENOM[v].rank) no(`Exige ${TOX[VENOM[v].rank][1]}`);
    const ch = [], neu = []; let why = null;
    for (const [x, z] of path) { const i = G.id(x, z);
      if (k === 'erase') { if (!G.open(S, x, z)) continue; const o = G.lotDeco(S, x, z) || S.deco.find(d => d.x === x && d.z === z); if (!o && !S.road[i] && !S.canal[i]) continue; snap(S, id); const C = daCasa(S); if (o) { S.deco = S.deco.filter(d => d !== o); spend(S, volta(S, o), 1); pote(S, o); } else if (S.road[i]) { S.road[i] = 0; if (!gratis(C.r, i)) spend(S, ROAD_COST, 1); } else { const c = canalCost(S.canal[i]); S.canal[i] = 0; if (!gratis(C.c, i)) spend(S, c, 1); else if (C.v?.[i]) { spend(S, { grub: VENOM[C.v[i]].c }, 1); delete C.v[i]; } } ch.push([x, z]); continue; }
      const re = k === 'canal' && S.canal[i], w = k === 'road' ? G.whyRoad(S, x, z) : G.whyCanal(S, x, z, v), c = k === 'road' ? ROAD_COST : re ? { grub: VENOM[v].c } : canalCost(v);
      if (w) { if (!w.startsWith('Já')) why = w; continue; } if (!afford(S, c)) { why = 'Faltam $GRUBZ ou Sucata'; break; } snap(S, id); spend(S, c); S[k][i] = k === 'road' ? 1 : v; ch.push([x, z]); const C = daCasa(S); if (!re) { neu.push([x, z]); gratis(k === 'road' ? C.r : C.c, i); /* acabou de ser paga: não é da casa */ } else if (C.c.includes(i)) (C.v ||= {})[i] = v; if (k === 'road') stat(S, 'road'); else if (v > 1) stat(S, 'venom'); }
    let gone = 0; if (ch.length) { gone = refund(S); if (k === 'canal') tally(S); const fl = G.flow(S); S.st.cascata = Math.max(S.st.cascata || 0, G.cascades(S, fl).length); S.canal0 ??= fresh().canal.reduce((a, b) => a + !!b, 0); S.st.canal = Math.max(S.st.canal || 0, S.canal.reduce((a, c, i) => a + (c && fl.dist[i] >= 0 ? 1 : 0), 0) - S.canal0); } return { ch, neu, why, gone };
  },
  // Relevo: up e down mexem um degrau, flat leva ao nível h. Prédio sobe inteiro, com o lote. Quem esbarra numa rampa tenta de novo depois dos vizinhos.
  relevo(S, { m, h = 0, path, id }) {
    if (!['up', 'down', 'flat'].includes(m) || !int(h, 0, AMAX) || !Array.isArray(path) || path.length > 200 || !path.every(p => Array.isArray(p) && int(p[0], 0, N - 1) && int(p[1], 0, N - 1)) || !int(id, 0, 1e9)) no('Traço inválido');
    const ch = [], ok = new Set(); let why = null, todo = path, broke = 0;
    for (let n = -1; todo.length && n !== todo.length && !broke;) { n = todo.length; why = null; const left = [];
      for (const [x, z] of todo) { if (ok.has(G.id(x, z))) continue; const lot = G.lotOf(S, x, z), was = G.alt(S, x, z), to = m === 'flat' ? h : was + (m === 'up' ? 1 : -1); if (to === was) continue;
        const w = G.whyAlt(S, lot, to); if (w) { why = w; left.push([x, z]); continue; } const k = lot.length * Math.abs(to - was), c = { grub: ALT_COST.grub * k, sucata: ALT_COST.sucata * k }; if (!afford(S, c)) { why = 'Faltam $GRUBZ ou Sucata'; broke = 1; break; }
        snap(S, id); spend(S, c); for (const [a, b] of lot) { const i = G.id(a, b); S.alt[i] = to; ok.add(i); ch.push([a, b]); } if (to > was) stat(S, 'alt', k); } todo = left; }
    let gone = 0; if (ch.length) { gone = refund(S); tally(S); S.st.cascata = Math.max(S.st.cascata || 0, G.cascades(S).length); } return { ch, why, gone };
  },
  undo(S) {
    const u = stack(S), s = u.at(-1); if (!s) no('Nada para desfazer'); for (const k in s.d) if ((S.res[k] || 0) - s.d[k] < 0) no('Você já gastou o que essa ação devolveu'); u.pop();
    // Volta o mapa, não o relógio: ração de bicho e canteiro continuam como estão agora. Senão desfazer devolveria a ração já comida.
    // Bicho que volta ao mapa pega o pote que deixou ao sair; bicho que sai com o desfazer deixa o dele anotado.
    const vivo = new Map(S.deco.map(d => [d.id, d])); let bs, deco; [S.road, S.canal, bs, deco, S.alt, S.casa] = JSON.parse(s.s);
    S.deco = deco.map(d => { const v = vivo.get(d.id); if (v) { for (const k of ['f', 'pt', 'crop', 'at']) { if (k in v) d[k] = v[k]; else delete d[k]; } vivo.delete(d.id); } else if (PETS[d.t]) d.f = Math.min(d.f, doPote(S, d.t)); return d; }); for (const v of vivo.values()) pote(S, v);
    for (const [i, x, z, r] of bs) { const b = S.b.find(b => b.id === i); if (b) Object.assign(b, { x, z, r }); } for (const k in s.d) S.res[k] = (S.res[k] || 0) - s.d[k];
  },
  // ---- ilha ----
  parcel(S, { i }) { if (S.parcels[i] !== 0 || !int(i, 0, PN * PN - 1)) no('Este terreno não é uma ruína'); bill(S, PARCEL_COST); S.parcels[i] = 1; stat(S, 'parcel'); },
  land(S, { i, bio }) { if (!int(i, 0, PN * PN - 1) || !int(bio, 0, BIOME.length - 1)) no('Terreno inválido'); const why = G.whyLand(S, i); if (why) no(why); bill(S, G.landPrice(S)); S.canal0 ??= fresh().canal.reduce((a, b) => a + !!b, 0); const C = daCasa(S), era = S.canal.slice(); S.canal0 += G.raise(S, i, bio); S.canal.forEach((v, j) => { if (v && !era[j]) C.c.push(j); }); for (const d of G.prune(S)) { pay(S, volta(S, d), 1); pote(S, d); } stat(S, 'land'); },
  // ---- segunda leva: misturas, fachadas, bichos, clima e pesca ----
  mix(S, { k }) { if (!has(MIX, k)) no('Mistura inválida'); if (S.mix.includes(k)) no('Já está no Caderno'); if (!mixes(S).some(m => m.k === k)) no('Junte os dois venenos primeiro'); S.mix.push(k); return { gain: add(S, mixPay(S.mix.length)) }; },
  skin(S, { id, f }) { const b = bld(S, id); if (f === null) { b.f = null; return { b }; } if (!has(SKINS, f)) no('Fachada inválida'); if (f === 'lenda' && (b.t !== 'sede' || !S.lenda && S.no !== undefined)) no('Só na Sede de um BlowFly lendário'); if (!b.fs?.includes(f)) { bill(S, SKINS[f].c); (b.fs ||= []).push(f); stat(S, 'fachada'); } b.f = f; return { b }; },
  feed(S, { id }) { const d = dec(S, id), p = PETS[d.t] || no('Isso não come'); if (d.f >= p.max) no('Está de barriga cheia'); bill(S, petFood(S, G.hqLevel(S))); d.f = p.max; return { d }; },
  sign(S, { id, a, b }) { const d = dec(S, id); if (d.t !== 'letreiro' || !int(a, 0, LETRA[0].length - 1) || !int(b, 0, LETRA[1].length - 1)) no('Frase inválida'); d.tx = [a, b]; return { d }; },
  visita(S) { if (!S.clima.v) no('Ela já foi embora'); S.clima.v = 0; stat(S, 'visita'); return { gain: add(S, visitaPay(G.hqLevel(S))) }; },
  cast(S, a, now) { if (!S.deco.some(d => d.t === 'pier')) no('Construa um Píer primeiro'); const e = castP(S.pesca, now, S.sea, !!S.tide.on); if (e) no(e); return { k: S.pesca.on.k }; },
  reel(S, { q }, now) { if (!int(q, 0, 3)) no('Puxão inválido'); if (!S.pesca.on) no('Jogue a linha primeiro'); const r = reelP(S.pesca, now, q); if (!r) return { lost: 1 }; stat(S, 'peixe'); return { ...r, gain: add(S, fishPay(r.k, G.hqLevel(S), r.first, q)) }; },
  album(S, { v }) { if (!int(v, 1, 4) || !trio(S.pesca, v)) no('Faltam peixes deste mar'); if (S.pesca.pr.includes(v)) no('Prêmio já recebido'); S.pesca.pr.push(v); return { gain: add(S, { ...TRIO }) }; },
  // ---- subsolo ----
  cavar(S, { f, x, z }, now) { if (!int(f, 0, 2) || !int(x, 0, sub.CN - 1) || !int(z, 0, sub.CN - 1)) no('Lugar inválido'); const C = cave(S), why = sub.whyDig(C, f, x, z, now); if (why) no(why); const r = sub.dig(C, f, x, z, now); stat(S, 'cava'); return { ...r, gain: add(S, sub.digPay(r.v, f)) }; },
  erguer(S, { f, k, x, z }, now) { const C = cave(S); if (!has(sub.SUB, k) || !int(f, 0, 2) || !int(x, 0, sub.CN - 1) || !int(z, 0, sub.CN - 1)) no('Construção inválida'); const why = sub.whyBuild(C, f, k, x, z); if (why) no(why); bill(S, sub.SUB[k].c); bank(S, C, f, now); const s = { id: C.uid++, k, f, x, z, L: 1, t: now }; C.st.push(s); stat(S, 'sub'); return { s }; },
  submais(S, { id }, now) { const C = cave(S), s = C.st.find(s => s.id === id) || no('Construção não encontrada'); if (s.k === 'lanterna' || s.L >= sub.STMAX) no('Nível máximo'); bill(S, sub.subUp(s.k, s.L)); const g = take1(S, C, s, now); s.L++; return { s, gain: g }; },
  subtira(S, { id }) { const C = cave(S), i = C.st.findIndex(s => s.id === id); if (i < 0) no('Construção não encontrada'); C.st.splice(i, 1); },
  subcol(S, { id }, now) { const C = cave(S), g = {}; for (const s of C.st) if (id === undefined || s.id === id) for (const [k, v] of Object.entries(take1(S, C, s, now))) g[k] = (g[k] || 0) + v; return { gain: g }; },
  fossil(S) { const C = cave(S); if (C.fo.length < sub.FOSSEIS.length) no('Ainda faltam fósseis'); if (C.pr) no('Prêmio já recebido'); C.pr = 1; return { gain: add(S, { i_fossil: 1, perola: 3 }) }; },
  sea(S, { v }) { if (!int(v, 1, 4)) no('Cor inválida'); if (!S.seas.includes(v)) { if (S.rank < VENOM[v].rank) no(`Exige ${TOX[VENOM[v].rank][1]}`); bill(S, { grub: SEA_COST }); S.seas.push(v); stat(S, 'sea'); } S.sea = v; },
  tox(S) { if (G.toxRank(G.toxicity(S).v) <= S.rank) no('Ainda falta Toxicidade'); S.rank++; return { gain: add(S, toxPay(S.rank)) }; },
  door(S, { v }) { S.door = v ? 1 : 0; },
  mail(S) { const m = S.mail || []; S.mail = []; return { mail: m }; },
  // ---- oficina, encomendas e guia ----
  craft(S, { t }, now) { const d = has(D, t) && D[t]; if (!d?.craft) no('Receita inválida'); if (S.craft) no('Oficina ocupada'); if (S.rank < d.rank) no(`Exige ${TOX[d.rank][1]}`); bill(S, d.craft); const ms = d.s * 1000 * PACE.craft; S.craft = { t, end: now + ms, total: ms }; },
  tec(S, { t }) { if (!has(TEC, t)) no('Upgrade inválido'); const l = G.tec(S, t); if (l >= TMAX) no('Nível máximo'); bill(S, tecCost(t, l)); S.tec[t] = l + 1; stat(S, 'tec'); return { l: l + 1 }; },
  dup(S, { id }) { const d = dec(S, id), L = d.L || 1; if (L >= DMAX || D[d.t].farm) no('Nível máximo'); bill(S, decoUp(d.t, L)); d.L = L + 1; stat(S, 'dup'); return { d }; },
  order(S, { i }, now) { const o = ord(S, i, now); if (!afford(S, o.need)) no('Faltam recursos'); pay(S, o.need); stat(S, 'order'); S.orders[i] = { ...order(S), at: now + PACE.order * 1000 }; return { gain: add(S, { grub: o.pay }), w: o.w }; },
  swap(S, { i }, now) { ord(S, i, now); S.orders[i] = { ...order(S), at: now + PACE.swap * 1000 }; },
  claim(S) { const m = MISSIONS[S.mi] || no('Guia completo'), [a, b] = m.p(S); if (a < b) no('Ainda não terminou'); S.mi++; return { gain: add(S, m.r) }; },
  // Tutorial: um prêmio por passo, uma vez por cidade. Pular entrega o que faltava, para ninguém ser obrigado a repetir.
  guia(S, { i, skip }) {
    const q = S.tut; if (!q || q.i >= BLOW.length) no('Tutorial concluído'); if (i !== q.i) no('Este passo já passou'); if (skip) { const g = sum(BLOW.slice(q.i).map(s => s.r)); q.i = BLOW.length; return { gain: add(S, g), end: 1 }; }
    const s = BLOW[q.i], [a, b] = s.p(S); if (a < b) no('Ainda não terminou'); q.i++; return { gain: add(S, { ...s.r }), end: q.i >= BLOW.length };
  },
  // Lixo do córrego: o servidor conta quantos podem existir, porque a boia em si é só física na tela.
  junk(S, { auto }) {
    if (S.junk.n < 1) return { gain: null }; S.junk.n--; const m = 1 + .3 * G.tec(S, 'ima'), L = G.hqLevel(S), k = stat(S, 'junk'); if (auto) return { gain: add(S, { sucata: Math.round(8 * m), grub: 1 }) };
    return { gain: add(S, { grub: 1 + L, sucata: Math.round((12 + L * 3) * m), gosma: Math.round(6 * m), ...(rng(k * 31 + S.uid)() < .2 ? { muta: 1 } : {}) }) };
  },
  // ---- maré e voo ----
  loot(S, { id }) { const g = take(S, id) || no('Alguém já pegou'); stat(S, 'loot'); return { gain: add(S, g.r), k: g.l.k }; },
  tideHour(S, { h }, now) { if (PACE.id === 'demo') no('No demo a maré tem hora fixa'); if (!int(h, 0, 11)) no('Hora inválida'); if (S.tide.on) no('Espere a maré baixar'); S.tide.h = h; S.tide.at = nextAt(h, Math.max(now, (S.tide.last || 0) + PACE.tide.every * 500)); },
  fly(S, { k }, now) { const f = typeof k === 'string' && flight(k) || no('Voo inválido'); if (k === 'mare' && (!S.tide.on || S.tide.on.won)) no('A criatura não está na costa'); if (f.camp !== undefined) { const why = whyCamp(S, f.camp, f.hard); if (why) no(why); } if (f.day !== undefined) { if (f.day !== Math.floor(now / DAY)) no('Este contrato já venceu'); if (S.dia?.d === f.day && S.dia.l.includes(f.j)) no('Contrato já cumprido'); } if (f.ralo) { let q = S; if (String(S.fly?.k)[0] === 'r') { q = { ...S, ralo: JSON.parse(JSON.stringify(S.ralo)) }; ralo.cai(q.ralo); } const why = ralo.whyRalo(q, f.ralo.i, f.ralo.a); if (why) no(why); } if (S.fly) largou(S); S.fly = { k, at: now }; },
  drop(S, { quit }) { return S.fly ? largou(S, quit) : {}; },
  muta(S, { id }) { if (!ralo.escolhe(S.ralo, id)) no('Mutação inválida'); },
  // Vitória: precisa de um voo aberto, tempo possível e fôlego. O combate em si acontece no navegador.
  won(S, { stars, med }, now) {
    const o = S.fly?.k ? S.fly : no('Nenhum voo aberto'), f = flight(o.k), el = (now - o.at) / 1000; if (el < voaMin(f)) no('Voo rápido demais'); S.fly = null; S.tent = null; if (el > f.time * (f.ralo ? 1.5 : 1) + FOLGA) no('Este voo já venceu');
    if (f.ralo) {
      // Andar que já pagou nesta descida (quem cai volta ao abrigo e desce de novo) e o Sem Fundo são repetição: entram no teto do dia.
      let g = ralo.raloPay(f.ralo), k = escort(S)?.role === 0 ? 1.25 : 1, low = false; const R = S.ralo, fundo = f.ralo.i === ralo.FUNDO, pago = R.pg?.[0] === f.ralo.i && f.ralo.a < R.pg[1];
      if ((fundo || pago) && !repete(S, now)) { g = {}; low = true; } else if (fundo) { if (S.folego.n > 0) S.folego.n--; else { k *= .25; low = true; } } else if (!pago) R.pg = [f.ralo.i, f.ralo.a + 1];
      for (const r in g) if (r !== 'perola') g[r] = Math.max(1, Math.round(g[r] * k)); const e = ralo.desce(S.ralo, f.ralo); if (e.fim !== undefined) { g.perola = (g.perola || 0) + 3; if (e.peca) g['i_' + e.peca] = 1; } stat(S, 'ralo'); return { gain: add(S, g), low, ralo: e }; }
    if (o.k === 'mare') { const g = repel(S, now) || no('A criatura já tinha ido embora'); stat(S, 'mare'); return { gain: add(S, g) }; }
    // A 3ª estrela pede 30% do prazo sobrando e o desafio Relâmpago pede 60% (fly.js e campaign.js). Isso o relógio do servidor confere, com a mesma folga de 90 s do prazo do voo.
    const st = Math.min(int(stars, 1, 3) ? stars : 1, el <= f.time * .7 + FOLGA ? 3 : 2), i = f.camp, L = f.hard ? S.pes ||= [] : S.camp, first = i !== undefined && i === L.length; let g, k = 1; if (f.des === 'rapido' && el > f.time * .4 + FOLGA) med = 0;
    if (f.day !== undefined) { if (S.dia?.d !== f.day) S.dia = { d: f.day, l: [] }; S.dia.l.push(f.j); stat(S, 'dia'); g = dailyPay(G.hqLevel(S), f.j); }
    else
    if (first) { g = campPay(i); if (f.hard) { for (const r in g) if (r.startsWith('i_')) delete g[r]; g.perola = i % 10 === 9 ? 3 : 1; } stat(S, 'camp'); } else { g = i === undefined ? f.pay() : Object.fromEntries(Object.entries(campPay(i)).filter(([r]) => !r.startsWith('i_')).map(([r, v]) => [r, Math.ceil(v * .3)])); if (!repete(S, now)) { g = {}; k = .25; } else if (S.folego.n > 0) S.folego.n--; else k = .25; if (i === undefined) stat(S, o.k); }
    if (i !== undefined) { if (st === 3 && (L[i] || 0) < 3) g.perola = (g.perola || 0) + 1; L[i] = Math.max(L[i] || 0, st); }
    if (escort(S)?.role === 0) k *= 1.25; for (const r in g) if (!r.startsWith('i_') && r !== 'perola') g[r] = Math.max(1, Math.round(g[r] * k));
    let des = 0; if (med && f.des && !(S.med ||= []).includes(i)) { S.med.push(i); des = 1; for (const [r, v] of Object.entries(desPay(i))) g[r] = (g[r] || 0) + v; if (S.med.filter(q => (q / 10 | 0) === (i / 10 | 0)).length === 10) { des = 2; g.perola = (g.perola || 0) + 3; } stat(S, 'des'); } return { gain: add(S, g), low: k < .5, first, camp: i, des };
  },
};
// O servidor não vê o combate. O que ele pode conferir é o relógio e a conta do dia.
// Tempo: nenhum voo acaba em menos de 3% do prazo dele, nem em menos de 4 s por ato. Medido com o piloto automático de test/piloto.js, cidade no nível 10,
// sem tomar dano e, no Ralo, com todas as mutações: em 441 voos, o mais rápido levou 4,5% do prazo (20 s de 446) e a metade levou 15%.
// Um piso de 10% recusaria 52 dessas vitórias; o de 3% só as 2 que o mínimo por ato já recusava por 1 s (c11 e entrega, em tempo de jogo; o relógio
// do servidor ainda conta a decolagem). Quem segura o abuso é o teto, não o relógio.
// Teto: só os primeiros REPETE voos repetidos do dia pagam; depois disso valem as estrelas e nada mais. FOLGA: segundos de tolerância para abertura, cena e rede.
export const VOO_MIN = .03, REPETE = 40, FOLGA = 90;
export const voaMin = f => Math.max(f.min, Math.ceil(f.time * VOO_MIN));
function repete(S, now) { if (S.antes) return true; /* demonstração sem carteira: sem limite, e o saldo lá é de mentira (farto.js) */ const d = Math.floor(now / DAY); if (S.rep?.d !== d) S.rep = { d, n: 0 }; if (S.rep.n >= REPETE) return false; S.rep.n++; return true; }
// Voo perdido ou abandonado. No Ralo custa uma casca. Duas derrotas seguidas na mesma missão chamam a ajuda do Ranço (fly.js).
function largou(S, quit) { const k = S.fly.k; S.fly = null; if (!quit) S.tent = { k, n: S.tent?.k === k ? S.tent.n + 1 : 1 }; return typeof k === 'string' && k[0] === 'r' && S.ralo ? { queda: ralo.cai(S.ralo) } : {}; }
const cave = S => S.sub || no(`Exige Sede nível ${sub.SEDE_SUB}`);
const take1 = (S, C, s, now) => { const r = sub.SUB[s.k].res, v = sub.ready(C, s, now); if (!r || v < 1) return {}; s.t = now; return add(S, { [r]: v }); };
// Antes de uma lanterna nova, guarda o que já rendeu: o bônus só vale dali em diante.
const bank = (S, C, f, now) => { for (const s of C.st) if (s.f === f) take1(S, C, s, now); };
const ord = (S, i, now) => { const o = int(i, 0, S.orders.length - 1) && S.orders[i] || no('Encomenda inválida'); if (o.at > now) no('A encomenda ainda não chegou'); return o; };
function fit(S, t, x, z, s, ignore) { if (!int(x, 0, N - 1) || !int(z, 0, N - 1) || !int(s, 0, 3)) no('Lugar inválido'); const [a, b] = G.SIDE[s], f = G.fitDeco(S, t, x, z, a, b, ignore); if (!f.ok) no(f.why); if (f.s !== s && ['calcada', 'margem'].includes(D[t].fit)) no('Lugar ocupado'); return f; }

export function cityAct(S, op, args, now) {
  if (!has(OPS, op)) no('Ação inválida'); if (args !== undefined && (args === null || typeof args !== 'object')) no('Dados inválidos'); const ev = advance(S, now); const r = OPS[op](S, args || {}, Math.max(now, S.t), ev) || {}; if (!KEEP.has(op)) undos.delete(S); return { ...r, ev };
}
// Impressão digital do mapa: se a do navegador e a do servidor forem iguais, não é preciso mandar o mapa inteiro.
export function mapHash(S) { let h = 2166136261; const m = v => { h = Math.imul(h ^ v, 16777619); }; for (const a of [S.road, S.canal, S.parcels, S.bio, G.alts(S)]) for (const v of a) m(v + 1); for (const d of S.deco) { m(d.id); m(d.x * 64 + d.z); m(d.s * 8 + (d.L || 1)); if (d.tx) m(d.tx[0] * 16 + d.tx[1] + 1); } for (const b of S.b) { m(b.id); m(b.x * 64 + b.z); m(b.r); } return h >>> 0; }
export function light(S) { const { road, canal, alt, deco, parcels, bio, grubz, hive, vila, vizi, casa, ...o } = S; return o; }
