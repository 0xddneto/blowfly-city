// Vila dos Grubz: quem mora em cada ilha, a roça coletiva, os eventos em grupo e a roça de cada verme.
// São 3.333 Grubz para 510 ilhas: 6,5 por ilha. Com 7 vagas cabem 3.570, e sobram 237 para mudanças.
// O dono do BlowFly continua sendo o único que constrói. Morador trabalha, planta, luta e apressa obra, mas não muda nada de lugar.
import { PACE } from './pace.js';
import { CROPS } from './data.js';
import { rng } from './state.js';
import { traits } from './traits.js';
import { level } from './roles.js';
import { newToca, internPay } from './guide.js';
import { chat } from './chat.js';
import { JOGOS, JFOL, NIVEIS, jogoPay, novoPay, seloPay, aberto } from './jogos.js';
export const VAGAS = 7, OCIOSO = 14 * 864e5, VMAX = 10, CHEFE = 'C';
export const nivel = xp => Math.min(VMAX, Math.floor((Math.sqrt(1 + 8 * (xp || 0) / 60) - 1) / 2)), xpNivel = l => 30 * l * (l + 1);
// Roça coletiva: três etapas. Ninguém passa da metade de uma etapa, então sempre são precisos dois Grubz ou mais.
export const ETAPAS = ['Plantar', 'Regar', 'Colher'], META = 40, TETO = 20, MANDA = 10, ROCA_PAGA = 90, ROCA_ILHA = { rango: 200, gosma: 120, sucata: 100 };
// Eventos em rodízio. g: pontos que os Grubz precisam somar; t: teto de cada um; c: pontos que só o Chefão pode fazer.
export const EVENTOS = {
  vaz: { n: 'Vazamento Gigante', d: 'Um cano estourou embaixo da ilha. Precisa de 3 Grubz ou mais.', g: 90, t: 30, c: 0, min: 3 },
  carreto: { n: 'Carreto do Barril', d: 'Um barril de gosma pura encalhou na praia. Precisa de 2 Grubz ou mais, e o Chefão pode ajudar.', g: 60, t: 30, c: 0, min: 2 },
  praga: { n: 'Rainha do Sabão', d: 'Ela só cai se 2 Grubz abrirem as válvulas e o Chefão atacar.', g: 40, t: 20, c: 20, min: 2 },
};
export const RODIZIO = Object.keys(EVENTOS), EV_PAGA = 50, EV_SELO = 2, EV_CHEFE = { grub: 120, muta: 5, perola: 1 }, EV_ILHA = { rango: 150, gosma: 150, sucata: 150 };
export const AJUDA = 5, AJUDA_CORTE = .05;
// Roça própria do Grub: 4 canteiros na Toca. c: custo em $GRUBZ, v: colheita em $GRUBZ. O tempo é o do canteiro da cidade.
export const HORTA = 4, PLANTA = { cogu: { c: 4, v: 9 }, olho: { c: 10, v: 22 }, tent: { c: 20, v: 46 } }, horaCrop = c => CROPS[c].s * PACE.crop * 1000;
const has = (o, k) => (typeof k === 'string' || Number.isInteger(k)) && Object.prototype.hasOwnProperty.call(o, k), numG = id => +id.slice(1);
export const evAgora = (f, now) => { const c = PACE.vila.ev * 1000, n = Math.floor(now / c), at = n * c, end = at + PACE.vila.dura * 1000; return { n, k: RODIZIO[(n + f) % RODIZIO.length], end, prox: at + c, on: now < end }; };
export const moradores = (db, f) => Object.keys(db.grub).filter(id => id[0] === 'G' && db.grub[id].mora === f);
const SIMN = ['Cascudo', 'Biduca', 'Remela', 'Tripa', 'Casquinha', 'Grude', 'Bagaço'];

export function vila(H) {
  const { no, touch, row, roster, accOf, tocaOf, give, paga, short } = H;
  const ilha = (db, f) => { db.ilha ||= {}; if (!db.ilha[f]) db.ilha[f] = { xp: 0, roca: { n: 1, e: 0, q: {}, tot: {}, ate: 0 }, ev: null, log: [] }; return touch(db, 'ilha', f); };
  const total = (db, f) => moradores(db, f).length; // morador de simulação cede a vaga
  const ler = (db, f) => db.ilha?.[f] || { xp: 0, roca: { n: 1, e: 0, q: {}, tot: {}, ate: 0 }, ev: null, log: [] }, evDe = (I, e) => I.ev?.n === e.n ? I.ev : { n: e.n, k: e.k, q: {}, c: 0, ok: 0 };
  // Muda um Grub de ilha. Se estiver cheia, sai quem o dono não aparece há 14 dias.
  function mudar(db, who, id, f, now) {
    const r = row(db, who, id); if (r.mora === f) return; const c = db.city[f]; if (!c?.owner) no('Ninguém mora nesta cidade'); if (c.owner !== who.acc && c.S.door === 0) no('Esta ilha está fechada para novos moradores');
    if (total(db, f) >= VAGAS) { const v = moradores(db, f).filter(i => i !== id && now - (db.grub[i].viu || 0) > OCIOSO && db.grub[i].place === 'ninho')[0]; if (!v) no(`Esta ilha já tem ${VAGAS} Grubz`); touch(db, 'grub', v).mora = 0; }
    if (['predio', 'escolta'].includes(r.place)) Object.assign(r, { place: 'ninho', ref: null, end: 0 }); r.mora = f; r.viu = now; r.desde = now;
  }
  const meu = (db, who, now, id) => { const g = roster(db, who, now).find(g => g.id === id); if (!g || g.larva) no('Este Grub não está na sua carteira'); return g; };
  const mora = (db, id) => db.grub[id]?.mora || no('Este Grub ainda não mora em nenhuma ilha');
  const xp = (I, v) => { const a = nivel(I.xp); I.xp += v; if (nivel(I.xp) > a) I.log.unshift({ k: 'nivel', v: a + 1 }); I.log.length = Math.min(6, I.log.length); };
  function pagaGrub(db, id, v, s) { if (id[0] !== 'G') return; const r = touch(db, 'grub', id), a = accOf(db, r.acc); (a.toca ||= newToca()).grub += v; a.selos += s; r.xp += 10; }
  function evento(db, f, now) { const I = ilha(db, f); return I.ev = evDe(I, evAgora(f, now)); }
  const soma = q => Object.values(q).reduce((a, b) => a + b, 0);
  // Soma pontos na roça ou no evento da vez e, se fechou, paga todo mundo que ajudou.
  function soma1(db, f, k, by, pts, now) {
    const I = ilha(db, f); if (k === 'roca') {
      const R = I.roca; if (R.ate > now || by === CHEFE) return 0; const v = Math.min(pts, TETO - (R.q[by] || 0), META - soma(R.q)); if (v <= 0) return 0; R.q[by] = (R.q[by] || 0) + v; R.tot[by] = (R.tot[by] || 0) + v; if (soma(R.q) < META) return v; R.q = {}; if (R.e < 2) { R.e++; if (R.e === 2) R.ate = now + PACE.vila.cresce * 1000; return v; }
      const T = soma(R.tot); for (const id in R.tot) pagaGrub(db, id, Math.round(ROCA_PAGA * R.tot[id] / T), 1); if (db.city[f]?.S?.res) give(db, f, { ...ROCA_ILHA }, { k: 'roca', n: '' }); xp(I, 30); I.log.unshift({ k: 'roca', v: Object.keys(R.tot).length }); I.roca = { n: R.n + 1, e: 0, q: {}, tot: {}, ate: 0 }; return v;
    }
    const E = evento(db, f, now), D = EVENTOS[k]; if (E.k !== k || E.ok || !evAgora(f, now).on) return 0; let v;
    if (by === CHEFE) { v = Math.min(pts, 30 - E.c); if (v <= 0) return 0; E.c += v; } else { v = Math.min(pts, D.t - (E.q[by] || 0)); if (v <= 0) return 0; E.q[by] = (E.q[by] || 0) + v; }
    if (soma(E.q) < D.g || E.c < D.c) return v; E.ok = 1; for (const id in E.q) pagaGrub(db, id, EV_PAGA, EV_SELO); if (db.city[f]?.S?.res) give(db, f, { ...EV_ILHA, ...(E.c ? EV_CHEFE : {}) }, { k: 'evento', n: '' }); xp(I, 40); I.log.unshift({ k: 'evento', v: k }); return v;
  }
  const fol = (a, now) => { const F = a.jf ||= { n: JFOL, at: now }, q = PACE.folego * 1000; if (F.n >= JFOL) F.at = now; while (F.n < JFOL && now - F.at >= q) { F.n++; F.at += q; } return F; };
  const papo = chat({ no, touch });
  const ops = {
    ...papo.ops,
    // Escolher onde morar. Sem ilha indicada, o jogo procura: primeiro as da própria conta, depois a que tem menos moradores.
    morar(db, who, now, { id, f }) {
      const g = meu(db, who, now, id); if (['exped', 'estagio', 'bico', 'turno'].includes(g.place)) no('Ele está fora'); f = +f; if (!Number.isInteger(f) || f < 1) no('Ilha inválida'); mudar(db, who, id, f, now); return { mora: f };
    },
    chegar(db, who, now) {
      const sem = who.grubz.map(g => 'G' + g.id).filter(id => { const r = db.grub[id]; return !(r?.acc === who.acc && r.mora && db.city[r.mora]?.owner); }); if (!sem.length) return { chegou: 0 };
      const q = {}, peso = id => ['predio', 'escolta'].includes(db.grub[id]?.place) ? 0 : 1; for (const id in db.grub) if (db.grub[id].mora) q[db.grub[id].mora] = (q[db.grub[id].mora] || 0) + 1; let n = 0;
      for (const id of sem.sort((a, b) => peso(a) - peso(b))) { let m = 0, bs = 1e9; for (const k in db.city) { const c = db.city[k], v = q[k] || 0; if (!c.owner || v >= VAGAS || c.owner !== who.acc && c.S?.door === 0) continue; const s = v + (c.owner === who.acc ? 0 : 100); if (s < bs) { bs = s; m = +k; } } if (!m) break; mudar(db, who, id, m, now); q[m] = (q[m] || 0) + 1; n++; } return { chegou: n };
    },
    // Só o dono da ilha pode pedir a vaga de volta. Quem está trabalhando termina antes.
    dispensar(db, who, now, { id, f }) { f = +f; const r = has(db.grub, id) && db.grub[id]; if (!who.flies.includes(f) || db.city[f]?.owner !== who.acc) no('Só o dono da ilha pode fazer isso'); if (!r || r.mora !== f) no('Ele não mora nesta ilha'); if (r.place !== 'ninho') no('Ele está trabalhando agora'); touch(db, 'grub', id).mora = 0; return { saiu: id }; },
    // Mandar um Grub de folga para a roça ou para o evento, sem jogar. Vale menos e tem espera.
    ajudar(db, who, now, { id, k }) {
      const g = meu(db, who, now, id), f = mora(db, id); if (g.place !== 'ninho') no('Ele precisa estar de folga'); if (k !== 'roca' && !has(EVENTOS, k)) no('Ação inválida'); const r = row(db, who, id); if ((r.vez || 0) > now) no('Ele está descansando do último mutirão');
      const v = soma1(db, f, k, id, MANDA, now); if (!v) no(k === 'roca' ? 'Ele já fez a parte dele nesta etapa. Agora é a vez de outro Grub.' : 'Ele já fez a parte dele neste evento'); r.vez = now + PACE.vila.envio * 1000; r.xp += 2; const t = tocaOf(db, who); t.st[k === 'roca' ? 'roca' : 'evento'] = (t.st[k === 'roca' ? 'roca' : 'evento'] || 0) + 1; return { pts: v };
    },
    // Morador apressa uma obra do dono: 5% do que falta, uma vez por Grub em cada obra.
    apressar(db, who, now, { id, b }) {
      const g = meu(db, who, now, id), f = mora(db, id); if (g.place !== 'ninho') no('Ele precisa estar de folga'); const I = ilha(db, f), up = I.sim?.length && I.obra ? I.obra.b === b ? I.obra : null : db.city[f]?.S?.b?.find(q => q.id === b)?.up; if (!up || up.end <= now) no('Esta obra já terminou'); if (up.aj?.includes(id)) no('Ele já ajudou nesta obra');
      const s = Math.max(3000, (up.end - now) * AJUDA_CORTE); up.end = Math.max(now, up.end - s); (up.aj ||= []).push(id); touch(db, 'city', f); xp(I, 2); const t = tocaOf(db, who); t.grub += AJUDA; t.st.apressa = (t.st.apressa || 0) + 1; row(db, who, id).xp += 2; return { corte: Math.round(s / 1000) };
    },
    // Roça de cada verme, na própria Toca.
    plantar(db, who, now, { i, c }) { const t = tocaOf(db, who); if (!Number.isInteger(i) || i < 0 || i >= HORTA) no('Canteiro inválido'); if (typeof c !== 'string' || !has(PLANTA, c)) no('Semente inválida'); const h = t.horta ||= Array(HORTA).fill(null); if (h[i]) no('Este canteiro já está plantado'); if (t.grub < PLANTA[c].c) no('Falta $GRUBZ na Toca'); t.grub -= PLANTA[c].c; h[i] = { c, at: now }; return { plantou: c }; },
    colher(db, who, now) { const t = tocaOf(db, who); let v = 0, n = 0; (t.horta || []).forEach((h, i) => { if (h && now - h.at >= horaCrop(h.c)) { v += PLANTA[h.c].v; n++; t.horta[i] = null; } }); if (!n) no('Nada maduro ainda'); t.grub += v; t.st.horta = (t.st.horta || 0) + n; return { colheu: v, n }; },
    // Jogos: abrir uma partida e entregar o resultado. O servidor confere quem é, o nível, o tempo e o fôlego.
    jogo(db, who, now, { k, n, id, fly }) {
      if (typeof k !== 'string' || !has(JOGOS, k)) no('Jogo inválido'); const J = JOGOS[k], a = accOf(db, who.acc), papel = id ? 'grub' : 'blow'; if (!J.papel.includes(papel)) no(papel === 'grub' ? 'Este jogo é do BlowFly' : 'Este jogo é dos Grubz'); let f = 0;
      if (id) { meu(db, who, now, id); f = db.grub[id]?.mora || 0; if (J.q === 'junto' && !f) mora(db, id); } else { f = +fly; if (!who.flies.includes(f)) no('Este BlowFly não está na sua carteira'); } if (!Number.isInteger(n) || n < 1 || n > aberto(a.jogos?.[k])) no('Vença o nível anterior primeiro'); a.jg = { k, n, id: id || 0, f, at: now }; return { jogo: k };
    },
    jogou(db, who, now, { s, at }) {
      const a = accOf(db, who.acc), J = a.jg; if (!J) no('Nenhuma partida aberta'); a.jg = null; const el = (now - J.at) / 1000; if (!Number.isInteger(s) || s < 0 || s > 3) no('Resultado inválido'); if (s && el < 12) no('Partida rápida demais'); if (el > 600) no('Esta partida já venceu'); if (!s) return { jogo: J.k, st: 0, v: 0 };
      if (J.id) meu(db, who, now, J.id); const l = (a.jogos ||= {})[J.k] ||= [], old = l[J.n - 1] || 0, junto = JOGOS[J.k].q === 'junto', F = fol(a, now), cheio = F.n > 0; let v = novoPay(J.n, Math.max(0, s - old)), selo = old ? 0 : seloPay(J.n); if (cheio) { F.n--; v += jogoPay(J.n, s, junto); } l[J.n - 1] = Math.max(old, s);
      // Partida que vale: gastou fôlego ou trouxe estrela nova. Repetir sem uma coisa nem outra não rende experiência nem ponto de temporada.
      const vale = cheio || s > old;
      if (J.id) { const t = tocaOf(db, who); t.grub += v; a.selos += selo; if (vale) { t.st.jogo = (t.st.jogo || 0) + 1; row(db, who, J.id).xp += 3 * s; } } else { const c = db.city[J.f]; v = Math.round(v * (1 + .25 * ((c?.S?.b?.find(b => b.t === 'sede')?.L || 1) - 1))); paga(db, who, { grub: v, selo }, at || J.f); if (vale && c?.owner === who.acc && c.S?.st) { c.S.st.jogo = (c.S.st.jogo || 0) + 1; touch(db, 'city', J.f); } }
      const pts = junto && J.f && db.city[J.f]?.owner ? soma1(db, J.f, J.k, J.id || CHEFE, s * 10, now) : 0; if (pts && J.id) { const t = tocaOf(db, who), q = J.k === 'roca' ? 'roca' : 'evento'; t.st[q] = (t.st[q] || 0) + 1; } return { jogo: J.k, st: s, v, selo, low: !cheio, pts, f: J.f };
    },
  };
  // Turno: a experiência e o pagamento são do Grub; o achado inteiro fica na ilha onde ele mora.
  const turno = { ir(db, who, id, now) { const f = mora(db, id); if (!db.city[f]?.owner) no('Ninguém mora nesta cidade'); return { ref: String(f), end: now + PACE.exped * 1000 }; }, fim(db, f) { xp(ilha(db, f), 5); }, paga: lv => Math.round(internPay(lv) * 1.5) };
  function vista(db, who, f, now) {
    const I = ler(db, f), c = db.city[f], own = who.flies.includes(f), e = evAgora(f, now), E = evDe(I, e), D = EVENTOS[E.k], R = I.roca, mine = new Set(who.grubz.map(g => 'G' + g.id)), nomes = new Map(who.grubz.map(g => ['G' + g.id, g.n]));
    const gente = [...moradores(db, f).map(id => { const r = db.grub[id]; return { id, no: numG(id), n: nomes.get(id) || `Grub #${numG(id)}`, lv: level(r.xp), eu: mine.has(id) && r.acc === who.acc ? 1 : 0, place: r.place, vez: r.vez || 0 }; }), ...(I.sim || []).map(s => ({ ...s, lv: 2, sim: 1, place: 'ninho' }))];
    const ups = I.sim?.length && I.obra ? [I.obra].map(o => ({ b: o.b, t: o.t, L: o.L, end: o.end, total: o.total, aj: o.aj || [] })) : (c?.S?.b || []).filter(b => b.up).map(b => ({ b: b.id, t: b.t, L: b.L, end: b.up.end, total: b.up.total, aj: b.up.aj || [] }));
    return { f, dono: own ? 'Você' : I.sim?.length || !c?.owner ? 'Simulação' : short(c.owner), eu: own ? 1 : 0, porta: c?.S?.door ?? 1, lv: nivel(I.xp), xp: I.xp, nx: xpNivel(nivel(I.xp) + 1), gente, roca: { n: R.n, e: R.e, p: soma(R.q), q: R.q, tot: R.tot, ate: R.ate }, ev: { k: E.k, on: e.on ? 1 : 0, end: e.end, prox: e.prox, q: E.q, p: Math.min(D.g, soma(E.q)), c: E.c, ok: E.ok }, obras: ups, log: I.log, papo: papo.ult(db, who, f) };
  }
  // Ilhas que interessam a esta conta: onde os Grubz moram e as cidades abertas.
  function vistas(db, who, now) { const fs = new Set(); for (const g of who.grubz) { const r = db.grub['G' + g.id]; if (r?.acc === who.acc && r.mora) fs.add(r.mora); } for (const f of who.flies) if (db.city[f]?.owner === who.acc) fs.add(+f); return Object.fromEntries([...fs].slice(0, 12).map(f => [f, vista(db, who, f, now)])); }
  // Só na demonstração: moradores inventados fazem a parte deles, sempre com o rótulo "Simulação".
  function simula(db, who, f, now) {
    const I = ilha(db, f), r = rng(f * 31 + 7), meus = moradores(db, f), dono = who.flies.includes(f); if (!I.sim) { I.xp = dono ? 0 : 130; I.sim = Array.from({ length: Math.max(2, 5 - meus.length) }, (_, i) => ({ id: 'S' + f + '-' + i, no: 1 + Math.floor(r() * 3332), n: SIMN[(f + i) % SIMN.length] })); }
    while (I.sim.length && meus.length + I.sim.length > VAGAS) I.sim.pop(); if (!dono) { I.lv ||= {}; const o = I.obra; if (!o || now > o.end) { if (o) I.lv[o.b] = Math.min(10, o.L + 1); const l = I.obs || [], n = I.on = (I.on || 0) + 1, q = l[n * 3 % (l.length || 1)]; I.obra = q ? { b: q[0], t: q[1], L: I.lv[q[0]] || q[2], end: now + 15e4, total: 15e4, aj: [] } : null; } }
    papo.sim(db, who, f, now, I); if ((I.st || 0) > now) return; I.st = now + 8000; const E = evento(db, f, now), D = EVENTOS[E.k], tem = who.grubz.some(g => db.grub['G' + g.id]?.mora === f), feito = (q) => I.sim.reduce((a, s) => a + (q[s.id] || 0), 0), s = I.sim[(I.sn = (I.sn || 0) + 1) % I.sim.length]; if (!s) return;
    if (!tem || feito(I.roca.q) < META / 2) soma1(db, f, 'roca', s.id, 5, now); if (!E.ok && (!tem || feito(E.q) < D.g - D.t)) soma1(db, f, E.k, s.id, 10, now); if (!dono && D.c && soma(E.q) >= D.g / 2 && E.c < D.c) soma1(db, f, E.k, CHEFE, 10, now);
  }
  return { ops, mudar, turno, vistas, simula, nivel: (db, f) => nivel(db.ilha?.[f]?.xp) };
}
export const jobDe = id => traits(numG(id)).job;
export { NIVEIS };
