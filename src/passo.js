// O passo do Grub. Três apoios (cauda, meio, frente) avançam em onda, como lagarta. Quem manda no ciclo é a distância andada, não o relógio:
// apoio encostado fica preso ao chão, apoio no ar busca o lugar onde o corpo vai estar. Contas puras, sem three.js, para o teste medir.
const { sin, cos, min, max, hypot, PI } = Math, lim = (v, a, b) => max(a, min(b, v)), liso = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, volta = a => Math.atan2(sin(a), cos(a));
export const CASA = [-.68, -.38, 0], ATRASO = [0, .1, .22], FOLGA = .36; // z de repouso, atraso na onda e o quanto o apoio pode se afastar
export class Passo {
  constructor(f = 0) { this.f = f % 1; this.v = 0; this.w = 0; this.t = null; this.corre = 0; this.p = CASA.map(z => ({ x: 0, y: 0, z, X: 0, Z: 0, X0: 0, Z0: 0, ar: false })); }
  planta(x, z, h, e) { this.x = x; this.z = z; this.h = h; this.p.forEach((q, i) => { q.X = x + sin(h) * CASA[i] * e; q.Z = z + cos(h) * CASA[i] * e; q.x = q.y = 0; q.z = CASA[i]; q.ar = false; }); }
  // x, z, h: onde o corpo está; e: escala; vel: velocidade quando é o cenário que anda (Escorregador).
  anda(t, x, z, h, e = 1, vel) {
    const dt = this.t === null ? 0 : lim(t - this.t, 0, .1), novo = this.t === null; this.t = t; let dx = novo ? 0 : x - this.x, dz = novo ? 0 : z - this.z, d = hypot(dx, dz); if (novo || d > 2 * e) { this.planta(x, z, h, e); return this; }
    if (!dt) return this; const g = volta(h - this.h) / dt, s = sin(h), c = cos(h); if (vel !== undefined) { dx = s * vel * dt; dz = c * vel * dt; d = vel * dt; for (const q of this.p) { q.X += x - this.x - dx; q.Z += z - this.z - dz; q.X0 += x - this.x - dx; q.Z0 += z - this.z - dz; } }
    this.x = x; this.z = z; this.h = h; this.v += (d / dt / e - this.v) * min(1, dt * 12); this.w += (g - this.w) * min(1, dt * 8);
    const v = this.v, k = this.corre = liso(1.8, 5, v), L = min(1.9, .34 + .2 * v), D = .6 - .36 * k, anda = v > .18; if (anda) this.f = (this.f + d / e / L) % 1; const nx = d > 1e-6 ? dx / d : s, nz = d > 1e-6 ? dz / d : c;
    this.p.forEach((q, i) => {
      const cx = x + s * CASA[i] * e, cz = z + c * CASA[i] * e, u = (this.f - ATRASO[i] + 1) % 1; let y = 0;
      if (!anda) { const m = min(1, dt * 7); q.X += (cx - q.X) * m; q.Z += (cz - q.Z) * m; q.ar = false; }
      else if (u < D) q.ar = false; // apoiado: não sai do lugar no mundo
      else { if (!q.ar) { q.ar = true; q.X0 = q.X; q.Z0 = q.Z; } const r = (u - D) / (1 - D), m = r * r * (3 - 2 * r), a = ((1 - u) + D / 2) * L * e; q.X = q.X0 + (cx + nx * a - q.X0) * m; q.Z = q.Z0 + (cz + nz * a - q.Z0) * m; y = sin(PI * r) * [.08, .07, .05][i] * (1 + 1.6 * k); }
      let ox = q.X - cx, oz = q.Z - cz; const o = hypot(ox, oz), M = FOLGA * e; if (o > M) { ox *= M / o; oz *= M / o; q.X = cx + ox; q.Z = cz + oz; }
      q.x = (ox * c - oz * s) / e; q.z = CASA[i] + (ox * s + oz * c) / e; q.y = anda ? y : q.y * (1 - min(1, dt * 10));
    });
    return this;
  }
  // Quando a cauda alcança a frente, o meio sobe: o arco da lagarta.
  get arco() { return lim((.68 - (this.p[2].z - this.p[0].z)) * .5, 0, .17); }
}
