// Galeri ve deneme için özgün hafif silah (oyun kendi silah modelini ajan.silahKoy ile verir). Orijin kabza, namlu -z.
import * as THREE from 'three';
import { Orucu, M } from './govde-orgu.js';
let _g = {};
export function ornekSilah(sev = 0) {
  if (_g[sev]) return _g[sev]; const o = new Orucu(sev); o.kemikler = { s: 0 }; o.esleme = {}; const ag = 's', a = M('#2b3038', 'metal', 0.42, 0.75), b = M('#4a525e', 'metal', 0.34, 0.8), c = M('#1a1c20', 'deri', 0.6), i = M('#ffb347', 'seramik', 0.4, 0, 1.1);
  o.yer({ r: [0, Math.PI / 2, 0] }, () => { o.levha([[-0.1, 0.012], [0.04, -0.012], [0.16, -0.008], [0.3, 0.012], [0.32, 0.05], [0.16, 0.074], [-0.08, 0.074]], 0.044, { mal: a, ag, pah: 0.006 }); o.levha([[-0.235, -0.025], [-0.2, -0.02], [-0.09, 0.03], [-0.09, 0.066], [-0.235, 0.068]], 0.032, { mal: b, ag, pah: 0.006 }); o.levha([[-0.05, -0.105], [-0.012, -0.108], [0.02, -0.004], [-0.022, 0.008]], 0.032, { mal: c, ag, pah: 0.006 }); o.levha([[0.07, -0.13], [0.115, -0.125], [0.105, 0.0], [0.062, 0.0]], 0.026, { mal: b, ag, pah: 0.004 }); o.levha([[0.17, -0.006], [0.38, 0.012], [0.38, 0.044], [0.17, 0.03]], 0.052, { mal: c, ag, pah: 0.006, enCok: 1 }); o.levha([[0.02, 0.07], [0.12, 0.07], [0.1, 0.105], [0.04, 0.105]], 0.024, { mal: a, ag, pah: 0.004 }); for (const s of [-1, 1]) o.yer({ p: [0.23, 0.05, s * 0.0235] }, () => o.levha([[-0.07, -0.004], [0.08, 0], [0.08, 0.005], [-0.07, 0.003]], 0.003, { mal: i, ag, pah: 0.001, enCok: 1 })); });
  o.boru([[0, 0.032, -0.3, 0.012], [0, 0.032, -0.46, 0.0115], [0, 0.032, -0.462, 0.0175], [0, 0.032, -0.52, 0.0165]], { dil: 8, mal: b, ag, kapak: [0, 1], ref: [0, 1, 0] }); return (_g[sev] = o.bitir(false));
}
