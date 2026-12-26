// Física dos objetos soltos: caem, rolam, batem em prédio, boiam no córrego e descem com a vazão.
import * as CANNON from 'cannon-es';
import { N, T, B, D, LH } from './data.js';
import * as G from './grid.js';
const H = N * T / 2, SURF = -.5, V = (x, y, z) => new CANNON.Vec3(x, y, z);
export class Physics {
  constructor() { const w = this.w = new CANNON.World({ gravity: V(0, -14, 0) }); w.broadphase = new CANNON.SAPBroadphase(w); w.allowSleep = true; w.defaultContactMaterial.friction = .35; w.defaultContactMaterial.restitution = .28; this.st = []; this.items = new Map(); this.movers = []; }
  rebuild(S) {
    this.S = S; this.fl = G.flow(S); this.st.forEach(b => this.w.removeBody(b)); this.st = [];
    const al = (x, z) => G.alt(S, x, z) * LH, add = (hx, hy, hz, x, y, z, q) => { const b = new CANNON.Body({ mass: 0, shape: new CANNON.Box(V(hx, hy, hz)), position: V(x, y, z) }); if (q) b.quaternion.setFromEuler(...q); this.w.addBody(b); this.st.push(b); };
    for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (G.land(S, x, z) && !G.canal(S, x, z)) { let e = x; const h = al(x, z); while (e + 1 < N && G.land(S, e + 1, z) && !G.canal(S, e + 1, z) && al(e + 1, z) === h) e++; add((e - x + 1) * T / 2, (h + 3) / 2, T / 2, (x + e + 1) * T / 2 - H, (h - 3) / 2, (z + .5) * T - H); x = e; }
    if (S.alt) for (let i = 0; i < N * N; i++) if (S.road[i]) { const x = i % N, z = i / N | 0, s = G.ramp(S, x, z); if (s < 0) continue; const [a, b] = G.SIDE[s], q = Math.atan(LH / T), l = Math.hypot(T, LH) / 2; add(a ? l : 1, .1, b ? l : 1, (x + .5) * T - H, al(x, z) + LH / 2 - .11, (z + .5) * T - H, [-b * q, 0, a * q]); }
    for (let i = 0; i < N * N; i++) if (S.canal[i]) { const x = i % N, z = i / N | 0; const h = al(x, z); add(1, (h + 1.2) / 2, 1, (x + .5) * T - H, (h - 4.8) / 2, (z + .5) * T - H); if (S.road[i]) add(1, .07, 1, (x + .5) * T - H, h - .08, (z + .5) * T - H); }
    for (const b of S.b) { const s = B[b.t].size; add(s - .35, 2, s - .35, (b.x + s / 2) * T - H, 2 + al(b.x, b.z), (b.z + s / 2) * T - H); }
    for (const d of S.deco) if (D[d.t].fit === 'lote') add(.7, .8, .7, (d.x + .5) * T - H, .8 + al(d.x, d.z), (d.z + .5) * T - H);
    for (const d of S.deco) if (d.t === 'rede') add(d.s ? .08 : .95, .5, d.s ? .95 : .08, (d.x + .5) * T - H, al(d.x, d.z) - .45, (d.z + .5) * T - H);
    for (const b of this.items.values()) { const p = b.position, x = Math.floor((p.x + H) / T), z = Math.floor((p.z + H) / T), h = G.canal(S, x, z) ? al(x, z) - 1.6 : G.groundAt(S, p.x, p.z); if (h > 0 && p.y < h) { p.y = h + .6; b.velocity.set(0, 0, 0); } b.wakeUp(); } // o chão subiu: quem estava em cima sobe junto
  }
  add(id, t, x, y, z) {
    const b = new CANNON.Body({ mass: t === 'pneu' ? .7 : 1, linearDamping: .12, angularDamping: .25, position: V(x, y, z), allowSleep: true, sleepSpeedLimit: .15, sleepTimeLimit: .8 });
    b.addShape(t === 'caixote' ? new CANNON.Box(V(.31, .3, .31)) : t === 'pato' ? new CANNON.Sphere(.34) : t === 'pneu' ? new CANNON.Cylinder(.42, .42, .26, 12) : new CANNON.Cylinder(.33, .33, .8, 12)); b.quaternion.setFromEuler(Math.random() * .3, Math.random() * 6, Math.random() * .3); b.angularVelocity.set(Math.random() * 2, 0, Math.random() * 2);
    b.duck = t === 'pato'; if (b.duck) b.angularDamping = .7; this.w.addBody(b); this.items.set(id, b); return b;
  }
  remove(id) { const b = this.items.get(id); if (b) { this.w.removeBody(b); this.items.delete(id); } }
  mover(r = .35) { const b = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, shape: new CANNON.Sphere(r) }); this.w.addBody(b); this.movers.push(b); return b; }
  kick(id, dx, dz, f = 5) { const b = this.items.get(id); if (b) { b.wakeUp(); b.velocity.set(dx * f, 5 + Math.random() * 2, dz * f); b.angularVelocity.set(dz * 9, Math.random() * 6 - 3, -dx * 9); } }
  blast(x, z, r = 4, f = 7) { for (const b of this.items.values()) { const dx = b.position.x - x, dz = b.position.z - z, d = Math.hypot(dx, dz); if (d < r) { b.wakeUp(); const k = (1 - d / r) * f / (d + .3); b.velocity.x += dx * k; b.velocity.z += dz * k; b.velocity.y += f * (1 - d / r) * .7; } } }
  step(dt, out) {
    for (const [id, b] of this.items) { const p = b.position, x = Math.floor((p.x + H) / T), z = Math.floor((p.z + H) / T);
      if (b.duck && b.sleepState !== 2) { const u = b.quaternion.vmult(V(0, 1, 0)); b.torque.x += -u.z * 3; b.torque.z += u.x * 3; } // pato é joão-bobo: sempre volta a ficar em pé
      const sf = SURF + G.alt(this.S, x, z) * LH; if (p.y < sf + .35 && G.canal(this.S, x, z)) { const sub = Math.min(1, (sf + .3 - p.y) / .6), [fx, fz] = this.fl.dir(x, z), cx = (x + .5) * T - H, cz = (z + .5) * T - H; b.wakeUp();
        if (sub > 0) { b.applyForce(V(0, b.mass * 14 * sub * 1.9, 0)); b.velocity.x += ((fx * 1.25 + (fz ? (cx - p.x) * .6 : 0)) - b.velocity.x) * dt * 2.2; b.velocity.z += ((fz * 1.25 + (fx ? (cz - p.z) * .6 : 0)) - b.velocity.z) * dt * 2.2; b.velocity.y *= 1 - dt * 3; b.angularVelocity.scale(1 - dt * 1.5, b.angularVelocity); } b.wet = 1; }
      if (p.y < (this.low ?? -4.6)) out(id, b);
    }
    this.w.step(1 / 60, dt, 3);
  }
}
