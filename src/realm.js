// Reino: contas, Grubz, enxames e baú. Roda igual no servidor e na demonstração offline.
// Quem chama informa `who` = { acc, flies: [números], grubz: [{ id, no, job? }] }, já conferido na rede.
import { fresh } from './state.js';
import { traits, JOBS } from './traits.js';
import { TERR, WCAP, ROLE, FRONT, SELOS, TURNS, CAP, SWARM, EXPED_MAX, INTERNS, GIFTS, level, nextXp, power, strike } from './roles.js';
import { PACE } from './pace.js';
import { GRUB, COMODO, CMAX, trainCap, comodoCost, trainCost, bicoPay, internPay, xpGain, newToca, sum } from './guide.js';
import { newPesca, castP, reelP, fishToca, trio, TRIO_TOCA, tocaSea } from './extra.js';
import * as sub from './cave.js';
import { warTick, warView } from './war.js';
import { conta, degrau, recebe, tempView, PTS, PTS_TOCA } from './season.js';
import { vende, preco, liquido, prazo, ANUNCIOS, COMPRAS, FAIXA } from './market.js';
import * as lendas from './lendas.js';
import { D } from './data.js';
import { CONTOS, contoPay, novo, comeca, passo } from './conto.js';
import { ajustes } from './ajuste.js';
import { ENFEITES, FESTA_XP, festaCost, festaSelos, festaFalta, monuCost } from './lar.js';
import { style, hqLevel } from './grid.js';
import { vila } from './vila.js';
import { Rule, advance, cityAct, mapHash, light, herda } from './city.js';
export { Rule };
const no = m => { throw new Rule(m); };
const PRIMEIRO = 3; // segundos do primeiro bico, estágio e turno: o tutorial nunca espera um Grub voltar
export const newDb = () => ({ acc: {}, grub: {}, city: {}, swarm: {}, mkt: {}, ilha: {}, chat: {}, meta: { x: { seq: 0 } } });
const touch = (db, k, i) => { (db.dirty ||= new Set()).add(k + ':' + i); return db[k][i]; };
const has = (o, k) => (typeof k === 'string' || Number.isInteger(k)) && Object.prototype.hasOwnProperty.call(o, k);
const LN = ['Zoinho', 'Pelanca', 'Mucilon'];
const accOf = (db, a) => { db.acc[a] ||= { selos: 0, chest: {}, swarm: null }; return touch(db, 'acc', a); };
// Toca: a casa de quem tem Grub. Saldo e cômodos são da conta; nível é da NFT.
const tocaOf = (db, who) => { if (!who.grubz.length) no('A Toca é para quem tem um Grub'); const a = accOf(db, who.acc); return a.toca ||= newToca(); };
const pays = (t, v) => { if (t.grub < v) no('Falta $GRUBZ na Toca'); t.grub -= v; }, tick1 = (t, k) => t.st[k] = (t.st[k] || 0) + 1;
// Todos os Grubz que a conta comanda: NFTs da carteira e 3 Larvas da casa por BlowFly.
export function roster(db, who, now = Date.now()) {
  const l = who.flies.flatMap(f => LN.map((n, i) => ({ id: `L${f}-${i}`, no: 4000 + f * 3 + i, n, larva: true, fly: f })));
  return [...who.grubz.map(g => ({ id: 'G' + g.id, no: g.no ?? g.id, n: g.n || `Grub #${g.id}`, job: g.job })), ...l].map(g => {
    const r = db.grub[g.id], mine = r?.acc === who.acc, xp = r?.xp || 0; // vendeu: o nível vai junto, o posto não
    return { ...g, job: g.job ?? traits(g.no).job, xp, lv: level(xp, g.larva), place: mine ? r.place : 'ninho', ref: mine ? r.ref : null, end: mine ? r.end : 0, tired: mine && r.tired > now, till: mine ? r.till : 0, mora: mine && r.mora || 0, vez: mine && r.vez || 0 };
  });
}
const row = (db, who, id) => { const r = db.grub[id]; if (!r) db.grub[id] = { acc: who.acc, xp: 0, place: 'ninho', ref: null, end: 0 }; else if (r.acc !== who.acc) Object.assign(r, { acc: who.acc, place: 'ninho', ref: null, end: 0, tired: 0, till: 0, mora: 0, vez: 0 }); return touch(db, 'grub', id); };
const mineFly = (who, f) => who.flies.includes(+f) ? +f : no('Este BlowFly não está na sua carteira');
// O Reino sabe onde cada Grub está. A cidade recebe uma cópia para desenhar e somar bônus.
export const crew = (list, fly) => list.map(g => { const [f, b] = (g.ref || '').split(':'), at = +f === fly; return { ...g, role: g.job, job: g.place === 'predio' && at ? +b : 0, here: g.place === 'ninho' && (g.larva || !g.mora || g.mora === +fly) || at && ['predio', 'escolta'].includes(g.place) }; });
// Traz a cidade até agora com a equipe certa. Chamar antes e depois de mexer em postos: assim cada trecho rende com quem estava lá.
function settle(db, who, f, now) { const c = db.city[f]; if (!c?.S?.road || c.owner !== who.acc) return null; c.S.grubz = crew(roster(db, who, now), +f); c.S.hive = seatOf(db, who.acc)?.wins || 0; c.S.vila = vi.nivel(db, +f); advance(c.S, now); return touch(db, 'city', f); }
const cityStat = (db, who, f, k) => { const c = db.city[f]; if (c?.S?.st && who.flies.includes(+f)) { c.S.st[k] = (c.S.st[k] || 0) + 1; touch(db, 'city', f); } };
const seatOf = (db, a) => { const i = db.acc[a]?.swarm; return i ? db.swarm[i] : null; };
export const month = now => new Date(now).toISOString().slice(0, 7);

// ---- temporada ----
// Prêmio em $GRUBZ vai para a cidade aberta (at) ou, sem ela, para a Toca ou a primeira cidade da conta.
const casa = (db, who, at) => { const meu = f => db.city[f]?.owner === who.acc && db.city[f].S?.res, f = +at; if (who.flies.includes(f) && meu(f)) return f; if (who.grubz.length) return 'toca'; return who.flies.find(meu) ?? null; };
function paga(db, who, r, at) {
  const { selo = 0, grub = 0, ...i } = r, a = accOf(db, who.acc), f = grub ? casa(db, who, at) : null; if (grub && f === null) no('Abra a sua cidade primeiro'); a.selos += selo; for (const k in i) a.chest[k.slice(2)] = (a.chest[k.slice(2)] || 0) + i[k];
  if (grub) { if (f === 'toca') tocaOf(db, who).grub += grub; else { db.city[f].S.res.grub += grub; touch(db, 'city', f); } } return f;
}
function season(db, who, now) {
  if (!who.flies.length && !who.grubz.length) return null; const a = db.acc[who.acc], src = who.flies.filter(f => db.city[f]?.owner === who.acc && db.city[f].S?.st).map(f => ['f' + f, db.city[f].S.st, PTS]); if (who.grubz.length && a?.toca) src.push(['toca', a.toca.st, PTS_TOCA]);
  if (!src.length && !a?.temp && !who.grubz.length) return null; const b = a || accOf(db, who.acc), was = JSON.stringify(b.temp), old = conta(b, now, src); if (old && degrau(old) > old.got) { const r = recebe(old); if (r.grub && casa(db, who) === null) delete r.grub; paga(db, who, r); b.tfim = { k: old.k, r }; } // virou o mês: o que faltava receber cai sozinho
  if (JSON.stringify(b.temp) !== was) touch(db, 'acc', who.acc); return b.temp;
}
// ---- mercado ----
const peca = (db, l) => { // devolve a peça para onde ela saiu
  if (l.fly) { const c = db.city[l.fly]; if (c?.S?.res) { c.S.res['i_' + l.t] = (c.S.res['i_' + l.t] || 0) + 1; touch(db, 'city', l.fly); } } else if (l.acc !== 'sim') { const a = accOf(db, l.acc); a.chest[l.t] = (a.chest[l.t] || 0) + 1; } tira(db, l.id); };
const tira = (db, i) => { touch(db, 'mkt', i); delete db.mkt[i]; };
function vendida(db, l, now, quem) {
  const v = liquido(l.p); if (l.acc !== 'sim') { const a = accOf(db, l.acc); if (l.fly) give(db, l.fly, { grub: v }, { k: 'venda', n: quem, t: l.t }); else if (a.toca) a.toca.grub += v; else if (l.para && db.city[l.para]?.owner === l.acc) give(db, l.para, { grub: v }, { k: 'venda', n: quem, t: l.t }); (a.vend ||= []).unshift({ t: l.t, v, at: now }); a.vend.length = Math.min(5, a.vend.length); } tira(db, l.id); }
export function mktTick(db, now) {
  db.mkt ||= {}; for (const l of Object.values(db.mkt)) { if (l.fly && db.city[l.fly] && db.city[l.fly].owner !== l.acc && l.acc !== 'demo') peca(db, l); else if (now >= l.end) peca(db, l); else if (l.acc === 'demo' && now >= l.at + (l.p > preco(l.t, 1) ? 120000 : 40000)) vendida(db, l, now, 'Simulação'); }
}
// Demonstração: seis anúncios inventados, sempre marcados como simulação.
const SIMT = ['jukebox', 'concha', 'geiser', 'farol', 'estandarte', 'kraken', 'colmeia', 'reator', 'ancora'];
function simula(db, now) { const n = Object.values(db.mkt).filter(l => l.acc === 'sim').length; for (let k = n; k < 6; k++) { const i = ++db.meta.x.seq, t = SIMT[i * 5 % SIMT.length]; db.mkt[i] = { id: i, acc: 'sim', fly: 0, t, p: preco(t, i % 3), at: now, end: now + 6e5 + i % 7 * 6e4 }; } }
const banca = (db, who, now) => { const d = Math.floor(now / 864e5), a = db.acc[who.acc]; return { l: Object.values(db.mkt).sort((x, y) => x.p - y.p || x.id - y.id).slice(0, 300).map(l => ({ id: l.id, t: l.t, p: l.p, end: l.end, eu: l.acc === who.acc ? 1 : 0, o: l.acc === 'sim' ? 'Simulação' : short(l.acc) })), hoje: a?.mk?.d === d ? a.mk.n : 0, vend: a?.vend || [] }; };

const lendario = (db, who, now) => { const sim = who.acc === 'demo'; if (sim) lendas.simula(db, now); const m = lendas.mes(db, now, sim ? lendas.SIM : 0); if (m.novo) touch(db, 'meta', 'l'); return m; };
const paraIlha = (db, who, g, f, now) => { if (!g.larva && g.mora !== f && db.city[f]?.owner) vi.mudar(db, who, g.id, f, now); }; // trabalhar na cidade ocupa uma das 7 vagas da ilha
const ops = {
  me() { },
  temp(db, who, now, { at }) { const t = db.acc[who.acc]?.temp; if (!t || degrau(t) <= t.got) no('Nada para receber ainda'); if (casa(db, who, at) === null) no('Abra a sua cidade primeiro'); const r = recebe(t), f = paga(db, who, r, at); return { temp: r, onde: f }; },
  mercado(db, who, now) { if (who.acc === 'demo') simula(db, now); return { mk: banca(db, who, now) }; },
  // De onde sai a peça: da mochila da cidade (fly) ou do baú da conta. O dinheiro volta para o mesmo lugar; venda do baú paga a Toca, se houver.
  anunciar(db, who, now, { t, f, bau, at }) {
    if (!vende(t)) no('Esta peça não pode ser vendida'); if (!Number.isInteger(f) || !(FAIXA[f] > 0)) no('Preço inválido'); if (Object.values(db.mkt).filter(l => l.acc === who.acc).length >= ANUNCIOS) no(`Máximo de ${ANUNCIOS} anúncios por conta`);
    let fly = 0, para = 0; if (bau) { const a = accOf(db, who.acc); if (!(a.chest[t] > 0)) no('Este item não está no baú'); if (!who.grubz.length) { para = casa(db, who, at); if (para === null) no('Abra a sua cidade primeiro'); } else tocaOf(db, who); a.chest[t]--; }
    else { fly = mineFly(who, at); const c = db.city[fly]; if (c?.owner !== who.acc) no('Abra a sua cidade primeiro'); if (!(c.S.res['i_' + t] > 0)) no('Esta peça não está na mochila'); c.S.res['i_' + t]--; touch(db, 'city', fly); }
    const i = ++db.meta.x.seq; touch(db, 'meta', 'x'); db.mkt[i] = { id: i, acc: who.acc, fly, para, t, p: preco(t, f), at: now, end: now + prazo() }; touch(db, 'mkt', i); return { mk: banca(db, who, now) };
  },
  retirar(db, who, now, { id }) { const l = has(db.mkt, id) && db.mkt[id]; if (!l || l.acc !== who.acc) no('Anúncio não encontrado'); peca(db, l); return { mk: banca(db, who, now) }; },
  comprar(db, who, now, { id, p, at }) {
    const l = has(db.mkt, id) && db.mkt[id], fly = mineFly(who, at), c = db.city[fly]; if (!l || l.p !== p) no('Esta peça já foi vendida'); if (l.acc === who.acc) no('Este anúncio é seu'); if (c?.owner !== who.acc) no('Abra a sua cidade primeiro');
    const a = accOf(db, who.acc), d = Math.floor(now / 864e5); if (a.mk?.d !== d) a.mk = { d, n: 0 }; if (a.mk.n >= COMPRAS) no(`Máximo de ${COMPRAS} compras por dia`); if (c.S.res.grub < l.p) no('Falta $GRUBZ'); a.mk.n++; c.S.res.grub -= l.p; vendida(db, l, now, short(who.acc)); c.S.res['i_' + l.t] = (c.S.res['i_' + l.t] || 0) + 1; touch(db, 'city', fly); if (who.acc === 'demo') simula(db, now);
    return { mk: banca(db, who, now), comprou: l.t };
  },
  // Peças lendárias (lendas.js). A compra confere o preço que a pessoa viu: se subiu, nada é cobrado.
  lendas(db, who, now) { const m = lendario(db, who, now); return { le: lendas.lendaView(m, now) }; },
  lenda(db, who, now, { p, at }) {
    const fly = mineFly(who, at), c = db.city[fly]; if (c?.owner !== who.acc) no('Abra a sua cidade primeiro'); const m = lendario(db, who, now), v = lendas.preco(m.o, now), why = lendas.porque(m, who.acc, fly, c.S, v); if (why) no(why); if (!Number.isInteger(p) || p < v) no('O preço subiu. Confira o novo valor');
    c.S.res.grub -= v; c.S.res['i_' + m.t] = (c.S.res['i_' + m.t] || 0) + 1; m.r.push({ f: fly, at: now, p: v }); (c.S.leg ||= {})[m.t] = m.r.length; m.o.n++; m.o.acc.push(who.acc); touch(db, 'meta', 'l'); touch(db, 'city', fly);
    return { le: lendas.lendaView(lendario(db, who, now), now), levou: m.t, no: m.r.length, pago: v };
  },
  post(db, who, now, { id, place, ref, at }) {
    const all = roster(db, who, now), g = all.find(g => g.id === id) || no('Este Grub não está na sua carteira');
    if (['exped', 'estagio', 'bico', 'turno'].includes(g.place)) no(now < g.end ? 'Ele está fora' : 'Receba a expedição primeiro');
    const o = { place, ref: null, end: 0, till: 0, job: g.job }; for (const f of new Set([g.ref, ref].map(r => parseInt(r)))) if (who.flies.includes(f)) settle(db, who, f, now);
    if (place === 'predio') { const [f, b] = String(ref).split(':').map(Number); mineFly(who, f); if (!Number.isInteger(b) || db.city[f]?.S?.b && !db.city[f].S.b.some(q => q.id === b)) no('Prédio inválido'); paraIlha(db, who, g, f, now); o.ref = f + ':' + b; for (const q of all) if (q.id !== id && q.place === 'predio' && q.ref === o.ref) Object.assign(row(db, who, q.id), { place: 'ninho', ref: null }); }
    else if (place === 'escolta') { o.ref = String(mineFly(who, ref)); paraIlha(db, who, g, +ref, now); for (const q of all) if (q.id !== id && q.place === 'escolta' && q.ref === o.ref) Object.assign(row(db, who, q.id), { place: 'ninho', ref: null }); }
    else if (place === 'exped') { o.ref = String(mineFly(who, ref)); if (all.filter(q => q.place === 'exped' && q.ref === o.ref).length >= EXPED_MAX) no(`Máximo de ${EXPED_MAX} expedições por cidade`); paraIlha(db, who, g, +ref, now); o.end = now + PACE.exped * 1000; }
    else if (place === 'estagio') { // Grub ajuda a cidade de outra pessoa: metade do achado fica lá, e o visitante leva experiência e 1 Selo.
      const f = +ref, c = Number.isInteger(f) && db.city[f]; if (!c?.owner) no('Ninguém mora nesta cidade'); if (c.owner === who.acc) no('Estágio é na cidade dos outros'); if (g.larva) no('Larva da casa não faz estágio'); if (c.S.door === 0) no('Esta cidade não está recebendo estagiários');
      if (all.filter(q => q.place === 'estagio').length >= INTERNS) no(`Máximo de ${INTERNS} estágios por dono`); if (Object.values(db.grub).filter(r => r.place === 'estagio' && r.ref === String(f)).length >= INTERNS) no('As vagas desta cidade estão cheias'); const q = db.acc[who.acc]?.toca; o.ref = String(f); o.end = now + (q && !q.st.estagio ? PRIMEIRO : PACE.exped) * 1000; }
    else if (place === 'turno') { if (g.larva) no('Larva da casa já mora aqui'); tocaOf(db, who); Object.assign(o, vi.turno.ir(db, who, id, now)); if (!db.acc[who.acc].toca.st.turno && !all.some(q => q.place === 'turno')) o.end = now + PRIMEIRO * 1000; } // farm da ilha: o achado inteiro fica para ela
    else if (place === 'bico') { if (g.larva) no('Larva da casa não faz bico'); const t = tocaOf(db, who); if (all.filter(q => q.place === 'bico').length >= t.m.quarto) no(`O Dormitório só dá conta de ${COMODO.quarto.f(t.m.quarto)}`); o.end = now + (t.st.bico ? PACE.exped : PRIMEIRO) * 1000; }
    else if (place === 'cerco') { if (!has(FRONT, ref)) no('Frente inválida'); const s = seatOf(db, who.acc) || no('Entre em um enxame primeiro'); if (g.place !== 'cerco' && all.filter(q => q.place === 'cerco').length >= CAP) no(`Cada dono manda até ${CAP} Grubz ao Cerco`); o.ref = ref; o.till = 3; o.end = s.end; o.from = g.place === 'cerco' ? db.grub[id].from : now; } // trocar de frente não perde a vez
    else if (place === 'guerra') { const w = db.meta.w, t = +ref; if (!Number.isInteger(t) || !TERR[t]) no('Território inválido'); const s = seatOf(db, who.acc) || no('Entre em um enxame primeiro'); if (!w?.on) no('A Guerra Geral ainda não começou'); if (!w.sw[s.id]?.mem.includes(who.acc)) no('Você entra na próxima guerra'); if (g.place !== 'guerra' && all.filter(q => q.place === 'guerra').length >= WCAP) no(`Cada dono manda até ${WCAP} Grubz à guerra`); o.ref = String(t); o.end = w.fim; }
    else if (place !== 'ninho') no('Lugar inválido');
    Object.assign(row(db, who, id), o); if (place === 'predio' || place === 'escolta') cityStat(db, who, parseInt(ref), 'posto'); if (place === 'cerco' && g.place !== 'cerco') cityStat(db, who, at, 'cerco'); if (place === 'estagio' && db.acc[who.acc]?.toca) tick1(tocaOf(db, who), 'estagio');
  },
  claim(db, who, now, { id }) {
    const g = roster(db, who, now).find(g => g.id === id); if (!g || !['exped', 'estagio', 'bico', 'turno'].includes(g.place)) no('Nenhuma expedição para receber'); if (now < g.end) no('Ele ainda não voltou'); const t = who.grubz.length ? db.acc[who.acc]?.toca : null, xp = g.xp + xpGain(t?.m.academia || 0);
    if (g.place === 'bico') { const v = bicoPay(g.lv, t?.m.cozinha || 0); Object.assign(row(db, who, id), { place: 'ninho', ref: null, end: 0, xp }); const q = tocaOf(db, who); q.grub += v; tick1(q, 'bico'); return { toca: v }; }
    const f = +g.ref, r = ROLE[g.job].r(g.lv);
    if (g.place === 'turno') { const v = vi.turno.paga(g.lv), q = tocaOf(db, who), own = db.city[f]?.owner === who.acc; Object.assign(row(db, who, id), { place: 'ninho', ref: null, end: 0, xp }); q.grub += v; tick1(q, 'turno'); if (db.city[f]?.S?.res) { if (own) { for (const k in r) db.city[f].S.res[k] = (db.city[f].S.res[k] || 0) + r[k]; touch(db, 'city', f); } else give(db, f, r, { k: 'turno', n: short(who.acc) }); } vi.turno.fim(db, f); return { turno: f, toca: v, leva: r }; }
    if (g.place === 'estagio') { const c = db.city[f]; Object.assign(row(db, who, id), { place: 'ninho', ref: null, end: 0, xp }); accOf(db, who.acc).selos++; const v = t ? internPay(g.lv) : 0; if (t) t.grub += v; if (c?.owner) { for (const k in r) r[k] = Math.ceil(r[k] / 2); give(db, f, r, { k: 'estagio', n: short(who.acc) }); } return { selo: 1, fly: f, toca: v }; }
    Object.assign(row(db, who, id), { place: 'ninho', ref: null, end: 0, xp }); const c = db.city[f]; if (c?.S?.res) { for (const k in r) c.S.res[k] = (c.S.res[k] || 0) + r[k]; touch(db, 'city', f); } cityStat(db, who, f, 'exped'); return { gain: r, fly: f };
  },
  toca(db, who) { tocaOf(db, who); },
  // Tutorial do Grub. O kit fica marcado na NFT: passar o mesmo Grub por várias carteiras não gera kits novos.
  guia(db, who, now, { i, skip }) {
    const t = tocaOf(db, who); if (t.tut >= GRUB.length) no('Tutorial concluído'); if (i !== t.tut) no('Este passo já passou'); const s = GRUB[t.tut], [a, b] = s.p(t); if (!skip && a < b) no('Ainda não terminou');
    if (t.tut === 0) { const g = who.grubz.find(g => !db.grub['G' + g.id]?.kit); if (g) { row(db, who, 'G' + g.id).kit = 1; t.kit = 1; } }
    const r = sum((skip ? GRUB.slice(t.tut) : [s]).map(s => s.r)); t.tut = skip ? GRUB.length : t.tut + 1; if (!t.kit) return { toca: 0, usado: 1 }; t.grub += r.grub || 0; accOf(db, who.acc).selos += r.selo || 0; return { toca: r.grub || 0, selos: r.selo || 0, end: t.tut >= GRUB.length };
  },
  treinar(db, who, now, { id }) { const t = tocaOf(db, who), g = roster(db, who, now).find(g => g.id === id); if (!g || g.larva) no('Só Grubz NFT treinam na Toca'); if (g.place !== 'ninho') no('Ele precisa estar de folga'); if (g.lv >= 10) no('Nível máximo'); if (g.lv >= trainCap(t.m.academia)) no('Melhore a Academia para treinar mais'); pays(t, trainCost(g.lv)); row(db, who, id).xp = nextXp(g.lv); tick1(t, 'treino'); return { lv: g.lv + 1 }; },
  comodo(db, who, now, { k }) { const t = tocaOf(db, who); if (!has(COMODO, k)) no('Cômodo inválido'); if (t.m[k] >= CMAX) no('Nível máximo'); pays(t, comodoCost(k, t.m[k])); t.m[k]++; tick1(t, 'comodo'); return { k }; },
  enfeitar(db, who, now, { t: k }) { const t = tocaOf(db, who); if (typeof k !== 'string' || !has(ENFEITES, k)) no('Item inválido'); if (t.enf?.includes(k)) no('A Toca já tem este enfeite'); pays(t, ENFEITES[k].c); (t.enf ||= []).push(k); tick1(t, 'enfeite'); return { enf: k }; },
  festa(db, who, now) {
    const t = tocaOf(db, who); if (festaFalta(t, now)) no('A Toca ainda está limpando a última festa'); pays(t, festaCost(who.grubz.length)); t.festa = now; tick1(t, 'festa'); let n = 0;
    for (const g of roster(db, who, now)) if (!g.larva && g.place === 'ninho' && g.lv < 10) { row(db, who, g.id).xp = g.xp + FESTA_XP; n++; } const s = festaSelos(t); accOf(db, who.acc).selos += s; return { festa: s, n };
  },
  monumento(db, who, now, { l }) { const t = tocaOf(db, who), v = t.monu || 0; if (l !== v) no('Este passo já passou'); pays(t, monuCost(v)); t.monu = v + 1; tick1(t, 'monu'); return { monu: t.monu }; },
  // Pesca na Toca: mesma regra da cidade, paga em $GRUBZ da Toca. O mar muda de cor todo dia.
  pescar(db, who, now, { q }) {
    const t = tocaOf(db, who), P = t.pesca ||= newPesca(now); if (q === undefined) { const e = castP(P, now, tocaSea(now), false); if (e) no(e); return { k: P.on.k }; }
    if (!Number.isInteger(q) || q < 0 || q > 3) no('Puxão inválido'); if (!P.on) no('Jogue a linha primeiro'); const r = reelP(P, now, q); if (!r) return { lost: 1 }; const v = fishToca(r.k, r.first, q); t.grub += v; tick1(t, 'peixe'); return { ...r, peixe: v };
  },
  album(db, who, now, { v }) { const t = tocaOf(db, who), P = t.pesca; if (!P || !Number.isInteger(v) || v < 1 || v > 4 || !trio(P, v)) no('Faltam peixes deste mar'); if (P.pr.includes(v)) no('Prêmio já recebido'); P.pr.push(v); t.grub += TRIO_TOCA; return { peixe: TRIO_TOCA }; },
  // Subsolo da Toca: a mesma escavação da cidade, paga em $GRUBZ. Sem construções.
  // História da Toca. O primeiro pedido começa o episódio; o segundo confere a tarefa e paga. Sem kit (NFT repetida em outra conta), não há prêmio.
  conto(db, who, now, { i }) {
    const t = tocaOf(db, who); if (t.tut < GRUB.length) no('Termine o tutorial da Toca primeiro'); const o = t.conto ||= novo(); if (!CONTOS[o.i]) no('A história da Toca já terminou'); if (i !== o.i) no('Este passo já passou'); if (o.b === null) { o.b = comeca(t); return { conto: 'ini' }; }
    const [a, b] = passo(t, roster(db, who, now).filter(g => !g.larva)); if (a < b) no('Ainda não terminou'); const p = t.kit ? contoPay(o.i) : { grub: 0, selo: 0 }; o.i++; o.b = null; t.grub += p.grub; accOf(db, who.acc).selos += p.selo; return { conto: 'fim', premio: p };
  },
  descer(db, who, now) { const t = tocaOf(db, who); t.sub ||= sub.newCave(now, who.grubz[0].id * 13 + 7); },
  cavar(db, who, now, { f, x, z }) { if (![f, x, z].every(Number.isInteger) || f < 0 || f > 2 || x < 0 || z < 0 || x >= sub.CN || z >= sub.CN) no('Lugar inválido'); const t = tocaOf(db, who), C = t.sub ||= sub.newCave(now, who.grubz[0].id * 13 + 7), why = sub.whyDig(C, f, x, z, now); if (why) no(why); const r = sub.dig(C, f, x, z, now), v = sub.digToca(r.v, f); t.grub += v; tick1(t, 'cava'); return { ...r, achado: v }; },
  fossil(db, who) { const t = tocaOf(db, who), C = t.sub; if (!C || C.fo.length < sub.FOSSEIS.length) no('Ainda faltam fósseis'); if (C.pr) no('Prêmio já recebido'); C.pr = 1; t.grub += sub.FOSSIL_TOCA; accOf(db, who.acc).selos += 5; return { achado: sub.FOSSIL_TOCA }; },
  // Presente diário: quem visita e quem recebe ganham. Um por cidade e no máximo 5 por dia, dos dois lados.
  gift(db, who, now, { fly, at }) {
    const d = Math.floor(now / 864e5), f = +fly, c = Number.isInteger(f) && db.city[f], m = mineFly(who, at), a = accOf(db, who.acc); if (!c?.owner || c.owner === who.acc) no('Escolha a cidade de outra pessoa'); if (db.city[m]?.owner !== who.acc) no('Abra a sua cidade primeiro');
    if (a.gift?.d !== d) a.gift = { d, l: [] }; if (a.gift.l.includes(f)) no('Você já deixou um presente aqui hoje'); if (a.gift.l.length >= GIFTS) no(`Você já deu os ${GIFTS} presentes de hoje`); if (c.vis?.d !== d) c.vis = { d, n: 0 }; if (c.vis.n >= GIFTS) no('Esta cidade já recebeu presentes demais hoje');
    a.gift.l.push(f); c.vis.n++; const g = { rango: 40 + 10 * hqLevel(db.city[m].S), gosma: 30 }; for (const k in g) db.city[m].S.res[k] = (db.city[m].S.res[k] || 0) + g[k]; touch(db, 'city', m); give(db, f, { sucata: 60, gosma: 40 }, { k: 'presente', n: short(who.acc) }); return { gain: g, fly: m };
  },
  swarmNew(db, who, now, { name }) {
    name = String(name || '').normalize('NFKC').replace(/[^\p{L}\p{N} '-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 22); if (name.length < 3) no('Use um nome de 3 a 22 letras'); if (!who.flies.length && !who.grubz.length) no('É preciso ter um BlowFly ou um Grub');
    if (seatOf(db, who.acc)) no('Você já está em um enxame'); if (Object.values(db.swarm).some(s => s.name.toLowerCase() === name.toLowerCase())) no('Este nome já existe');
    const i = ++db.meta.x.seq; touch(db, 'meta', 'x'); let code; do code = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join(''); while (Object.values(db.swarm).some(s => s.code === code));
    db.swarm[i] = { id: i, name, code, chief: who.acc, members: [{ a: who.acc, from: 1 }], wins: 0, cyc: 0, stage: 1, score: 0, m: month(now), log: [] }; touch(db, 'swarm', i); accOf(db, who.acc).swarm = i; siege(db.swarm[i], now);
  },
  swarmJoin(db, who, now, { code }) {
    if (seatOf(db, who.acc)) no('Você já está em um enxame'); if (!who.flies.length && !who.grubz.length) no('É preciso ter um BlowFly ou um Grub'); const s = Object.values(db.swarm).find(s => s.code === String(code || '').toUpperCase().trim()) || no('Convite não encontrado'); if (s.members.length >= SWARM) no('Este enxame está cheio');
    s.members.push({ a: who.acc, from: s.cyc + 1 }); touch(db, 'swarm', s.id); accOf(db, who.acc).swarm = s.id; // luta a partir do próximo Cerco, para ninguém diluir a vida do chefe
  },
  swarmLeave(db, who) {
    const s = seatOf(db, who.acc) || no('Você não está em um enxame'); for (const g of Object.keys(db.grub)) { const r = db.grub[g]; if (r.acc === who.acc && ['cerco', 'guerra'].includes(r.place)) Object.assign(touch(db, 'grub', g), { place: 'ninho', ref: null, end: 0 }); }
    s.members = s.members.filter(m => m.a !== who.acc); if (s.chief === who.acc) s.chief = s.members[0]?.a; accOf(db, who.acc).swarm = null; touch(db, 'swarm', s.id); if (!s.members.length) delete db.swarm[s.id];
  },
  buy(db, who, now, { t }) { if (!has(SELOS, t)) no('Item inválido'); const a = accOf(db, who.acc); if (a.selos < SELOS[t]) no('Faltam Selos'); a.selos -= SELOS[t]; a.chest[t] = (a.chest[t] || 0) + 1; },
  // Baú da conta para a mochila da cidade. Só ida: depois disso a peça pertence à cidade.
  send(db, who, now, { t, fly }) { const f = mineFly(who, fly), a = accOf(db, who.acc); if (typeof t !== 'string' || !has(a.chest, t) || !(a.chest[t] > 0)) no('Este item não está no baú'); a.chest[t]--; const g = { ['i_' + t]: 1 }, c = db.city[f]; if (c?.S?.res) { c.S.res['i_' + t] = (c.S.res['i_' + t] || 0) + 1; touch(db, 'city', f); } return { gain: g, fly: f }; },
};
const vi = vila({ no, touch, row, roster, accOf, tocaOf, give, paga, short: a => short(a) }); Object.assign(ops, vi.ops);
export const vilaSim = (db, who, f, now) => vi.simula(db, who, f, now);
// Entrega algo a uma cidade e deixa um recado para o dono ver quando abrir.
function give(db, f, r, note) { const S = touch(db, 'city', f).S; for (const k in r) S.res[k] = (S.res[k] || 0) + r[k]; (S.mail ||= []).unshift({ ...note, r }); S.mail.length = Math.min(12, S.mail.length); }
export function act(db, who, now, op, args = {}) { tick(db, now); if (!has(ops, op)) no('Ação inválida'); if (args !== null && (typeof args !== 'object' || Array.isArray(args))) no('Dados inválidos'); season(db, who, now); vi.ops.chegar(db, who, now); const out = ops[op](db, who, now, args || {}) || {}; return { ...out, me: view(db, who, now) }; }

// ---- Cerco ----
function siege(s, now) { s.cyc++; const n = s.members.filter(m => m.from <= s.cyc).length; s.turn = 1; s.hp = s.max = Math.round(12 * Math.max(1, n) * 1.12 ** (s.stage - 1)); s.end = now + PACE.turn * 1000; s.part = {}; }
export function tick(db, now) {
  warTick(db, now, jobOf); mktTick(db, now);
  for (const s of Object.values(db.swarm)) { if (now < s.end) continue; const k = month(now); if (s.m !== k) { s.m = k; s.score = 0; }
    for (let i = 0; i < 100 && now >= s.end; i++) if (!turn(db, s)) { s.end = now + PACE.turn * 1000; break; } if (now >= s.end) s.end = now + PACE.turn * 1000; touch(db, 'swarm', s.id); }
}
// Conta quem entrou até a metade do turno. `all` mostra na tela também quem só luta no próximo.
export function forces(db, s, all) {
  const p = { frente: 0, sabotagem: 0, suprimento: 0, enfermaria: 0 }, on = new Map(s.members.filter(m => m.from <= s.cyc).map(m => [m.a, 0])), used = [];
  const best = new Map(); for (const c of Object.values(db.city)) if (on.has(c.owner)) for (const b of c.S?.b || []) { const q = c.owner + b.t; best.set(q, Math.max(best.get(q) || 0, b.L)); }
  for (const id of Object.keys(db.grub).sort()) { const r = db.grub[id]; if (r.place !== 'cerco' || !on.has(r.acc) || !(r.till > 0) || (!all && (r.from || 0) > s.end - PACE.turn * 500) || on.get(r.acc) >= CAP) continue; on.set(r.acc, on.get(r.acc) + 1); used.push(id); if (r.tired >= s.end) continue;
    p[r.ref] += power(r.job ?? jobOf(id), level(r.xp, id[0] === 'L'), r.ref) * (1 + .02 * (best.get(r.acc + FRONT[r.ref].b) || 0)); }
  return { p, used, ...strike(p) };
}
const jobOf = id => { if (id[0] === 'L') { const [f, i] = id.slice(1).split('-').map(Number); return traits(4000 + f * 3 + i).job; } return traits(+id.slice(1)).job; };
function turn(db, s) {
  const f = forces(db, s); if (!f.used.length) return false; const lead = f.used.filter(i => db.grub[i].ref === 'frente' && !(db.grub[i].tired >= s.end)), rest = Math.round(lead.length * f.tired); // cansam os que mais lutaram
  for (const i of f.used) { const r = touch(db, 'grub', i); r.xp += 8; r.till--; s.part[r.acc] = s.part[r.acc] || {}; s.part[r.acc][s.turn] = 1; }
  s.hp = Math.max(0, s.hp - f.dmg); s.score += Math.sqrt(f.dmg / s.members.length) * 10; s.log.unshift({ k: 'turno', t: s.turn, d: Math.round(f.dmg * 10), c: rest }); s.end += PACE.turn * 1000; s.turn++;
  lead.sort((a, b) => (db.grub[b].xp - db.grub[a].xp) || (a < b ? -1 : 1)).slice(0, rest).forEach(i => db.grub[i].tired = s.end);
  const win = s.hp <= .05, over = win || s.turn > TURNS;
  if (over) { for (const [a, t] of Object.entries(s.part)) { const n = Object.keys(t).length; accOf(db, a).selos += win ? 10 + 4 * n : 2 * n; } s.log.unshift({ k: win ? 'vitoria' : 'derrota', t: s.stage }); if (win) { s.wins++; s.stage++; } else s.stage = Math.max(1, s.stage - 1); siege(s, s.end - PACE.turn * 1000); }
  for (const r of Object.values(db.grub)) if (r.place === 'cerco' && s.members.some(m => m.a === r.acc)) { r.end = s.end; if (!(r.till > 0)) Object.assign(r, { place: 'ninho', ref: null, end: 0 }); }
  for (const i of Object.keys(db.grub)) if (s.members.some(m => m.a === db.grub[i].acc)) touch(db, 'grub', i);
  s.log.length = Math.min(8, s.log.length); return true;
}
const short = a => a.startsWith('0x') ? a.slice(0, 6) + '…' + a.slice(-4) : a;
// NFT que mudou de dono sai do posto na hora. owner(tipo, número) devolve o endereço atual.
export function prune(db, owner) {
  for (const id of Object.keys(db.grub)) { const r = db.grub[id]; if (r.place === 'ninho' && !r.mora) continue; const o = id[0] === 'L' ? owner('fly', +id.slice(1).split('-')[0]) : owner('grub', +id.slice(1)); if (o !== r.acc) Object.assign(touch(db, 'grub', id), { place: 'ninho', ref: null, end: 0, till: 0, mora: 0 }); }
  for (const f of Object.keys(db.city)) if (db.city[f].owner && owner('fly', +f) !== db.city[f].owner) touch(db, 'city', f).owner = null;
  for (const l of Object.values(db.mkt || {})) if (l.fly && db.city[l.fly]?.owner !== l.acc) peca(db, l); // cidade vendida: a peça anunciada volta para a mochila dela
}
export function view(db, who, now) {
  season(db, who, now);
  const a = db.acc[who.acc] || { selos: 0, chest: {}, swarm: null }, s = seatOf(db, who.acc); let sw = null;
  if (s) { const f = forces(db, s, true), cnt = {}; for (const i of f.used) cnt[db.grub[i].acc] = (cnt[db.grub[i].acc] || 0) + 1; sw = { id: s.id, name: s.name, code: s.code, sim: !!s.sim, wins: s.wins, stage: s.stage, turn: s.turn, hp: s.hp, max: s.max, end: s.end, wait: !s.members.some(m => m.a === who.acc && m.from <= s.cyc), p: f.p, dmg: f.dmg, tired: f.tired, log: s.log, members: s.members.map(m => ({ n: m.a === who.acc ? 'Você' : short(m.a), g: cnt[m.a] || 0, mo: db.acc[m.a]?.toca?.monu || 0, wait: m.from > s.cyc })) }; }
  return { acc: short(who.acc), now, aj: ajustes(), temp: tempView(db.acc[who.acc]?.temp), tfim: db.acc[who.acc]?.tfim || null, selos: a.selos, chest: a.chest, toca: who.grubz.length ? a.toca || newToca() : null, gifts: a.gift?.d === Math.floor(now / 864e5) ? a.gift.l : [], pace: PACE.id, flies: who.flies.map(f => { const c = db.city[f]; return { id: f, L: c?.owner === who.acc ? c.S?.b.find(b => b.t === 'sede')?.L || 1 : 0, open: c?.owner === who.acc }; }), grubz: roster(db, who, now), vila: vi.vistas(db, who, now), jogos: a.jogos || {}, jf: a.jf || null, swarm: sw, war: warView(db, who.acc, now, jobOf),
    rank: Object.values(db.swarm).filter(s => s.m === month(now)).sort((x, y) => y.score - x.score).slice(0, 10).map(s => ({ n: s.name, v: Math.round(s.score), me: s.id === a.swarm })) };
}

// ---- cidade presa ao número do BlowFly ----
const START = { grub: 120, sucata: 280, gosma: 160, rango: 180, muta: 5, perola: 0 };
export function openCity(db, who, now, fly) {
  const f = mineFly(who, fly); let c = db.city[f];
  if (!c) { const S = fresh(true); S.grubz = []; S.t = now; S.tide.at = now + PACE.tide.first * 1000; S.bio = S.bio.map(() => f % 5); S.no = f; c = db.city[f] = { owner: who.acc, S }; touch(db, 'city', f); }
  else if (c.owner !== who.acc) { for (const l of Object.values(db.mkt || {})) if (l.fly === f) peca(db, l); // vendida: mapa, prédios e peças ficam. Saldo volta ao inicial, para a moeda nunca ser vendida com a NFT.
    c.owner = who.acc; c.S.res = { ...Object.fromEntries(Object.entries(c.S.res).filter(([k]) => k.startsWith('i_'))), ...START }; for (const b of c.S.b) { b.acc = 0; b.up = null; } Object.assign(c.S, { craft: null, fly: null, mail: [], overtime: 0, t: now }); herda(c.S); touch(db, 'city', f); }
  const S = c.S, away = Math.max(0, (now - S.t) / 1000); settle(db, who, f, now); return { S, away, h: mapHash(S) };
}
// Lote de ações vindo do navegador. Roda uma a uma; na primeira recusa, para e devolve a cidade verdadeira.
// bid: número do lote. Se a resposta se perdeu na rede e o navegador repetir o envio, nada roda de novo.
export function play(db, who, now, { fly, ops: list = [], bid, h, full }) {
  const f = mineFly(who, fly), c = db.city[f]; if (!c || c.owner !== who.acc) no('Abra a cidade primeiro'); if (!Array.isArray(list) || list.length > 200) no('Lote inválido'); let n = 0, err = null;
  if (bid && c.bid === bid) return { n: list.length, S: c.S, full: 1 }; if (list.length) c.bid = typeof bid === 'string' ? bid.slice(0, 40) : null;
  settle(db, who, f, now); const r0 = { ...c.S.res }; try { for (const e of list) { if (!Array.isArray(e) || typeof e[0] !== 'string') no('Lote inválido'); cityAct(c.S, e[0], e[1], now); n++; } } catch (e) { if (!(e instanceof Rule)) throw e; err = e.message; }
  if (n) { const d = {}; for (const k in c.S.res) if (Math.round(c.S.res[k] - (r0[k] || 0))) d[k] = Math.round(c.S.res[k] - (r0[k] || 0)); (db.led ||= []).push([now, who.acc, f, list.slice(0, n).map(e => e[0]).join(' ').slice(0, 400), JSON.stringify(d)]); }
  touch(db, 'city', f); return err || full || h != null && h !== mapHash(c.S) ? { n, err, S: c.S, full: 1 } : { n, S: light(c.S) };
}
export const snapCity = (db, who, now, fly) => { const c = settle(db, who, +fly, now); return c && light(c.S); };

// ---- arquipélago ----
// flies: [[número, dono]] de todas as peças que existem. A lista é pública, como a posse na rede.
export function world(db, flies) { return flies.map(([f, a]) => { const c = db.city[f], s = c?.owner === a && a ? c.S : null, sw = a && db.acc[a]?.swarm; return { f, o: a ? short(a) : '', L: s ? hqLevel(s) : 0, r: s?.rank || 0, e: s ? style(s) : 0, sea: s?.sea || 1, door: s ? s.door ?? 1 : 0, sw: sw ? db.swarm[sw]?.name : '' }; }); }
export function visit(db, who, now, fly) {
  const f = +fly, c = Number.isInteger(f) && db.city[f]; if (!c?.owner) no('Ninguém abriu esta cidade ainda'); if (c.owner === who.acc) no('Esta cidade é sua'); const { mail, st, tut, orders, fly: _, acel, sub: _s, ...S } = c.S;
  const grubz = Object.entries(db.grub).filter(([id, r]) => r.mora === f && r.place === 'ninho' || r.acc === c.owner && ['predio', 'escolta'].includes(r.place) && parseInt(r.ref) === f).map(([id, r]) => { const no = id[0] === 'L' ? 4000 + +id.slice(1).split('-')[0] * 3 + +id.split('-')[1] : +id.slice(1); return { id, no, n: 'Morador', role: r.job ?? 0, job: 0, here: true, place: r.place }; });
  const a = db.acc[who.acc], d = Math.floor(now / 864e5); return { owner: short(c.owner), gift: !(a?.gift?.d === d && a.gift.l.includes(f)), S: { ...S, res: {}, st: {}, orders: [], mi: 0, grubz } };
}
// Enxame simulado da demonstração: quatro aliados de mentira, sempre marcados como simulação.
export function seedDemo(db, who, now) {
  if (Object.keys(db.swarm).length) return; db.meta.x.seq = 1; const bots = ['Aliado A', 'Aliado B', 'Aliado C', 'Aliado D']; db.swarm[1] = { id: 1, name: 'Enxame de Teste', code: 'SIMULADO', sim: 1, chief: who.acc, members: [who.acc, ...bots].map(a => ({ a, from: 1 })), wins: 2, cyc: 0, stage: 3, score: 41, m: month(now), log: [] }; accOf(db, who.acc).swarm = 1;
  const fr = ['frente', 'frente', 'sabotagem', 'suprimento']; bots.forEach((a, i) => { for (let j = 0; j < 4; j++) { const f = fr[j]; let n = 5000 + i * 97; while (!FRONT[f].j.includes(traits(n).job) || db.grub['G' + n]) n++; db.grub['G' + n] = { acc: a, xp: 20 * i, place: 'cerco', ref: f, end: 0, till: 1e9 }; } }); siege(db.swarm[1], now);
}
export { JOBS, nextXp };
