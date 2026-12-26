// Vida e lixo do mar tóxico: boias de sucata, tentáculos, barbatanas e um peixe que salta. Tudo desvia da costa.
import * as THREE from 'three';
import { Kit, C, mix } from './kit.js';
import * as p from './props.js';
import { SEA } from './ground.js';
import { rng } from './state.js';
import { VENOM } from './data.js';
let lvl = SEA; // nível atual do mar, muda com a maré
const wave = (x, z, t) => lvl + Math.sin(x * .22 + t * .7) * .16 + Math.cos(z * .19 - t * .6) * .16, G = {
  tambor(k) { k.push(0, -.35, 0, 0, 1.5, .9); p.barrel(k, 0, -.3, 0, 1, C.yellow); k.sph('slime', C.slime, .3, 0, .5, 0, { sy: .4, em: 1 }); k.pop(); },
  bolsa(k) { for (let i = 0; i < 5; i++) k.sph('plain', mix('#4a3f5c', '#2f6a5a', i / 5), .5 + (i % 3) * .18, Math.cos(i * 1.3) * .8, -.1, Math.sin(i * 1.3) * .7, { sy: .6, seg: 8, sv: 5 }); p.tire(k, .3, .2, 0, 1.2); p.pipe(k, [[-1, -.2, 0], [-.6, .5, .2], [.2, .7, .3]], .12); },
  barco(k) { k.push(0, 0, 0, 0, 1, .12, .3); k.box('plank', '#a8683a', 1.3, .6, 3, 0, -.45, 0, { tx: 1.25, tz: 1.12, bot: 1 }); k.box('plank', '#5a3a2a', 1.3, .06, 3, 0, .02, 0); k.box('metal', '#e2703a', .9, .9, .9, 0, .1, -.5, { tx: .9 }); k.box('plank', '#7a4a2a', .1, 2.2, .1, 0, .1, .7); k.card('stripe', '#ff5a8a', 1.1, 1.1, .55, 1, .7, { soft: .2 }); k.sph('slime', C.slime, .5, .1, .05, 1, { sy: .3, em: .9 }); k.pop(); },
  osso(k) { k.sph('plain', C.bone, .9, 0, .1, 0, { sx: .8, sy: .7, sz: 1.2 }); for (const s of [-1, 1]) k.sph('slime', C.acid, .22, s * .4, .25, .82, { em: 2 }); for (let i = 0; i < 4; i++) k.torus('plain', C.bone, .75 - i * .1, .09, 0, -.15, -1.3 - i * .55, { rx: 1.57, seg: 12, sv: 5, arc: .5 }); },
  polvo(k, c) { for (let i = 0; i < 4; i++) p.tentacle(k, Math.cos(i * 1.57) * 1.1, -.8, Math.sin(i * 1.57) * 1.1, 1.57 - i * 1.57, 3 + (i % 2) * 1.4, .42, ['#a04ad8', '#d04aa8', '#5a4ae0', '#e0607a'][i]); k.sph('flesh', '#8a3ac0', 1, 0, -.3, 0, { sy: .8 }); p.eyeball(k, 0, .35, .7, .5, 0, c); },
  barbatana(k) { k.tube('flesh', '#4a6a8a', [[0, -.4, -1.4], [0, -.05, 0], [0, -.35, 1.6]], w => .5 * Math.sin(w * 3) + .05, { seg: 9 }); k.quad('flesh', '#5a3a8a', [0, 0, .7], [0, 0, -.7], [0, 1.3, -.8], [0, 1.2, -.5], {}); p.eyeball(k, .32, .1, 1, .17, .9, C.acid); p.eyeball(k, -.32, .1, 1, .17, -.9, C.acid); },
  peixe(k) { k.sph('flesh', '#ff7a4a', .6, 0, 0, 0, { sx: .6, sz: 1.5, sy: .85 }); k.quad('flesh', '#c04aff', [0, 0, -.8], [0, .7, -1.5], [0, 0, -1.25], [0, -.7, -1.5]); k.quad('flesh', '#c04aff', [0, .4, .3], [0, 1, -.2], [0, .5, -.5], [0, .4, -.4]); for (const s of [-1, 1]) p.eyeball(k, s * .3, .2, .5, .2, s * .9, '#ff2a4a'); p.eyeball(k, 0, .5, .45, .15, 0, '#8dff12'); for (let i = -1; i < 2; i++) k.cyl('plain', '#fff2cf', .05, .005, .2, i * .12, -.25, .85, { seg: 4, rx: .6 }); },
};
export class Sea {
  constructor(w) {
    this.w = w; this.r = rng(77); const add = (t, n, o = {}) => Array.from({ length: n }, () => { const k = new Kit(this.r() * 999); G[t](k, '#ffe02a'); const m = w.mesh(k.geo(), false); w.scene.add(m); return { m, t, ph: this.r() * 6, ...o }; });
    this.drift = [...add('tambor', 6), ...add('bolsa', 3), ...add('barco', 1), ...add('osso', 2)]; this.pol = add('polvo', 3); this.fin = add('barbatana', 2); this.fish = add('peixe', 1)[0]; this.fish.m.visible = false; this.fish.cd = 3;
  }
  // rects: terrenos existentes. d: distância mínima da costa.
  free(x, z, d) { return this.rects.every(r => x < r[0] - d || x > r[2] + d || z < r[1] - d || z > r[3] + d); }
  spot(d0, d1) { for (let i = 0; i < 200; i++) { const r = this.rects[Math.floor(this.r() * this.rects.length)], x = r[0] + 10 + (this.r() - .5) * (20 + d1 * 2), z = r[1] + 10 + (this.r() - .5) * (20 + d1 * 2); if (this.free(x, z, d0)) return [x, z]; } return [this.w.R + 12, this.w.R + 12]; }
  place(rects) { this.rects = rects; for (const o of this.drift) if (o.x === undefined || !this.free(o.x, o.z, 2.5)) [o.x, o.z] = this.spot(3, 13); for (const o of this.pol) if (o.x === undefined || !this.free(o.x, o.z, 4)) [o.x, o.z] = this.spot(5, 13); }
  step(dt, t) {
    lvl = this.w.sy; const w = this.w, c = VENOM[w.S.sea || 1].hex;
    for (const o of this.drift) { const x = o.x + Math.sin(t * .11 + o.ph) * 1.4, z = o.z + Math.cos(t * .09 + o.ph) * 1.4; o.m.position.set(x, wave(x, z, t) + .1, z); o.m.rotation.set(Math.sin(t * .9 + o.ph) * .16, o.ph + t * .05, Math.cos(t * .7 + o.ph) * .16); }
    for (const o of this.pol) { const u = Math.sin(t * .22 + o.ph) * .5 + .5, y = u > .35 ? Math.min(1, (u - .35) * 3) : 0; o.m.visible = y > .01; o.m.position.set(o.x, lvl - 5 * (1 - y), o.z); o.m.rotation.y = Math.atan2(w.cam.position.x - o.x, w.cam.position.z - o.z); if (y > .02 && y < .95 && w.fr % 7 === 0) w.fx.jet(o.x + Math.sin(t * 9) * 1.4, lvl + .3, o.z + Math.cos(t * 7) * 1.4, 0, 0, 3, c, lvl); if (y === 0) o.m.position.y = lvl - 9; }
    this.fin.forEach((o, i) => { const R = w.R + 9 + i * 4, a = t * (.1 - i * .23) + o.ph, x = Math.cos(a) * R, z = Math.sin(a) * R; o.m.rotation.y = Math.atan2(x - o.m.position.x, z - o.m.position.z); o.m.position.set(x, wave(x, z, t) - .05, z); });
    const f = this.fish; if (f.m.visible) { f.u += dt / 1.5; const u = f.u; f.m.position.set(f.x + f.dx * u, lvl + 4.6 * 4 * u * (1 - u) * .8, f.z + f.dz * u); f.m.rotation.set((u - .5) * 2.4, Math.atan2(f.dx, f.dz), Math.sin(t * 20) * .12, 'YXZ'); if (u >= 1) { f.m.visible = false; f.cd = 4 + this.r() * 6; w.fx.spark(f.x + f.dx, lvl + .3, f.z + f.dz, c, 26, 6, .24, lvl); } } else if ((f.cd -= dt) < 0) { [f.x, f.z] = this.spot(5, 12); f.dx = (this.r() - .5) * 8; f.dz = (this.r() - .5) * 8; f.u = 0; f.m.visible = this.free(f.x + f.dx, f.z + f.dz, 2); if (f.m.visible) w.fx.spark(f.x, lvl + .3, f.z, c, 20, 5, .22, lvl); else f.cd = .5; }
    if (w.lift > .2) for (let i = 0; i < 2; i++) if (Math.random() < dt * 26 * w.lift) { const r = this.rects[Math.floor(Math.random() * this.rects.length)], s = Math.floor(Math.random() * 4), q = Math.random() * 20, x = s < 2 ? r[0] + q : s === 2 ? r[0] - .6 : r[2] + .6, z = s < 2 ? (s ? r[1] - .6 : r[3] + .6) : r[1] + q; if (this.free(x, z, .4)) { w.fx.spark(x, lvl + .6, z, c, 9, 5.5, .26, lvl); if (Math.random() < .5) w.fx.burst(x, lvl + .4, z, mix(c, '#e8f0c8', .55), 4, 1.6, .55); } }
    if (Math.random() < dt * 4) { const [x, z] = this.spot(1.5, 14); if (Math.random() < .35) w.fx.smoke(x, lvl + .4, z, .5 + Math.random() * .5, mix(c, '#4a6a5a', .5)); else w.fx.spark(x, lvl + .2, z, c, 5, 2.4, .2, lvl); }
  }
}
let fg; export const fishGeo = () => { if (!fg) { const k = new Kit(8); G.peixe(k, '#ffe02a'); fg = k.geo(); } return fg; };
