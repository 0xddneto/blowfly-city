// Banco em SQLite. Tudo fica em memória e cada ação grava só o que mudou, em uma transação.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { newDb } from '../src/realm.js';
export function openStore(file) {
  const q = new DatabaseSync(file); q.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS doc(kind TEXT, id TEXT, body TEXT NOT NULL, PRIMARY KEY(kind,id)) WITHOUT ROWID; CREATE TABLE IF NOT EXISTS session(token TEXT PRIMARY KEY, acc TEXT NOT NULL, exp INTEGER NOT NULL); CREATE TABLE IF NOT EXISTS log(ts INTEGER NOT NULL, acc TEXT, fly INTEGER, ops TEXT, delta TEXT); CREATE TABLE IF NOT EXISTS relato(id INTEGER PRIMARY KEY, ts INTEGER NOT NULL, body TEXT NOT NULL); CREATE INDEX IF NOT EXISTS log_fly ON log(fly, ts); CREATE INDEX IF NOT EXISTS session_acc ON session(acc, exp)');
  const db = newDb(); for (const r of q.prepare('SELECT * FROM doc').all()) if (db[r.kind]) db[r.kind][r.id] = JSON.parse(r.body); const put = q.prepare('INSERT INTO doc VALUES(?,?,?) ON CONFLICT(kind,id) DO UPDATE SET body=excluded.body'), del = q.prepare('DELETE FROM doc WHERE kind=? AND id=?'), log = q.prepare('INSERT INTO log VALUES(?,?,?,?,?)');
  return { db, q, flush() { if (!db.dirty?.size && !db.led?.length) return; db.dirty ||= new Set(); q.exec('BEGIN'); try { for (const k of db.dirty) { const i = k.indexOf(':'), a = k.slice(0, i), b = k.slice(i + 1); if (db[a][b] === undefined) del.run(a, b); else put.run(a, b, JSON.stringify(db[a][b])); } for (const l of db.led || []) log.run(...l); q.exec('COMMIT'); db.dirty.clear(); db.led = []; } catch (e) { q.exec('ROLLBACK'); throw e; } }, close: () => q.close(),
    // Cópia consistente com o servidor ligado. Guarda as últimas `keep` e o histórico de 30 dias.
    backup(dir, keep = 14) {
      mkdirSync(dir, { recursive: true }); const f = join(dir, `jogo-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.db`); if (existsSync(f)) return f; q.prepare('VACUUM INTO ?').run(f); q.prepare('DELETE FROM log WHERE ts<?').run(Date.now() - 30 * 864e5);
      const l = readdirSync(dir).filter(n => /^jogo-[\d-]+\.db$/.test(n)).sort(); for (const n of l.slice(0, Math.max(0, l.length - keep))) rmSync(join(dir, n)); return f;
    } };
}
