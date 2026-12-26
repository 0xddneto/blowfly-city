// Função do site publicado: recebe um relato e guarda no Postgres (Neon) ligado ao projeto na Vercel. Sem banco, avisa, e o navegador guarda para reenviar.
import { createHash } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { limpa, rede, POR_PESSOA, POR_JANELA, CHEIO } from '../src/relato.js';
const diz = (c, o) => Response.json(o, { status: c, headers: { 'cache-control': 'no-store' } });
const TABELAS = [
  'CREATE TABLE IF NOT EXISTS relato (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, quando timestamptz NOT NULL DEFAULT now(), tipo text NOT NULL, texto text NOT NULL, onde text, tela text, idioma text, quali text, nav text)',
  'CREATE TABLE IF NOT EXISTS relato_freio (chave text PRIMARY KEY, n int NOT NULL, ate timestamptz NOT NULL)'];
const CONTA = "INSERT INTO relato_freio AS f (chave,n,ate) VALUES ($1,1,now()+interval '10 minutes') ON CONFLICT (chave) DO UPDATE SET n=CASE WHEN f.ate<now() THEN 1 ELSE f.n+1 END, ate=CASE WHEN f.ate<now() THEN excluded.ate ELSE f.ate END RETURNING n";
let pronto = false;
// `q(texto, valores)` devolve as linhas. Devolve false quando algum freio segura. Banco cheio recusa o novo: nunca apaga um antigo.
export async function guarda(q, chave, b) {
  if (!pronto) { for (const t of TABELAS) await q(t, []); pronto = true; }
  await q('DELETE FROM relato_freio WHERE ate<now()', []);
  if ((await q(CONTA, [chave]))[0].n > POR_PESSOA || (await q(CONTA, ['janela']))[0].n > POR_JANELA) return false;
  return (await q('INSERT INTO relato (tipo,texto,onde,tela,idioma,quali,nav) SELECT $1::text,$2::text,$3::text,$4::text,$5::text,$6::text,$7::text WHERE (SELECT count(*) FROM relato)<$8::int RETURNING id', [b.tipo, b.texto, b.onde, b.tela, b.idioma, b.quali, b.nav, CHEIO])).length > 0;
}
export async function POST(req) {
  let o = ''; try { o = new URL(req.headers.get('origin')).host; } catch { } if (!o || o !== req.headers.get('host')) return diz(403, { error: 'Origem recusada' });
  if (!/^application\/json/.test(req.headers.get('content-type') || '') || +(req.headers.get('content-length') || 0) > 12000) return diz(415, { error: 'Formato recusado' });
  const t = await req.text(); let b = null; try { b = t.length <= 12000 && limpa(JSON.parse(t)); } catch { } if (!b) return diz(400, { error: 'Escreva um pouco mais' });
  const URL_ = process.env.DATABASE_URL; if (!URL_) return diz(503, { error: 'Banco ainda não ligado' });
  try {
    // O endereço vira um código que é apagado depois de 10 min: serve só para barrar enxurrada.
    const chave = createHash('sha256').update(rede((req.headers.get('x-forwarded-for') || '').split(',')[0]) + URL_).digest('hex').slice(0, 24), sql = neon(URL_);
    const ok = await guarda((s, v) => sql.query(s, v, { fetchOptions: { signal: AbortSignal.timeout(8000) } }), chave, b);
    return ok ? diz(200, { ok: 1 }) : diz(429, { error: 'Muitos relatos seguidos. Espere alguns minutos.' });
  } catch (e) { console.error('Relato:', e.code || e.name); return diz(502, { error: 'Algo falhou no servidor' }); }
}
