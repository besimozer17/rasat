// Tek elin kısa hareketi (fiske): ana duruş sürerken (roket omuzda, kesiciler nişanda) yalnız o el kendi anahtarlarını oynar, öbür el ve gövde bozulmaz.
// Hareket: { son: sn, z: [[t, poz, hz], ...] }; t olayın geldiği andan sayılır. Bitince el ana duruşa kendi hızıyla döner.
// EL_F: birinci şahıs, SOL el için (sağ el aynalanır) · P3_F: üçüncü şahıs [x, y, z, yön, parmak], sol el için göğse göre
import { S } from './ortak.js';
export const FISKE = {
  cantaAt: { son: 0.3, z: [[0, 'fitFisAt', 90], [0.1, 'fitFisTetik', 26]] }, // Fitil Q, roket elde: çantayı yalnız sol el bırakır, parmağı tetikte bekler
  vana: { son: 0.46, z: [[0, 'tunFisTut', 34], [0.16, 'tunFisCek', 30]] }, // Tunç E: göğsündeki vana kolunu tutup aşağı çeker, silah sağ elde kalır
  bicakGer: { son: 0.2, z: [[0, 'poyFisGer', 48]] },
  bicakAt: { son: 0.24, z: [[0, 'poyFisAt', 85], [0.05, 'poyFisGec', 40], [0.09, 'poyFisCek', 32]] },
};
export const EL_F = {
  tunFisTut: S([-0.15, -0.12, -0.42], [0.3, 0.7, -0.7], [0.9, 0, -0.2], [-0.27, -0.3, -0.24], 'yumruk'), tunFisCek: S([-0.2, -0.26, -0.38], [0.15, 0.1, -1], [0.9, -0.3, 0], [-0.31, -0.38, -0.16], 'yumruk'),
  fitFisAt: S([-0.09, -0.1, -0.56], [0.12, 0.35, -1], [0.1, 1, 0.4], [-0.22, -0.28, -0.33], 'acik'),
  fitFisTetik: S([-0.17, -0.13, -0.43], [0.2, 0.7, -0.8], [0.95, 0.1, -0.2], [-0.27, -0.33, -0.22], 'yumruk'),
  poyFisGer: S([-0.235, -0.075, -0.42], [0.1, 0.95, 0.12], [0.5, 0.1, -1], [-0.32, -0.3, -0.26], 'kiskac'),
  poyFisAt: S([-0.07, -0.07, -0.57], [0.18, -0.12, -1], [0.55, -0.85, 0], [-0.2, -0.23, -0.36], 'iki'),
  poyFisGec: S([-0.06, -0.16, -0.52], [0.5, -0.5, -0.9], [0.5, -0.85, 0.2], [-0.18, -0.27, -0.32], 'gevsek'),
  poyFisCek: S([-0.24, -0.22, -0.4], [0.15, 0.2, -1], [0.95, -0.2, 0], [-0.29, -0.36, -0.17], 'kiskac'),
};
export const P3_F = {
  tunFisTut: [-0.15, 0.14, -0.24, 'yumruk', 1.2], tunFisCek: [-0.24, -0.2, -0.16, 'yumruk', 1.3],
  fitFisAt: [-0.12, 0.08, -0.52, 'yukari', 0.05], fitFisTetik: [-0.26, 0.14, -0.34, 'kiskac', 1.3],
  poyFisGer: [-0.34, 0.34, 0.02, 'ileri', 0.5], poyFisAt: [-0.06, 0.18, -0.54, 'kes', 0], poyFisGec: [0.06, -0.02, -0.46, 'kes', 0.2], poyFisCek: [-0.32, 0.0, -0.22, 'ice', 0.5],
};
export class Fiske {
  constructor() { this.L = this.R = null; }
  basla(yan, ad) { this[yan] = { ad, t: 0, F: FISKE[ad] }; }
  bitir(yan) { if (yan) this[yan] = null; else this.L = this.R = null; }
  ilerle(dt) { for (const y of ['L', 'R']) { const q = this[y]; if (!q) continue; if ((q.t += dt) >= q.F.son) { this[y] = null; continue; } const Z = q.F.z; let i = Z.length - 1; while (i > 0 && Z[i][0] > q.t) i--; q.poz = Z[i][1]; q.hz = Z[i][2]; } }
}
