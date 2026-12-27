// Balsa da roça coletiva: flutua encostada na ilha e mostra a etapa da safra e o evento da vez.
import * as THREE from 'three';
import { Kit, C } from './kit.js';
import * as p from './props.js';
import { crop } from './deco.js';
import { PECA } from './arcade.js';
let base; const chao = () => base ||= (() => { const k = new Kit(77); for (let i = 0; i < 9; i++) k.box('plank', i % 2 ? '#8a5a35' : '#74482e', 1.02, .24, 7.4, -4.2 + i * 1.05, .1, 0, { ry: (k.r() - .5) * .02 }); for (const z of [-3.1, 0, 3.1]) k.box('plank', '#5a3826', 9.8, .2, .4, 0, -.08, z); for (const [x, z] of [[-3.6, -3.4], [0, -3.6], [3.6, -3.4], [-3.6, 3.4], [0, 3.6], [3.6, 3.4]]) k.cyl('metal', ['#ffb02a', '#3ac0b0', '#e53a2c'][Math.abs(x + z | 0) % 3], .5, .5, 1.5, x - .75, -.12, z, { rz: -1.57, seg: 12, bot: 1 });
  for (let i = 0; i < 6; i++) { const x = (i % 3 - 1) * 2.5 - .6, z = (i / 3 | 0) * 2.8 - 1.4; k.box('plank', '#a8643a', 2.1, .3, 2.2, x, .32, z, { tx: .95, tz: .95 }); k.box('dirt', '#4a2a34', 1.8, .1, 1.9, x, .6, z); } k.tube('metal', '#5a4a78', [[4.1, .3, -2.8], [4.15, 2, -2.8], [4, 3.2, -2.7]], .1, { seg: 8 }); k.sph('slime', '#ffd04a', .32, 4, 3.4, -2.7, { em: 3 }); p.flag(k, 4.1, .3, 2.7, 1.5, C.acid); p.barrel(k, 3.9, .34, .2, .9); return k.geo(); })();
export class Balsa {
  constructor(w) { this.w = w; this.g = new THREE.Group(); this.g.add(w.mesh(chao())); this.pl = new THREE.Group(); this.ev = new THREE.Group(); this.g.add(this.pl, this.ev); w.scene.add(this.g); this.k = ''; }
  sync(pos, v) {
    this.g.visible = !!(pos && v); if (!this.g.visible) return; this.x = pos[0]; this.z = pos[1]; this.v = v; const R = v.roca, st = R.e === 0 ? 0 : R.e === 1 ? 1 : R.ate > this.w_() ? 2 : 3, ev = v.ev.on && !v.ev.ok ? v.ev.k : '', k = st + ev; if (k === this.k) return; this.k = k; this.pl.clear(); this.ev.clear();
    if (st) for (let i = 0; i < 6; i++) { const m = this.w.mesh(crop(['cogu', 'olho', 'tent'][i % 3], st)); m.position.set((i % 3 - 1) * 2.5 - .6, .62, (i / 3 | 0) * 2.8 - 1.4); m.scale.setScalar(1.7); this.pl.add(m); }
    if (ev === 'praga') { const m = this.w.mesh(PECA.rainha()); m.scale.setScalar(.8); m.position.set(-7.4, -.5, 0); this.ev.add(m); } if (ev === 'carreto') { const m = this.w.mesh(PECA.tonel()); m.position.set(-7, -.7, 0); this.ev.add(m); }
  }
  w_() { return Date.now(); }
  step(t, dt) { if (!this.g.visible) return; this.g.position.set(this.x, this.w.sy + .3 + Math.sin(t * 1.1) * .1, this.z); this.g.rotation.set(Math.sin(t * .8) * .018, 0, Math.cos(t * .9) * .022); for (const [i, m] of this.pl.children.entries()) m.rotation.z = Math.sin(t * 1.6 + i) * .05; for (const m of this.ev.children) { m.rotation.y = Math.sin(t * .7) * .4; m.position.y = -.5 + Math.sin(t * 1.7) * .15; } if (this.v.ev.on && !this.v.ev.ok && this.v.ev.k === 'vaz' && Math.random() < dt * 26) this.w.fx.jet(this.x - 6.5, this.w.sy + .3, this.z, (Math.random() - .5) * 3, (Math.random() - .5) * 3, 7, [.35, 1, .05], this.w.sy); }
}
