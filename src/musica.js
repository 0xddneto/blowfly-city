// Motor da música: vira dist/musica.js, carregado só depois que o jogo abre. Quem chama é src/trilha.js.
// Sons gravados: Versilian Community Sample Library (CC0). Relógio e instrumentos: Tone.js (MIT).
import * as Tone from 'tone';
import { CENAS, TOQUES } from './partitura.js';
const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, midi = n => { const [, l, s, o] = /^([a-g])([#b]?)(\d)$/.exec(n); return PC[l] + (s === '#' ? 1 : s === 'b' ? -1 : 0) + 12 * (+o + 1); }, hz = m => 440 * 2 ** ((m - 69) / 12), db = Tone.dbToGain;
const VOL = { mar: -9, sax: -13, oca: -14, sino: -17 }, ECO = { mar: .16, sax: .1, oca: .3, sino: .4 };
const LADO = { mar: -.35, sax: .15, oca: .4, sino: -.2 }, BLADO = { prato: .35, pratinho: .35, aberto: .35, choc1: -.45, choc2: .45, palma: .2, chocalho: -.4, vaca: .5, bigorna: -.4, freio: .45, madeira: -.5, aro: .2, flexa: .3 };
const BAT = { bumbo: -7, bumbinho: -9, caixa: -8, caixinha: -12, aro: -13, prato: -16, pratinho: -18, aberto: -17, choc1: -14, choc2: -16, palma: -11, chocalho: -15, vaca: -20, bigorna: -19, freio: -18, madeira: -18, explode: -15, cresce: -17, flexa: -21 };
// Monta a orquestra no contexto de som atual. Serve para tocar no jogo e para gravar em arquivo nos testes.
function orquestra(sons, tr) {
  const mestre = new Tone.Gain(1), lim = new Tone.Limiter(-3).toDestination(), cola = new Tone.Compressor({ threshold: -18, ratio: 2.5, attack: .02, release: .2 }), sala = new Tone.Reverb({ decay: 1.6, preDelay: .02, wet: 1 }), abafa = new Tone.Filter(3200, 'lowpass');
  cola.chain(new Tone.Gain(db(-5)), mestre, lim); sala.chain(abafa, cola); const canal = {}, eco = {}, notas = {};
  for (const i in VOL) { canal[i] = new Tone.Gain(db(VOL[i])).connect(new Tone.Panner({ pan: LADO[i], channelCount: 1 }).connect(cola)); eco[i] = new Tone.Gain(ECO[i]).connect(sala); canal[i].connect(eco[i]); notas[i] = Object.keys(sons).filter(k => k.startsWith(i + '_')).map(k => [midi(k.slice(i.length + 1).toLowerCase()), sons[k]]); }
  const bat = new Tone.Gain(1).connect(cola), batEco = new Tone.Gain(.07).connect(sala); bat.connect(batEco); const lados = {}; for (const k in BLADO) lados[k] = new Tone.Panner({ pan: BLADO[k], channelCount: 1 }).connect(bat);
  const solta = (buf, out, t, g, r = 1, d) => { const s = new Tone.ToneBufferSource({ context: mestre.context, url: buf, playbackRate: r, fadeOut: .05 }).connect(out); s.start(t, 0, d, g); return s; };
  const nota = (i, m, t, g = 1, d) => { let b = notas[i][0]; for (const q of notas[i]) if (Math.abs(q[0] - m) < Math.abs(b[0] - m)) b = q; return solta(b[1], canal[i], t, g, hz(m) / hz(b[0]), d); };
  const bate = (k, t, g = 1) => solta(sons[k], lados[k] || bat, t, g * db(BAT[k]), .985 + Math.random() * .03);
  let cena = null, quer = null, p = 0, volta = 0, toque = null, tp = 0;
  const poe = (C, compasso, i, t, b) => {
    const s = 60 / C.bpm / 4, at = t + (i % 2 ? s * (C.gingado || 0) : 0), v = () => .88 + Math.random() * .16, ch = C.acordes && C.acordes[compasso % C.acordes.length];
    for (const [ins, linhas, g, oit = 0] of C.vozes || []) { const l = linhas[compasso % linhas.length]; if (!l) continue; const n = l[i]; if (!n || n === '.') continue; let f = i + 1; while (f < l.length && l[f] === '.') f++; const d = ins === 'oca' ? Math.min(1.7, (f - i) * s * .96) : undefined; for (const x of n.split('+')) nota(ins, midi(x) + 12 * oit, at, g * v(), d); }
    if (ch) for (const [ins, ps, g] of C.acomp || []) for (const [q, graus] of ps) if (q === i) for (const x of graus) nota(ins, ch[0] + (typeof x === 'number' ? x : x === 't' ? ch[1] : x === 'T' ? ch[1] + 12 : 0), at, g * v());
    for (const [k, l, g = 1, cada = 1, qual = 0] of C.bateria || []) if (compasso % cada === qual && l[i] !== '.' && l[i] !== undefined) bate(k, at, g * (l[i] === 'x' ? 1 : .55) * v());
  };
  tr.scheduleRepeat(t => {
    if (toque) { if (tp >= toque.passos) { toque = null; cena = null; } else { poe(toque, tp >> 4, tp & 15, t); tp++; return; } }
    if (quer !== null && (cena === null || p % 8 === 0)) { cena = quer; quer = null; p = 0; volta = 0; if (cena) tr.bpm.setValueAtTime(CENAS[cena].bpm, t); }
    if (!cena) return; const C = CENAS[cena], n = C.compassos * 16; poe({ ...C, vozes: C.vozes.filter(q => q[4] === undefined || q[4] === volta % 2) }, p >> 4, p & 15, t); if (++p >= n) { p = 0; volta++; }
  }, '16n', 0);
  return { mestre, pronto: sala.ready, cena(k) { if (k !== (quer ?? cena) && (CENAS[k] || k === '')) quer = k; }, toca(k) { const seg = quer ?? cena; toque = TOQUES[k]; tp = 0; tr.bpm.value = toque.bpm; cena = null; quer = seg; }, get atual() { return toque ? 'toque' : cena; } };
}
const abre = async pacote => { const o = {}; await Promise.all(Object.entries(pacote).map(async ([k, b]) => { o[k] = new Tone.ToneAudioBuffer(await Tone.getContext().decodeAudioData(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer)); })); return o; };
let O = null;
window.BFMUS = {
  // clockSource 'timeout': o relógio padrão usa um arquivo embutido que a regra de segurança do servidor proíbe.
  async liga(pacote) { Tone.setContext(new Tone.Context({ clockSource: 'timeout', latencyHint: 'playback', lookAhead: .2, updateInterval: .06 })); const s = await abre(pacote); O = orquestra(s, Tone.getTransport()); O.mestre.gain.value = 0; await O.pronto; Tone.start().catch(() => {}); Tone.getTransport().start('+0.1'); },
  cena: k => O?.cena(k), toque: k => O?.toca(k), volume: (v, t = .6) => O?.mestre.gain.rampTo(v, t), pausa: x => { const c = Tone.getContext().rawContext; return (x ? c.suspend() : c.resume()).catch(() => {}); }, get atual() { return O?.atual; },
  // Grava um trecho em memória, sem tocar nada. Usado para medir a música sem caixa de som.
  async grava(pacote, k, seg) { const s = await abre(pacote), b = await Tone.Offline(async ({ transport }) => { const q = orquestra(s, transport); await q.pronto; if (TOQUES[k]) { q.cena('calma'); q.toca(k); } else q.cena(k); transport.start(0); }, seg, 2, 44100); return [b.getChannelData(0), b.getChannelData(1)]; },
};
