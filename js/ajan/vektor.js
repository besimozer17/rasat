import { Yuzey, M, TAKIM_MAL, yum, can, ara, renk, karis } from './govde-orgu.js';
import { govdeAg, kolAg, bacakAg, etekAg, dalga, govdeYuzey, kolYuzey, bacakYuzey, basYuzey, KOL_Y, BACAK_Y, GOVDE_Y, basKoy, boyunKoy, sacKep, tutam, elKoy, botKoy, giysi, isaretKoy, kolY } from './ortak.js';
import { yuzCiz } from './doku.js';
// VEKTÖR: yerçekimsiz. Bedenden ayrık süzülen omuzluklar, askıda gümüş omurga, iç içe dönen köşeli halkalar.
// Yüz: uzun ince, soluk mavi ten, çökük yanak, sivri kulak, ince dudak; gözleri yüze değmeden süzülen ayna vizörün ardında
const devre = (x, X, Y) => { x.lineWidth = 3; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X(s * 0.095), Y(1.65)); x.lineTo(X(s * 0.095), Y(1.626)); x.lineTo(X(s * 0.06), Y(1.606)); x.lineTo(X(s * 0.06), Y(1.572)); x.stroke(); } x.beginPath(); x.moveTo(X(0), Y(1.587)); x.lineTo(X(0), Y(1.556)); x.stroke(); };
const YUZ = { cene: 0.84, ceneUcu: 1.1, en: 0.9, der: 1.04, elma: 1.6, avurt: 0.9, burun: 0.95, burunEn: 0.7, kemer: 0.4, gozU: 0.07, ceneY: -7, agizY: -2, burunY: -1, tepe: 5, kulak: 1.05, kulakSivri: 0.03,
  ten: '#a9b9d6', golge: '#4c5a8c', kas: '#28336a', kasKal: 3, kasEgim: 2, goz: '#e6f2ff', gozAk: '#1c2448', gozEn: 30, gozBoy: 11, egim: 3, gozIsik: 1, dudak: '#7f86b4', dudakBoy: 4.5, agizEn: 19, allik: 0, sac: '#28336a', sacGuc: 0.6,
  boya(x, X, Y) { x.strokeStyle = '#8fc2ff'; x.globalAlpha = 1; devre(x, X, Y); }, isik: devre }, vz = basYuzey({ ...YUZ, kabuk: 1 });
const kz = kolYuzey(0.92, 0.95), bz = bacakYuzey(0.95), gz = govdeYuzey({ omuz: 0.96, gogus: 0.97, bel: 0.9, kalca: 0.94 }), hz = basYuzey(YUZ);
const ten = M('#a9b9d6', 'ten', 0.55), sac = M('#28336a', 'sac', 0.42), beyaz = M('#c6cbd6', 'kumas', 0.5), golge = M('#8f99b2', 'kumas', 0.6), laci = M('#17245c', 'seramik', 0.2), laciK = M('#1c2a62', 'kumas', 0.6), gumus = M('#cfd6e2', 'metal', 0.14, 1), ener = M('#7fb4ff', 'seramik', 0.4, 0, 1.5), altin = M('#e6cf9a', 'metal', 0.2, 0.95);
const kanat = new Yuzey([[0.36, 0.11, 0.21, 0.25, 0, 0], [0.6, 0.115, 0.18, 0.2], [0.85, 0.125, 0.135, 0.155], [1.03, 0.12, 0.118, 0.122]].map((r) => [...r.slice(0, 4), 0, 0, 3]));
const yaka = new Yuzey([[1.45, 0.108, 0.082, 0.096, 0, 0.008], [1.5, 0.076, 0.072, 0.078, 0, 0.01], [1.55, 0.07, 0.068, 0.076, 0, 0.004]]);
export default {
  kimlik: 'vektor', kis: [1, 0.48, 0.34, 0.16], kz, efekt: 'vektor', catlak: '#7fb4ff', susler: { ek: { ust: 'gogus', p: [0, 1.25, 0.16] }, hale1: { ust: 'gogus', p: [0, 1.44, 0.22] }, hale2: { ust: 'kok', p: [0, 0.93, 0] }, hale3: { ust: 'gogus', p: [0, 1.44, 0.22] } },
  yuz: yuzCiz(YUZ),
  eldiven: () => ({ mal: laciK, parmakMal: beyaz, ust: gumus, kalin: 0.94 }),
  kolGiydir(o, yan) {
    o.loft(kz, { y: kolY(o), dil: 11, off: 0.005, mal: beyaz, ag: kolAg }); o.loft(kz, { y: [-0.31, -0.29, -0.25, -0.23], dil: 10, off: 0.008, mal: laciK, ag: kolAg });
    o.yama(kz, { u: [0.06, 0.44], y: [-0.5, -0.35], nu: 4, nv: 3, off: 0.007, kal: 0.01, mal: laci, ag: 'onkol', sekil: (s, t) => [0.5 + (s - 0.5) * (0.55 + 0.45 * t), t] }); o.serit(kz, [[0.25, -0.49], [0.25, -0.36]], { en: 0.006, off: 0.019, mal: ener, ag: 'onkol' }); o.serit(kz, [[0.75, -0.5], [0.75, -0.3]], { en: 0.004, off: 0.007, mal: golge, ag: 'onkol', enCok: 0 });
    o.yer({ p: [0, -0.52, 0], r: [0.18, 0, 0.12] }, () => o.halka(0.058, 0.008, 0.01, { mal: gumus, ag: 'onkol', dil: 8, enaz: 6, enCok: 1 })); // bilekte askıda sekizgen halka
    if (!o.birinci) { o.serit(kz, [[0.25, -0.22], [0.22, -0.1]], { en: 0.005, off: 0.0065, mal: ener, ag: kolAg, enCok: 1 }); isaretKoy(o, kz, 0.009, -0.16); }
  },
  beden(o, kat) {
    giysi(o, gz, beyaz, { off: 0.005 }); for (const s of [-1, 1]) { o.yama(gz, { u: s > 0 ? [0.025, 0.2] : [-0.2, -0.025], y: [1.21, 1.41], nu: 4, nv: 4, off: 0.006, kal: 0.012, mal: golge, ag: govdeAg, sekil: (a, t) => [s > 0 ? a * (0.55 + 0.45 * t) : 1 - (1 - a) * (0.55 + 0.45 * t), t] }); o.serit(gz, [[s * 0.03, 0.98], [s * 0.1, 1.1], [s * 0.03, 1.2], [s * 0.012, 1.4]], { en: 0.005, off: 0.0075, mal: ener, ag: govdeAg, n: 7, enCok: 1 }); o.yama(gz, { u: s > 0 ? [0.16, 0.34] : [-0.34, -0.16], y: [1.03, 1.2], nu: 3, nv: 3, off: 0.006, kal: 0.006, mal: laciK, ag: govdeAg, enCok: 1 }); }
    o.otur(gz, 0, 1.33, 0.02, () => { o.levha([[0, -0.045], [0.026, 0], [0, 0.03], [-0.026, 0]], 0.014, { mal: gumus, ag: 'gogus' }); o.yer({ p: [0, -0.004, -0.01] }, () => o.kristal(0.011, 0.034, { mal: ener, ag: 'gogus', enCok: 1 })); });
    // havada duran omuzluklar (bedene değmez)
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) o.oynak([s * 0.012, 0.016 - i * 0.004, 0, 0], () => o.yer({ p: [s * (0.215 + i * 0.05), 1.525 - i * 0.05, 0.005], r: [0, 0, -s * (0.5 + i * 0.28)], s: [s, 1, 1] }, () => { o.blok(0.125 - i * 0.018, 0.022, 0.17 - i * 0.02, { mal: i === 1 ? beyaz : laci, ag: s > 0 ? 'kopruR' : 'kopruL', ust: [0.8, 0.86], pah: 0.016 }); if (!i) o.yer({ p: [0, 0.013, 0] }, () => o.blok(0.07, 0.004, 0.012, { mal: ener, ag: s > 0 ? 'kopruR' : 'kopruL', pah: 0.001, enCok: 0 })); }));
    // askıda omurga: gümüş omurlar + kaburga uçları
    for (let i = 0; i < 7; i++) { const y = 1.03 + i * 0.062, b = i < 2 ? 'bel' : 'gogus', w = 0.05 + 0.016 * Math.sin(i / 6 * 3.1); o.oynak([0, 0.004, 0.012 * Math.sin(i * 1.3) + 0.004, 0], () => o.otur(gz, 0.5, y, 0.045, () => { o.levha([[-w * 0.45, -0.024], [w * 0.45, -0.024], [w, 0.016], [w * 0.35, 0.028], [-w * 0.35, 0.028], [-w, 0.016]], 0.03, { mal: gumus, ag: b, pah: 0.008 }); if (i % 2 === 0) o.yer({ p: [0, 0, -0.018] }, () => o.blok(0.013, 0.028, 0.008, { mal: ener, ag: b, enCok: 1, pah: 0.002 })); if (i > 2) for (const s of [-1, 1]) o.yer({ p: [s * (w + 0.004), 0.012, 0.0], s: [s, 1, 1] }, () => o.levha([[0, -0.006], [0.045 + i * 0.004, 0.016], [0.05 + i * 0.004, 0.03], [0, 0.012]], 0.01, { mal: gumus, ag: b, pah: 0.003, enCok: 1 })); })); }
    // HALKALAR: iki büyük (arkada, ters döner), biri belde
    o.yer({ p: [0, 1.44, 0.22], r: [Math.PI / 2 - 0.16, 0, 0] }, () => { o.halka(0.31, 0.016, 0.014, { mal: gumus, ag: 'hale1', dil: 24, b: 0.82, enaz: 9 }); for (const a of [0.12, 0.41, 0.7]) o.yer({ r: [0, -a * 6.283, 0] }, () => o.yer({ p: [0, 0, -0.31] }, () => o.blok(0.07, 0.03, 0.04, { mal: laci, ag: 'hale1', pah: 0.01 }))); o.halka(0.255, 0.007, 0.007, { mal: ener, ag: 'hale3', dil: 18, a: 0.08, b: 0.55, enaz: 6 }); o.halka(0.255, 0.012, 0.012, { mal: altin, ag: 'hale3', dil: 12, a: 0.62, b: 0.95, enaz: 5 }); });
    o.yer({ p: [0, 0.93, 0], r: [0.16, 0, -0.12] }, () => { o.halka(0.3, 0.009, 0.012, { mal: gumus, ag: 'hale2', dil: 24, a: 0.05, b: 0.62, enaz: 7 }); for (const a of [0.7, 0.8, 0.92]) o.yer({ r: [0, -a * 6.283, 0] }, () => o.yer({ p: [0, 0, -0.3] }, () => o.kristal(0.015, 0.05, { mal: a === 0.8 ? ener : laci, ag: 'hale2', dil: 4 }))); });
    // ön ve arka ağırlıksız kuşak
    o.loft(gz, { y: [0.99, 1.0, 1.03, 1.04], dil: 16, off: (u, y) => (y > 0.995 && y < 1.035 ? 0.016 : 0.01), mal: gumus, ag: govdeAg }); o.oynak(dalga(0.95, 0.4, [0.01, 0.02, 0.05]), () => { for (const [a, b] of [[-0.105, 0.105], [0.39, 0.61]]) { o.loft(kanat, { y: [0.4, 0.52, 0.65, 0.78, 0.9, 1.0], dil: 5, u: [a, b], off: (u, y) => 0.012 + 0.04 * yum(0.6, 0.38, y), mal: beyaz, arkaMal: laciK, ag: etekAg(0.5), cift: true }); o.serit(kanat, [[(a + b) / 2, 0.42], [(a + b) / 2, 0.7], [(a + b) / 2, 0.97]], { en: 0.03, off: 0.03, mal: laciK, ag: etekAg(0.5), n: 5, enCok: 1 }); } });
    boyunKoy(o, gz, ten, 1.5); o.loft(yaka, { y: [1.45, 1.49, 1.53, 1.55], dil: 12, off: 0.003, mal: laciK, ag: govdeAg }); o.serit(yaka, [[-0.5, 1.545], [-0.25, 1.54], [0, 1.535], [0.25, 1.54], [0.5, 1.545]], { en: 0.005, off: 0.006, mal: ener, ag: govdeAg, n: 10, enCok: 0 });
    for (const yan of ['L', 'R']) {
      o.kol(yan, () => { this.kolGiydir(o, yan); elKoy(o, laciK, { ust: gumus, parmakMal: beyaz, kalin: 0.94 }); });
      o.bacak(yan, () => {
        o.loft(bz, { y: BACAK_Y, dil: 12, off: 0.004, mal: beyaz, ag: bacakAg }); o.serit(bz, [[0.25, 0.88], [0.3, 0.7], [0.22, 0.52], [0.25, 0.36]], { en: 0.006, off: 0.0065, mal: ener, ag: bacakAg, n: 7, enCok: 1 });
        for (const [a, b] of [[0.4, 0.5], [0.52, 0.6]]) o.yama(bz, { u: [-0.15, 0.15], y: [a, b], nu: 3, nv: 2, off: 0.007, kal: 0.012, mal: laci, ag: a > 0.5 ? 'uyluk' : 'baldir', sekil: (s, t) => [0.5 + (s - 0.5) * (a > 0.5 ? 1 - 0.7 * t : 0.4 + 0.6 * t), t], enCok: 1 });
        o.loft(bz, { y: [0.09, 0.17, 0.27, 0.36], dil: 11, off: (u, y) => 0.007 + 0.006 * yum(0.3, 0.36, y), mal: laci, ag: bacakAg }); o.oynak([0, 0.01, 0, 0], () => o.yer({ p: [0, 0.2, 0.01], r: [0.1, 0, 0.1] }, () => o.halka(0.088, 0.007, 0.012, { mal: gumus, ag: 'baldir', dil: 8, enaz: 6, enCok: 1 })));
        botKoy(o, { mal: laci, taban: ener, uc: gumus, en: 0.9, topuk: 0.02, sivri: 0.8, tabanY: 0.01 });
      });
    }
    basKoy(o, hz, kat, ten); const cz = (u) => { const a = Math.abs(u); return ara(1.754, 1.705, yum(0.1, 0.18, a)) - 0.035 * yum(0.2, 0.26, a) - 0.06 * yum(0.3, 0.44, a); };
    sacKep(o, hz, cz, (u, t) => 0.004 + 0.014 * Math.sin(Math.min(1, t * 1.4) * 1.57) * (1 - 0.7 * yum(0.13, 0.22, Math.abs(u))), sac, { nu: 18, nv: 5 });
    // ağırlıksız saç: geriye toplanmış, tepeden yukarı süzülen tek uzun kuyruk
    o.oynak((x, y, z) => { const t = yum(1.8, 1.95, y + z * 0.3); return [0.022 * t, 0.01 * t, 0.02 * t, 0]; }, () => { o.boru([[0, 1.772, 0.05, 0.024, 0.024], [0, 1.812, 0.085, 0.03, 0.028], [0.012, 1.852, 0.13, 0.042, 0.034], [0.016, 1.88, 0.19, 0.044, 0.03], [0.0, 1.905, 0.255, 0.034, 0.022], [-0.02, 1.945, 0.305, 0.018, 0.012], [-0.03, 1.985, 0.32, 0.001, 0.001]], { dil: 8, mal: sac, ag: 'bas', ref: [0, 1, -0.5], uv: [2, 2] }); for (const [x, y, z, h] of [[-0.03, 1.85, 0.13, 0.09], [0.035, 1.87, 0.17, 0.075]]) o.boru([[x * 0.4, y - 0.03, z - 0.04, 0.012, 0.01], [x, y + h * 0.4, z + 0.03, 0.014, 0.009], [x * 1.9, y + h, z + 0.09, 0.001, 0.001]], { dil: 5, mal: sac, ag: 'bas', enCok: 1 }); }); o.yer({ p: [0, 1.806, 0.079], r: [0.75, 0, 0] }, () => o.halka(0.033, 0.01, 0.02, { mal: gumus, ag: 'bas', dil: 10, enCok: 2 }));
    // SÜZÜLEN VİZÖR: yüze değmeyen ayna yay, ortasında enerji çizgisi, şakaklarda ayrık kanatçık
    o.oynak([0, 0.0025, 0, 0], () => { const V = [1.655, 1.659, 1.698, 1.703].map(vz.T); o.loft(vz, { y: V, dil: 16, u: [-0.215, 0.215], off: (u, y) => (y > V[0] + 0.001 && y < V[3] - 0.001 ? 0.027 : 0.02) + 0.012 * can(u, 0.05), mal: laci, arkaMal: laciK, ag: 'bas', cift: true, enaz: 8 });
      o.izgara((s, t) => { const u = ara(-0.205, 0.205, s), e = 0.0016 + 0.0036 * can(u, 0.06); return vz.nokta(u, vz.T(1.677) + (t - 0.5) * 2 * e, 0.0285 + 0.012 * can(u, 0.05)); }, o.d(16, 6), 1, { mal: ener, ag: 'bas' });
      for (const s of [-1, 1]) o.yer({ p: [s * 0.1, vz.T(1.686), 0.018], r: [0, -s * 1.35, 0] }, () => o.levha(s > 0 ? [[-0.03, -0.022], [0.03, -0.006], [0.085, 0.05], [0.02, 0.026], [-0.03, 0.018]] : [[0.03, -0.022], [0.03, 0.018], [-0.02, 0.026], [-0.085, 0.05], [-0.03, -0.006]], 0.007, { mal: gumus, ag: 'bas', pah: 0.002 })); });
  },
};
