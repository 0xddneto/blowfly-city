// Chat privado de cada ilha. Entra quem tem Grub morando nela e o dono do BlowFly, que é o moderador.
// Quem se muda só vê o que foi dito depois da chegada. Se o BlowFly for vendido, a conversa antiga é apagada.
export const CHAT = { MAX: 200, GUARDA: 80, VEZES: 5, JANELA: 10000, CALA: [0, 1, 24] };
export const GIFS = ['danca', 'pulo', 'giro', 'choro', 'festa', 'raiva', 'sono', 'oi', 'lanche', 'bundada', 'voa', 'risada', 'nojo', 'amor', 'rei', 'nao'];
export const EMOJIS = ['😀', '😂', '🤣', '😎', '😍', '😭', '😡', '🤢', '🤮', '🤯', '😴', '🤔', '😱', '🥳', '😈', '👻', '💀', '👽', '🤖', '💩', '🪰', '🪱', '🐛', '🦠', '🕷️', '🦟', '🐙', '🐟', '👍', '👎', '👏', '🙏', '💪', '👊', '✌️', '👋', '👀', '❤️', '💚', '💜', '💔', '🔥', '💥', '✨', '⭐', '🏆', '🎉', '🎮', '🍔', '🍕', '🍄', '🌽', '🌊', '☣️', '⚗️', '🛠️', '🏗️', '🏝️', '💰', '👑'];
const DOM = 'com|net|org|io|xyz|app|gg|co|me|link|eth|info|site|online|shop|store|dev|fun|click|top|live|pro|finance|market|cash|br|ru|ly|to|sh|tv|vip|club|art|nft|run|page|cc|biz|world|space|website|tech';
const LINK = new RegExp(`(https?|ftp|wss?|ipfs):|\\bwww\\.|[\\p{L}\\d-]\\s?\\.\\s?(${DOM})(?![\\p{L}\\d])|0x[0-9a-f]{40}`, 'iu');
// Tira caracteres invisíveis e os que invertem o texto, e junta espaços.
export const limpaFala = x => typeof x !== 'string' ? '' : [...x.slice(0, 2000).normalize('NFC').replace(/[\u3164\u115f\u1160\uffa0]/g, ' ').replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').replace(/[\u200b\u200e\u200f\u2028-\u202e\u2060-\u2069\ufeff\u00ad]/g, '').replace(/\p{M}{4,}/gu, '').replace(/\s+/g, ' ').trim()].slice(0, CHAT.MAX).join('');
// O filtro ignora caracteres invisíveis: um deles no meio do endereço não disfarça o link.
const OCULTO = /[\p{Cf}\p{Default_Ignorable_Code_Point}]/gu;
export const temLink = x => { const n = x.normalize('NFKC'); return [n, n.replace(OCULTO, ''), n.replace(OCULTO, ' ')].some(s => LINK.test(s)); };
const SIM = 9; // quantas falas prontas a demonstração tem, em ui13.js

export function chat({ no, touch }) {
  const novo = dono => ({ dono, seq: 0, m: [], mudo: {}, env: {}, so: 0 }), eDono = (db, who, f) => who.flies.includes(f) && db.city[f]?.owner === who.acc;
  const meus = (db, who, f) => who.grubz.map(g => 'G' + g.id).filter(id => db.grub[id]?.acc === who.acc && db.grub[id].mora === f);
  // Confere quem é a cada chamada: vendeu a NFT ou mudou de ilha, perdeu a conversa na hora.
  function entra(db, who, f) {
    f = +f; const c = Number.isInteger(f) && Object.hasOwn(db.city, f) && db.city[f]; if (!c?.owner) no('Ninguém mora nesta cidade'); const own = eDono(db, who, f), ids = meus(db, who, f); if (!own && !ids.length) no('Este chat é só de quem mora na ilha');
    db.chat ||= {}; if (db.chat[f]?.dono !== c.owner) db.chat[f] = novo(c.owner); return { f, C: touch(db, 'chat', f), own, ids, desde: own ? 0 : Math.min(...ids.map(i => db.grub[i].desde || 0)) };
  }
  const calado = (C, acc, now) => (C.mudo[acc]?.ate || 0) > now;
  function ver({ f, C, own, ids, desde }, who, now) {
    return { f, own: own ? 1 : 0, so: C.so, ids, calado: calado(C, who.acc, now) ? C.mudo[who.acc].ate : 0, mudos: own ? Object.values(C.mudo).filter(m => m.ate > now).map(m => ({ q: m.q, ate: m.ate })) : [],
      m: C.m.filter(m => m.at >= desde && (own || !m.ap)).map(m => ({ ...(m.ap ? { ap: 1 } : {}), i: m.i, q: m.q, k: m.k, x: m.x, at: m.at, eu: m.a === who.acc ? 1 : 0, d: own ? m.d?.length || 0 : m.d?.includes(who.acc) ? 1 : 0 })) };
  }
  const poe = (C, a, q, k, x, now) => { C.m.push({ i: ++C.seq, a, q, k, x, at: now }); if (C.m.length > CHAT.GUARDA) C.m.splice(0, C.m.length - CHAT.GUARDA); };
  const acha = (e, i) => e.C.m.find(m => m.i === i && m.at >= e.desde && (e.own || !m.ap)) || no('Esta mensagem não existe mais'), manda = e => e.own || no('Só o dono da ilha modera o chat');
  const ops = {
    chat(db, who, now, { f }) { return { chat: ver(entra(db, who, f), who, now) }; },
    // id: qual Grub fala. Sem id, fala o Chefão. k: 't' texto ou 'g' GIF da lista do jogo.
    dizer(db, who, now, { f, k, x, id }) {
      const e = entra(db, who, f), { C } = e; if (id ? !e.ids.includes(id) : !e.own) no('Este Grub não mora nesta ilha'); if (calado(C, who.acc, now)) no('O dono da ilha silenciou você por um tempo'); if (C.so && !e.own) no('Agora só o Chefão pode falar');
      if (k === 'g') { if (!GIFS.includes(x)) no('GIF inválido'); } else { k = 't'; x = limpaFala(x); if (!x) no('Escreva alguma coisa'); if (temLink(x)) no('Links e endereços de carteira não entram no chat'); }
      C.env ||= {}; for (const a in C.env) if (!(C.env[a] = C.env[a].filter(t => now - t < CHAT.JANELA)).length) delete C.env[a]; const env = C.env[who.acc] || []; // conta os envios à parte: apagar não devolve a vez
      if (env.length >= CHAT.VEZES) no('Calma! Espere alguns segundos.'); C.env[who.acc] = [...env, now]; poe(C, who.acc, id || 'C' + e.f, k, x, now); return { chat: ver(e, who, now) };
    },
    // O que o morador apaga some para todos, menos para o moderador, que ainda pode silenciar o autor. O dono apaga de vez.
    apagar(db, who, now, { f, i }) { const e = entra(db, who, f), m = acha(e, i); if (m.a !== who.acc) manda(e); if (e.own) e.C.m = e.C.m.filter(q => q !== m); else m.ap = 1; return { chat: ver(e, who, now) }; },
    // h: 1 ou 24 horas. Zero devolve a voz. Vale para a pessoa, não só para o Grub que falou.
    calar(db, who, now, { f, i, q, h }) {
      const e = entra(db, who, f); manda(e); if (!CHAT.CALA.includes(h)) no('Tempo inválido'); if (!h) { for (const a in e.C.mudo) if (e.C.mudo[a].q === q) delete e.C.mudo[a]; return { chat: ver(e, who, now) }; }
      const m = acha(e, i); if (m.a === who.acc) no('Você não pode silenciar a si mesmo'); e.C.mudo[m.a] = { ate: now + h * 36e5, q: m.q }; for (const a in e.C.mudo) if (e.C.mudo[a].ate <= now) delete e.C.mudo[a]; return { chat: ver(e, who, now) };
    },
    trancar(db, who, now, { f, v }) { const e = entra(db, who, f); manda(e); e.C.so = v ? 1 : 0; return { chat: ver(e, who, now) }; },
    denunciar(db, who, now, { f, i }) { const e = entra(db, who, f), m = acha(e, i); if (m.a === who.acc) no('Esta mensagem é sua'); m.d ||= []; if (!m.d.includes(who.acc)) m.d.push(who.acc); return { chat: ver(e, who, now) }; },
  };
  // Número da última fala que esta conta pode ver e não escreveu, para o aviso de mensagem nova.
  const ult = (db, who, f) => { const C = db.chat?.[f]; if (!C || C.dono !== db.city[f]?.owner) return 0; const own = eDono(db, who, f), ids = meus(db, who, f); if (!own && !ids.length) return 0; const de = own ? 0 : Math.min(...ids.map(i => db.grub[i].desde || 0)); return C.m.findLast(m => m.a !== who.acc && m.at >= de && !m.ap)?.i || 0; };
  // Demonstração: os moradores simulados cumprimentam e respondem. Guardam só o número da fala, que a tela traduz.
  function sim(db, who, f, now, I) {
    const g = I.sim; if (!g?.length || !db.city[f]?.owner) return; db.chat ||= {}; const dono = db.city[f].owner; if (db.chat[f]?.dono !== dono) db.chat[f] = novo(dono); const C = db.chat[f], fala = (n, k, x) => { const s = g[n % g.length], a = 'sim' + s.id; if (!calado(C, a, now)) poe(C, a, s.id, k, x, now); };
    if (!C.seq) { C.m = []; fala(0, 's', 0); fala(1, 's', 1); fala(1, 'g', 'oi'); return; }
    const u = C.m.at(-1); if (u && u.a === who.acc && now - u.at > 2500 && !C.so) { const n = C.seq; if (n % 3 === 2) fala(n, 'g', GIFS[n * 7 % GIFS.length]); else fala(n, 's', 2 + n % (SIM - 2)); }
  }
  return { ops, ult, sim };
}
