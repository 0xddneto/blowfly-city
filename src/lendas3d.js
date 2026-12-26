// Modelos das quatro peças lendárias. Base de ouro em comum, para reconhecer de longe.
import { Kit, C } from './kit.js';
import * as p from './props.js';
const G = '#ffc83a', o = { rg: .22, em: .22 };
function base(k) { k.cyl('conc', '#4a3a68', .98, .9, .2, 0, 0, 0, { seg: 8 }); k.torus('metal', G, .9, .06, 0, .22, 0, { seg: 24, ...o }); k.cyl('conc', '#7a6a98', .74, .62, .16, 0, .2, 0, { seg: 8 }); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .785; k.sph('slime', C.acid, .085, Math.cos(a) * .88, .26, Math.sin(a) * .88, { em: 3, seg: 8, sv: 6 }); } }
export const LEND = {
  // Gota de âmbar inteira, com a mosca dentro. O âmbar é uma casca de anéis abertos: dá para ver o bicho por qualquer lado.
  ambar(k) {
    base(k); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; k.tube('metal', G, [[Math.cos(a) * .55, .34, Math.sin(a) * .55], [Math.cos(a) * .74, .8, Math.sin(a) * .74], [Math.cos(a) * .6, 1.05, Math.sin(a) * .6]], u => .08 - u * .03, { seg: 7, ...o }); }
    const s = new Kit(5); s.sph('slime', '#ff9a1a', .62, 0, -.52, 0, { sy: .5, em: .9, seg: 20, cut: 0 });
    for (let i = 0; i < 6; i++) { const a = i * 1.0472; s.tube('win', '#ffb42a', [[Math.cos(a) * .5, -.5, Math.sin(a) * .5], [Math.cos(a) * .74, .1, Math.sin(a) * .74], [Math.cos(a) * .5, .75, Math.sin(a) * .5], [0, 1.18, 0]], u => .075 - u * .03, { seg: 7, em: 1.1, sv: 16 }); }
    s.sph('win', '#ffd06a', .13, 0, 1.2, 0, { em: 1.6 }); s.push(0, .16, .02, 0, 1.15, -.35);
    s.sph('flesh', '#2a1a3a', .2, 0, 0, 0, { sy: .85 }); s.sph('flesh', '#3a7a4a', .22, 0, -.06, -.3, { sz: 1.5, sy: .8, em: .2 }); for (let i = 0; i < 3; i++) s.torus('metal', G, .19 - i * .03, .018, 0, -.06, -.2 - i * .12, { rx: 1.57, seg: 14 });
    s.sph('flesh', '#2a1a3a', .15, 0, .06, .25); for (const q of [-1, 1]) { s.sph('plain', '#ff2a4a', .12, q * .12, .1, .3, { em: 1.5, seg: 10 }); s.quad('wing', '#fff2c8', [q * .06, .14, .06], [q * .5, .3, -.1], [q * .62, .3, -.62], [q * .16, .16, -.4], { em: .5 }); s.quad('wing', '#fff2c8', [q * .16, .16, -.4], [q * .62, .3, -.62], [q * .5, .3, -.1], [q * .06, .14, .06], { em: .5 }); for (let i = 0; i < 3; i++) s.tube('plain', '#1a1020', [[q * .12, -.06, .14 - i * .14], [q * .36, .02, .2 - i * .2], [q * .46, -.24, .24 - i * .24]], .022, { seg: 5 }); }
    s.pop(); for (let i = 0; i < 7; i++) s.sph('win', '#fff0b0', .03 + i % 3 * .015, Math.sin(i * 2.4) * .42, -.2 + i * .15, Math.cos(i * 2.4) * .42, { em: 2, seg: 6, sv: 5 });
    return { swing: s, piv: [0, 1.25, 0], light: ['#ffa02a', 7] };
  },
  // Mastro de amarração com o dirigível em órbita.
  dirigivel(k) {
    base(k); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.tube('metal', '#5a4a78', [[x * .42, .34, z * .42], [x * .2, 1.3, z * .2], [0, 2.3, 0]], .05, { seg: 6 }); for (const y of [.8, 1.35]) k.torus('metal', G, .5 - y * .2, .03, 0, y, 0, { seg: 12, ...o }); k.sph('slime', '#ff3da0', .13, 0, 2.38, 0, { em: 3 });
    k.box('plank', '#8a5a35', .5, .34, .4, 0, .36, .5); k.quad('win', '#ffd04a', [-.15, .46, .71], [.15, .46, .71], [.15, .62, .71], [-.15, .62, .71], { em: 1.6 });
    const s = new Kit(8); s.push(.0, .0, .55); // eixo longo em x: ele gira em volta do mastro
    s.sph('flesh', '#7ac83a', .5, 0, .35, 0, { sx: 1.75, seg: 22, sv: 14, f: a => 1 + .035 * Math.cos(a * 8) }); for (const x of [-.5, -.17, .17, .5]) s.torus('metal', G, .5 * Math.sqrt(1 - (x / .875) ** 2) + .012, .022, x, .35, 0, { rz: 1.5708, seg: 22, ...o });
    for (const q of [-1, 1]) p.eyeball(s, .62, .5, q * .22, .15, 1.57 - q * .5, '#ff2f4a'); s.tube('plain', '#2a1030', [[.74, .2, -.2], [.83, .13, 0], [.74, .2, .2]], .03, { seg: 5 });
    for (const [y, z, r] of [[.72, 0, 0], [-.02, 0, 3.1416], [.35, .36, 1.5708], [.35, -.36, -1.5708]]) { s.push(-.78, .35, 0, 0, 1, r); s.box('metal', '#d81f7a', .42, .42, .05, 0, .12, 0, { tx: .55, lx: -.1 }); s.pop(); }
    s.box('plank', '#7a4a2a', .72, .2, .26, .02, -.42, 0, { tz: 1.2 }); s.box('metal', G, .78, .05, .32, .02, -.23, 0, o); for (let i = 0; i < 3; i++) for (const q of [-1, 1]) s.sph('win', '#ffe08a', .045, -.2 + i * .22, -.31, q * .155, { em: 2.2, seg: 7, sv: 5 }); for (const x of [-.26, .3]) for (const q of [-1, 1]) s.tube('metal', '#3a3448', [[x, -.2, q * .12], [x, -.05, q * .2]], .014, { seg: 4 });
    s.cyl('metal', '#c2592b', .09, .13, .22, -.42, -.42, 0, { rz: 1.5708, seg: 9 }); s.sph('slime', C.acid, .1, -.66, -.42, 0, { em: 2.4 }); for (const q of [-.6, 0, .6]) p.drip(s, q, -.12, 0, .22, .04); s.pop();
    return { swing: s, piv: [0, 2.75, 0], light: ['#a6ff2a', 5] };
  },
  // Verme de pedra e carne sentado, com coroa de cogumelos e uma cidade pequena nas costas.
  colosso(k) {
    base(k); const c = '#c89aa8', r = [.72, .66, .58, .5]; [[0, .62, -.12], [0, 1.12, -.2], [0, 1.6, -.1], [0, 2.06, .1]].forEach(([x, y, z], i) => { k.sph('flesh', i % 2 ? '#b8869a' : c, r[i], x, y, z, { sy: .62, seg: 20, sv: 12 }); k.torus('flesh', '#8a5a78', r[i] * .9, .035, x, y - .2, z, { seg: 22 }); });
    for (const q of [-1, 1]) { k.tube('flesh', c, [[q * .55, 1.35, 0], [q * .92, 1.05, .3], [q * .62, .72, .62]], u => .17 - u * .04, { seg: 9 }); k.sph('flesh', '#d8aab8', .17, q * .56, .7, .66); for (let i = 0; i < 3; i++) k.sph('plain', C.bone, .045, q * .56 + (i - 1) * .09, .62, .8, { seg: 6, sv: 5 }); p.eyeball(k, q * .22, 2.2, .5, .19, q * .18, '#ffb02a'); k.box('flesh', '#8a5a78', .34, .09, .16, q * .22, 2.36, .56, { rz: q * -.28 }); }
    k.sph('plain', '#3a1028', .2, 0, 1.92, .56, { sx: 1.5, sy: .55, sz: .5 }); for (let i = 0; i < 5; i++) k.cyl('plain', '#fff2cf', .035, .008, .12, -.18 + i * .09, 1.98, .63, { rx: 3.1416, seg: 5 });
    k.torus('metal', G, .4, .055, 0, 2.38, .06, { seg: 20, ...o }); for (let i = 0; i < 6; i++) { const a = i * 1.047; p.mushroom(k, Math.cos(a) * .38, 2.4, .06 + Math.sin(a) * .38, i % 2 ? .34 : .46, ['#ff5a8a', '#c04aff', '#8dff12'][i % 3], 1.1); }
    for (let i = 0; i < 4; i++) { const x = [-.34, .1, .38, -.05][i], y = [1.15, 1.3, .95, .8][i], z = [-.78, -.84, -.72, -.86][i]; k.box('brick', ['#8a5a78', '#5a7a88', '#a8703a', '#5a4a78'][i], .24, .3 + i % 2 * .16, .22, x, y, z); k.quad('win', '#ffd04a', [x + .06, y + .1, z - .115], [x - .06, y + .1, z - .115], [x - .06, y + .22, z - .115], [x + .06, y + .22, z - .115], { em: 1.8 }); }
    for (const q of [-1, 1]) p.drip(k, q * .3, 1.86, .42, .5, .05); k.sph('slime', C.slime, .36, .1, .36, .62, { sy: .18, em: 1.2 }); return { light: ['#ffb05a', 5] };
  },
  // Coração de verdade, com válvulas de cano, preso por garras de ouro.
  coracao(k) {
    base(k); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .785; k.tube('metal', G, [[Math.cos(a) * .6, .34, Math.sin(a) * .6], [Math.cos(a) * .95, .95, Math.sin(a) * .95], [Math.cos(a) * .8, 1.45, Math.sin(a) * .8]], u => .085 - u * .045, { seg: 7, ...o }); }
    k.sph('slime', '#ff2a6a', .5, 0, .36, 0, { sy: .16, em: 1.4 }); const s = new Kit(9), R = '#c81f4a', D = '#7a1f5a';
    s.sph('flesh', R, .56, -.2, .14, 0, { sy: 1.05, sz: .85, rz: .35, seg: 20, sv: 14 }); s.sph('flesh', '#d83a5a', .5, .24, .18, .04, { sy: 1, sz: .85, rz: -.35, seg: 20, sv: 14 }); s.sph('flesh', R, .46, .03, -.26, .03, { sy: 1.3, sz: .85, seg: 20, sv: 14 });
    s.tube('flesh', '#ff7a9a', [[-.12, .5, .42], [.02, .1, .52], [.05, -.35, .42], [.03, -.7, .2]], u => .055 - u * .035, { seg: 6, em: .3 }); for (const [a, b] of [[[.0, .15, .52], [.42, .3, .38]], [[.03, -.1, .5], [-.4, -.02, .4]], [[.05, -.3, .44], [.32, -.2, .36]]]) s.tube('flesh', '#ff7a9a', [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .06, .5], b], u => .035 - u * .02, { seg: 5, em: .3 });
    const T = (c, pts, r) => { s.tube('metal', c, pts, r, { seg: 10 }); const e = pts.at(-1); s.torus('metal', G, r + .02, .035, ...e, { seg: 14, rx: pts.at(-2)[0] === e[0] ? 0 : .4, ...o }); s.sph('slime', C.acid, r * .85, ...e, { em: 2.6, sy: .5 }); };
    T('#2f9088', [[-.1, .5, 0], [-.12, .9, 0], [-.12, 1.2, 0]], .17); T('#c2592b', [[.2, .5, -.05], [.24, .8, -.05], [.24, 1.02, -.05]], .13); s.tube('metal', '#5a4a78', [[-.5, .3, 0], [-.78, .5, 0], [-.74, .86, 0]], .1, { seg: 8 }); s.sph('slime', '#c04aff', .1, -.74, .88, 0, { em: 2.6 });
    p.eyeball(s, .26, .26, .44, .2, .25, '#8dff12'); for (let i = 0; i < 5; i++) s.sph('flesh', D, .06 + i % 2 * .03, Math.cos(i * 1.7) * .5, -.1 + i * .1, -.36, { seg: 7, sv: 5 }); for (const q of [-.2, .16]) p.drip(s, q, -.6, .12, .3, .05, '#ff3a7a');
    return { swing: s, piv: [0, 1.4, 0], light: ['#ff3a6a', 7] };
  },
};
