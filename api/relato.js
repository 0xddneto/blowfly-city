// Função do site publicado: recebe um relato e guarda no banco Redis ligado ao projeto na Vercel. Sem banco, avisa, e o navegador guarda para reenviar.
import { createHash } from 'node:crypto';
import { limpa, rede, POR_PESSOA, POR_JANELA, CHEIO } from '../src/relato.js';
const E = process.env, acha = f => { const k = Object.keys(E).find(k => f.test(k)); return k && E[k]; };
const URL_ = () => acha(/(KV_REST_API|REDIS_REST)_URL$/), TOKEN = () => acha(/(KV_REST_API|REDIS_REST)_TOKEN$/);
const diz = (c, o) => Response.json(o, { status: c, headers: { 'cache-control': 'no-store' } });
const banco = async l => { const r = await fetch(URL_() + '/multi-exec', { method: 'POST', headers: { authorization: 'Bearer ' + TOKEN(), 'content-type': 'application/json' }, body: JSON.stringify(l), signal: AbortSignal.timeout(6000) }), j = await r.json(); if (!r.ok || !Array.isArray(j) || j.some(x => x.error)) throw new Error('Banco recusou: ' + r.status); return j.map(x => x.result); };
export async function POST(req) {
  let o = ''; try { o = new URL(req.headers.get('origin')).host; } catch { } if (!o || o !== req.headers.get('host')) return diz(403, { error: 'Origem recusada' });
  if (!/^application\/json/.test(req.headers.get('content-type') || '') || +(req.headers.get('content-length') || 0) > 12000) return diz(415, { error: 'Formato recusado' });
  const t = await req.text(); let b = null; try { b = t.length <= 12000 && limpa(JSON.parse(t)); } catch { } if (!b) return diz(400, { error: 'Escreva um pouco mais' });
  if (!URL_() || !TOKEN()) return diz(503, { error: 'Banco ainda não ligado' });
  try {
    // O endereço vira um código que some em 10 min: serve só para barrar enxurrada.
    const q = 'relato:freio:' + createHash('sha256').update(rede((req.headers.get('x-forwarded-for') || '').split(',')[0]) + TOKEN()).digest('hex').slice(0, 24);
    const [n, , g] = await banco([['INCR', q], ['EXPIRE', q, '600', 'NX'], ['LLEN', 'relatos']]); let cheio = n > POR_PESSOA || g >= CHEIO;
    if (!cheio) { const [t] = await banco([['INCR', 'relato:janela'], ['EXPIRE', 'relato:janela', '600', 'NX']]); cheio = t > POR_JANELA; } if (cheio) return diz(429, { error: 'Muitos relatos seguidos. Espere alguns minutos.' });
    await banco([['LPUSH', 'relatos', JSON.stringify({ quando: new Date().toISOString(), ...b })]]); return diz(200, { ok: 1 });
  } catch (e) { console.error('Relato:', e.message); return diz(502, { error: 'Algo falhou no servidor' }); }
}
