import test from 'node:test';
import assert from 'node:assert/strict';
import { Passo, FOLGA } from '../src/passo.js';
// Anda de verdade e mede: escorregão do apoio encostado, tranco entre quadros e afastamento do corpo.
function mede(v, giro, fps, e = .72, seg = 6) {
  const p = new Passo(.2), dt = 1 / fps; let x = 0, z = 0, h = 0, t = 0, esc = 0, tranco = 0, longe = 0, ciclos = 0, f0 = p.f, ant = null;
  for (let i = 0; i < seg * fps; i++) { h += giro * dt; x += Math.sin(h) * v * dt; z += Math.cos(h) * v * dt; t += dt; p.anda(t, x, z, h, e); if (p.f < f0) ciclos++; f0 = p.f; const q = p.p.map(o => ({ ...o })); if (ant && i > fps) q.forEach((o, j) => { if (!o.ar && !ant[j].ar) esc = Math.max(esc, Math.hypot(o.X - ant[j].X, o.Z - ant[j].Z) / (v * dt)); tranco = Math.max(tranco, Math.hypot(o.x - ant[j].x, o.y - ant[j].y, o.z - ant[j].z)); longe = Math.max(longe, Math.hypot(o.x, o.z - [-.68, -.38, 0][j])); }); ant = q; }
  return { esc, tranco, longe, hz: ciclos / seg };
}
test('passo: apoio encostado não escorrega, reto ou em curva', () => { for (const [v, g] of [[.8, 0], [1.3, 0], [1.3, 1.5], [2.6, 0], [2.6, 2], [5.2, 0], [6.4, 1]]) for (const fps of [30, 60]) { const r = mede(v, g, fps, v > 3 ? 1.05 : .72); assert.ok(r.esc < .02, `v ${v} giro ${g} ${fps} fps: ${JSON.stringify(r)}`); assert.ok(r.longe <= FOLGA + 1e-6); assert.ok(r.tranco < (v > 2 ? .42 : .2), JSON.stringify([v, r])); assert.ok(r.hz > .8 && r.hz < 4.2, JSON.stringify([v, r])); } });
test('passo: parado descansa no lugar e salto de posição não estica o corpo', () => { const p = new Passo(); let t = 0; for (let i = 0; i < 60; i++) p.anda(t += .016, 0, i * .02, 0, 1); for (let i = 0; i < 120; i++) p.anda(t += .016, 0, 1.18, 0, 1); assert.ok(Math.abs(p.p[0].z + .68) < .01 && p.p[2].y < .001); p.anda(t += .016, 50, 50, 1, 1); assert.equal(p.p[2].z, 0); });
