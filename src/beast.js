// Criatura da maré: cabeça e mandíbula separadas, para a boca abrir de verdade antes do ataque.
import * as THREE from 'three';
import { Kit, C, mix } from './kit.js';
import * as p from './props.js';
import { VENOM, BEAST } from './data.js';
const cache = new Map(), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
function geo(v) {
  let c = cache.get(v); if (c) return c; const B = BEAST[v], sk = B.skin, sl = VENOM[v].hex, h = new Kit(v * 9), j = new Kit(v * 9 + 1), a = new Kit(v * 9 + 2), dk = mix(sk, '#1a1030', .4);
  h.sph('flesh', sk, 2, 0, .7, -.3, { sy: .82, sz: 1.2, seg: 20, sv: 13, f: (q, w) => 1 + .05 * Math.sin(q * 6 + w * 9) }); h.sph('flesh', mix(sk, '#fff', .12), 1.5, 0, .45, 1.5, { sy: .55, sz: 1.35, seg: 18, sv: 11 }); h.sph('flesh', '#5a1030', 1.45, 0, -.05, .9, { sy: .42, sz: 1.5, seg: 14, sv: 8 });
  const teeth = (k, y, up, n) => { for (let i = 0; i < n; i++) { const q = -1.45 + 2.9 * i / (n - 1), big = i % 3 === 1 ? 1.35 : 1; k.cyl('plain', C.bone, .17 * big, .01, .72 * big, Math.sin(q) * 1.32, y, 1.55 + Math.cos(q) * 1.75, { seg: 6, rx: up ? 0 : Math.PI, rz: (up ? -1 : 1) * Math.sin(q) * .12 }); } };
  teeth(h, .22, 0, 11); for (const s of [-1, 1]) { p.eyeball(h, s * 1.15, 1.75, .75, .62, s * .35, sl); h.sph('flesh', dk, .7, s * 1.18, 2.12, .55, { sy: .42, seg: 12, sv: 7, rz: -s * .35 }); h.sph('plain', '#1a0a18', .13, s * .4, .95, 3.25, { seg: 7, sv: 5 }); h.quad('wing', mix(sl, '#fff', .3), [s * 1.6, 1.1, -.6], [s * 1.6, -.6, -.9], [s * 3.5, -.3, -2], [s * 3.3, 2.2, -1.7], { uv: [[0, 1], [0, 0], [1, 0], [1, 1]], em: .5 }); }
  h.tube('flesh', sk, [[0, .4, -1], [0, -.8, -2.6], [0, -4, -2.8], [0, -8, -1.4], [0, -13, 0]], w => 1.45 + w * .75, { col2: dk, seg: 14, sv: 24 }); for (let i = 0; i < 7; i++) { h.cyl('plain', C.bone, .3 - i * .02, .01, 1.1 - i * .07, 0, 2.1 - i * 1.15, -1.1 - Math.min(i, 3) * .95, { rx: -.8 - i * .12, seg: 6 }); for (const s of [-1, 1]) h.sph('slime', sl, .24, s * 1.35, -1.4 - i * 1.1, -1.7 - (i < 4 ? .2 * i : .7 - (i - 4) * .3), { em: 2.2, seg: 8, sv: 5 }); }
  p.drip(h, .7, .1, 2.6, 1, .13, sl); p.drip(h, -.9, .1, 2.2, .7, .1, sl);
  if (v === 1) for (const [x, y, z, s] of [[0, 2.2, -.5, 1.5], [-.9, 2.1, -1.3, 1], [1, 1.9, -1.5, 1.1]]) p.mushroom(h, x, y, z, s, '#ffa02a', .8);
  if (v === 2) for (let i = 0; i < 6; i++) h.tube('flesh', '#c04ad8', [[(i - 2.5) * .5, .1, 2.9], [(i - 2.5) * .7, -.8, 3.4], [(i - 2.5) * .8, -1.9, 3]], w => .17 * (1 - w * .8), { seg: 6 });
  if (v === 3) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) h.tube('plain', '#3a2a30', [[s * (1 + i * .3), 1.9 - i * .5, -.6 - i * .5], [s * (2 + i * .4), 2.8 - i * .3, -.9], [s * (1.9 + i * .5), 4 - i * .8, -.4]], w => .36 * (1 - w * .92), { seg: 8, col2: '#ff8a1a' });
  if (v === 4) for (const [x, y, z, r] of [[0, 2.45, .5, .55], [-.55, 2.6, -.5, .35], [.6, 2.55, -.55, .4], [0, 1.45, 2, .32]]) p.eyeball(h, x, y, z, r, x * .4, '#ffe02a');
  j.sph('flesh', dk, 1.45, 0, -.35, 1.75, { sy: .42, sz: 1.5, seg: 18, sv: 9 }); j.sph('flesh', '#ff5a8a', .8, 0, .1, 1.6, { sy: .3, sz: 1.7, seg: 12, sv: 7 }); teeth(j, -.1, 1, 9); p.drip(j, 0, -.6, 3.3, 1.1, .14, sl);
  for (let i = 0; i < 3; i++) p.tentacle(a, Math.cos(i * 2.1 + .5) * 4.6, -1.4, Math.sin(i * 2.1 + .5) * 4, 1.57 - i * 2.1, 3.8 + i, .5, mix(sk, sl, .25)); cache.set(v, c = [h.geo(), j.geo(), a.geo()]); return c;
}
export class Beast {
  constructor(w, v) { this.w = w; this.v = v; const [h, j, a] = geo(v); this.g = new THREE.Group(); this.jaw = w.mesh(j, false); this.jaw.position.set(0, .1, -.3); this.g.add(w.mesh(h, false), this.jaw); this.arms = w.mesh(a, false); w.scene.add(this.g, this.arms); this.up = 0; this.open = 0; this.hit = 0; this.yaw = 0; this.far(); }
  // No mapa ela surge atrás da ilha, de frente para a câmera inicial.
  far() { let r = 12; while (!this.w.sea.free(-r * .74, -r * .67, 6.5) && r < 80) r += 1; this.x = -r * .74; this.z = -r * .67; this.yaw = Math.atan2(-this.x, -this.z); }
  // to = para onde olha; up/open = alvos de altura e de boca.
  step(dt, t, to, up, open) {
    const w = this.w, y0 = this.up; this.up = damp(this.up, up, up ? 2.2 : 3.4, dt); this.open = damp(this.open, open, 11, dt); this.hit = Math.max(0, this.hit - dt * 6); if (to) { const d = Math.atan2(to[0] - this.x, to[1] - this.z) - this.yaw; this.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 4); }
    const y = w.sy - 8 + this.up * 13.2 + Math.sin(t * 1.4) * .35 * this.up; this.g.position.set(this.x + Math.sin(t * .8) * .5, y, this.z + Math.cos(t * .7) * .5); this.g.rotation.set(-.12 * this.open + Math.sin(t * 1.1) * .05, this.yaw + Math.sin(this.hit * 20) * .06, Math.sin(t * .9) * .06, 'YXZ'); this.g.scale.setScalar(1.15 + this.hit * .05); this.jaw.rotation.x = .08 + this.open * .75;
    this.arms.position.set(this.x, w.sy - 6.5 * (1 - this.up) + Math.sin(t * 1.2) * .3, this.z); this.arms.rotation.set(Math.sin(t) * .06, this.yaw + Math.sin(t * .5) * .3, Math.cos(t * 1.3) * .06); this.g.visible = this.arms.visible = this.up > .03;
    if (Math.abs(this.up - y0) > dt * .12) { const c = VENOM[this.v].hex; for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28; w.fx.jet(this.x + Math.cos(a) * 2.6, w.sy + .3, this.z + Math.sin(a) * 2.6, Math.cos(a) * 2, Math.sin(a) * 2, 4.5, c, w.sy); } if (w.fr % 4 === 0) w.fx.burst(this.x, w.sy, this.z, mix(c, '#dfe8c0', .5), 7, 4, .9); }
  }
  splash() { const w = this.w, c = VENOM[this.v].hex; w.fx.spark(this.x, w.sy + .5, this.z, c, 60, 11, .34, w.sy); w.fx.burst(this.x, w.sy, this.z, mix(c, '#dfe8c0', .5), 24, 7, 1.2); }
  remove() { this.w.scene.remove(this.g, this.arms); }
}
const lg = {}; export const lootGeo = (t, v) => lg[t + v] ||= (() => { const k = new Kit(5), sl = VENOM[v].hex;
  if (t === 'perola') { k.sph('plain', '#8a7aa8', .62, 0, .06, 0, { sy: .4, seg: 12, sv: 6, f: a => 1 + .08 * Math.sin(a * 9) }); k.push(0, .16, -.45, 0, 1, -.9); k.sph('plain', '#a890c8', .62, 0, .1, .42, { sy: .35, seg: 12, sv: 6, f: a => 1 + .08 * Math.sin(a * 9) }); k.pop(); k.sph('slime', '#e8d0ff', .27, 0, .38, .1, { em: 2.6, seg: 12, sv: 8 }); }
  if (t === 'bau') { k.box('plank', '#8a5a35', .95, .42, .62, 0, 0, 0); k.box('plank', '#a8683a', .95, .3, .62, 0, .5, -.2, { rx: -.6 }); for (const x of [-.36, .36]) k.box('metal', '#ffb02a', .1, .45, .66, x, 0, 0); for (let i = 0; i < 6; i++) k.cyl('plain', '#b9ff2a', .13, .13, .05, (i % 3 - 1) * .24, .42 + (i > 2 ? .05 : 0), i > 2 ? .1 : -.1, { em: 1.4, seg: 10, rx: .3 }); }
  if (t === 'gosmento') { k.sph('slime', sl, .55, 0, .1, 0, { sy: .7, em: 1.1, seg: 12, sv: 7, f: a => 1 + .12 * Math.sin(a * 4) }); p.eyeball(k, .12, .42, .34, .2, .2, '#ff2a4a'); k.tube('plain', C.bone, [[-.5, .2, 0], [0, .62, -.1], [.5, .25, -.1]], .07); }
  if (t === 'motor') { k.box('metal', C.rust, .8, .4, .5, 0, .05, 0); for (const x of [-.25, 0, .25]) k.cyl('metal', C.steel, .1, .1, .3, x, .42, 0, { seg: 8 }); k.torus('metal', C.ink, .2, .06, .45, .25, 0, { rz: 1.57, seg: 12, sv: 5 }); k.sph('slime', sl, .3, -.2, .5, .1, { sy: .4, em: .9 }); } return k.geo(); })();
