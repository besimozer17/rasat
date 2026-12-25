import { Yuzey, M, TAKIM_MAL, yum, can, ara, isaretli } from './govde-orgu.js';
import { govdeAg, kolAg, bacakAg, etekAg, dalga, govdeYuzey, kolYuzey, bacakYuzey, basYuzey, BACAK_Y, panel, basKoy, boyunKoy, sacKep, elKoy, botKoy, giysi, isaretKoy, kolY, dikis, sacOr, kirisik } from './ortak.js';
import { yuzCiz } from './doku.js';
import { yuzEt, kasKoy } from './yuz-ek.js';
// POYRAZ: hava ve basınç teknolojisi. Belden kısa keten uçuş ceketi, lacivert omuzluk ve kat kat omuz örtüsü, kırlangıç kuyruk, rüzgârda atkı ucu, yıpranmış deri çizme. Işık yalnız bilek cihazında ve göğüs çizgisinde.
// Yüz: genç, yumuşak hatlı; geniş elmacık, kısa çene, kalkık burun, mavi göz, yoğun çil; sol elmacıkta soluk basınç izi
const izler = (x, X, Y) => { x.lineWidth = 1.7; x.lineCap = 'round'; for (const k of [0, 1, 2]) { x.beginPath(); x.moveTo(X(-0.115), Y(1.651 - k * 0.0068)); x.lineTo(X(-0.165 + k * 0.016), Y(1.658 - k * 0.0068)); x.stroke(); } };
const YUZ = { cene: 0.92, ceneUcu: 0.9, en: 0.99, elma: 0.95, dolgun: 0.5, burun: 0.8, burunEn: 0.86, kalkik: 0.9, kasKemik: 0.45, cukur: 0.92, dudakKal: 1.15, yumusak: 1, gozU: 0.0705, ceneY: 5, agizY: 1, burunY: 1, kulak: 0.9,
  ten: '#dfb59c', golge: '#a8644c', kas: '#6e4028', kasKal: 1.8, kasEgim: -1, kasKavis: 7, kasY: -3.5, goz: '#56788e', gozEn: 30, gozBoy: 11.5, gozR: 6.6, egim: 2.4, dudak: '#b8625a', dudakBoy: 6.4, agizEn: 19, gulus: 2, allik: 0.14, kirpik: 1.9, sac: '#7d3a1e', sacGuc: 0.3, sacY: 1.752, benek: 1.5, benekRenk: '#96502f',
  boya(x, X, Y) { x.strokeStyle = '#8fa6d6'; x.globalAlpha = 0.22; izler(x, X, Y); }, isik(x, X, Y) { x.globalAlpha = 0.07; izler(x, X, Y); } };
const kz = kolYuzey(0.88, 0.89), bz = bacakYuzey(0.92), gz = govdeYuzey({ omuz: 0.96, gogus: 0.97, bel: 0.98, kalca: 0.97, kadin: 0.8, boyun: 0.82 }), hz = yuzEt(basYuzey(YUZ), 0.55);
const ten = M('#dba98a', 'ten', 0.58), sac = M('#8a3d1c', 'sac', 0.5), sacA = M('#9c4c25', 'sac', 0.46), sacK = M('#74331a', 'sac', 0.55), lac = M('#25324f', 'kumas', 0.88), keten = M('#cfccc2', 'kumas', 0.86), ketenK = M('#a9a79e', 'kumas', 0.88), astar = M('#34508a', 'kumas', 0.8), ic = M('#1b2333', 'kumas', 0.8), pan = M('#222c42', 'kumas', 0.9), koyu = M('#24262b', 'deri', 0.56), cizme = M('#aca595', 'deri', 0.6), burunM = M('#7f796c', 'deri', 0.5), lastik = M('#1a1b1e', 'seramik', 0.86), ip = M('#8d92a0', 'kumas', 0.8), ipA = M('#5d5b55', 'kumas', 0.85), ser = M('#b9bcbb', 'seramik', 0.38), kob = M('#2a62ff', 'seramik', 0.4, 0, 0.9), met = M('#9aa1a8', 'metal', 0.34, 0.9);
const etek = new Yuzey([[0.5, 0.25, 0.2, 0.4, 0, 0.05], [0.74, 0.2, 0.155, 0.25, 0, 0.02], [0.9, 0.184, 0.128, 0.15], [1.04, 0.142, 0.112, 0.112]]);
const yaka = new Yuzey([[1.43, 0.112, 0.08, 0.1, 0, 0.008], [1.475, 0.088, 0.076, 0.088, 0, 0.008], [1.55, 0.094, 0.094, 0.094, 0, 0.004]]);
const cek = (u, y) => { const a = Math.abs(isaretli(u)); return 0.015 - 0.013 * yum(1.172, 1.148, y) + 0.017 * can(y - 1.19, 0.035) + kirisik(u, y, 1.2, 0.05, 0.0055) * (0.4 + 0.6 * Math.abs(Math.sin(u * 12.6))) + 0.004 * can(y - 1.35, 0.05) * can(a - 0.21, 0.045) * Math.sin(y * 150 + a * 60); };
export default {
  kimlik: 'poyraz', kis: [1, 0.5, 0.32, 0.15], kz, efekt: 'hava', catlak: '#2a62ff',
  susler: { ek: { ust: 'gogus', p: [-0.06, 1.45, 0.1] } },
  yuz: yuzCiz(YUZ),
  eldiven: () => ({ mal: koyu, parmakMal: koyu, ust: ser, kalin: 0.9 }),
  kolGiydir(o, yan) {
    // keten kol: dirsekte ve bilekte kırışır, manşet lacivert
    o.loft(kz, { y: o.birinci ? kolY(o) : [-0.5, -0.475, -0.45, -0.42, -0.385, -0.35, -0.32, -0.295, -0.27, -0.245, -0.215, -0.18, -0.13, -0.07, 0.0, 0.045], dil: 14, off: (u, y) => 0.0085 - 0.0035 * yum(-0.1, 0, y) + kirisik(u, y, -0.29, 0.05, 0.006) + kirisik(u, y, -0.46, 0.03, 0.0045) + 0.003 * can(y + 0.05, 0.05), mal: yan === 'L' ? lac : keten, ag: kolAg });
    o.loft(kz, { y: [-0.522, -0.518, -0.492, -0.486], dil: 13, off: (u, y) => (y < -0.52 || y > -0.488 ? 0.004 : 0.0125), mal: lac, ag: kolAg }); dikis(o, kz, [[0.25, -0.48], [0.25, -0.05]], { mal: yan === 'L' ? ip : ipA, off: 0.0125, ag: kolAg, n: 34 });
    // bilek basınç cihazı: iki ince halka, dört hava memesi
    o.yer({ p: [0, -0.448, 0.001] }, () => { o.halka(0.052, 0.008, 0.03, { mal: koyu, ag: 'onkol', dil: 18 }); for (const y of [-0.012, 0.012]) o.yer({ p: [0, y, 0] }, () => o.halka(0.0545, 0.006, 0.006, { mal: met, ag: 'onkol', dil: 18, enCok: 1 })); o.halka(0.0535, 0.006, 0.005, { mal: kob, ag: 'onkol', dil: 18, enCok: 1 });
      for (const a of [0.6, 1.57, 2.54, 4.71]) o.yer({ p: [Math.sin(a) * 0.056, 0, -Math.cos(a) * 0.056] }, () => o.boru([[0, -0.016, 0, 0.003], [0, -0.012, 0, 0.0062], [0, 0.012, 0, 0.0062], [0, 0.016, 0, 0.003]], { dil: 8, mal: ser, ag: 'onkol', kapak: [1, 1], enaz: 5, enCok: 1 })); });
    if (o.birinci) return;
    // omuz örtüsü: üç kat yumuşak kumaş, alttan üste biner (solda uzun, sağda kısa)
    const L = yan === 'L' ? 1 : 0.72; [[-0.17, -0.03, 0.0158, astar], [-0.125, -0.005, 0.0186, keten], [-0.075, 0.038, 0.0214, lac]].forEach(([y0, y1, off, mal], i) => o.yama(kz, { u: [-0.05, 0.55], y: [y1 - (y1 - y0) * L, y1], nu: 9, nv: 4, off: off - 0.004, kal: (s, t) => 0.0024 + 0.0012 * (1 - t) + 0.002 * Math.sin(s * 19 + i * 2) * (1 - t), pah: 0.004, kose: 0, mal, ag: kolAg, enCok: i ? 2 : 1, sekil: (s, t) => [s, t + (1 - t) * 0.42 * Math.abs(2 * s - 1) ** 2.2] })); isaretKoy(o, kz, 0.016, yan === 'L' ? -0.205 : -0.175);
  },
  beden(o, kat) {
    giysi(o, gz, ic, { off: 0.003 }); o.loft(gz, { y: [0.835, 0.86, 0.9, 0.95, 1.0, 1.045, 1.048], dil: 20, off: (u, y) => (y > 1.046 ? 0.002 : 0.0085) + kirisik(u, y, 0.88, 0.04, 0.003), mal: pan, ag: govdeAg });
    // kısa ceket: bol, belde toplanan keten; alt bant ve omuzluk lacivert
    o.loft(gz, { y: [1.128, 1.145, 1.165, 1.185, 1.205, 1.225, 1.25, 1.28, 1.315, 1.35, 1.385, 1.41], dil: 26, off: cek, mal: keten, arkaMal: lac, ag: govdeAg, cift: true });
    o.loft(gz, { y: [1.094, 1.1, 1.13, 1.146, 1.15], dil: 22, off: (u, y) => (y < 1.097 ? 0.008 : 0.019 + 0.0012 * Math.sin(u * 400)), mal: lac, ag: govdeAg, enaz: 9 });
    o.loft(gz, { y: [1.372, 1.376, 1.395, 1.415, 1.435, 1.45, 1.468], dil: 22, off: (u, y) => cek(u, y) + (y < 1.374 ? 0 : 0.0042), mal: lac, ag: govdeAg, enaz: 9 });
    for (const [a, b] of [[-0.24, 0.24], [0.27, 0.73]]) dikis(o, gz, [[a, 1.382], [(a + b) / 2, 1.382], [b, 1.382]], { mal: ip, off: 0.0215, ag: govdeAg, n: 34 });
    // kapaklı fermuar, cep, göğüs çizgisi
    o.yama(gz, { u: [-0.022, 0.03], y: [1.12, 1.452], nu: 2, nv: 12, off: (u, y) => cek(u, y), kal: 0.0065, pah: 0.004, kose: 0, mal: keten, ag: govdeAg }); for (const u of [-0.016, 0.024]) dikis(o, gz, [[u, 1.13], [u, 1.29], [u, 1.445]], { mal: ipA, off: 0.027, ag: govdeAg, n: 34 }); for (let i = 0; i < 5; i++) o.otur(gz, 0.004, 1.15 + i * 0.066, 0.03, () => o.yer({ r: [Math.PI / 2, 0, 0] }, () => o.halka(0.0032, 0.0062, 0.004, { mal: met, ag: 'gogus', dil: 10, enCok: 0 })));
    o.yama(gz, { u: [0.075, 0.18], y: [1.27, 1.345], nu: 3, nv: 3, off: 0.0175, kal: 0.006, pah: 0.004, kose: 0.1, mal: keten, ag: govdeAg, enCok: 1 }); o.yama(gz, { u: [0.07, 0.185], y: [1.325, 1.356], nu: 3, nv: 1, off: 0.022, kal: 0.006, pah: 0.004, kose: 0.2, mal: ketenK, ag: govdeAg, enCok: 1 }); dikis(o, gz, [[0.083, 1.335], [0.083, 1.279], [0.172, 1.279], [0.172, 1.335]], { mal: ipA, off: 0.026, ag: govdeAg, n: 18 });
    o.serit(gz, [[-0.07, 1.2], [-0.075, 1.27], [-0.09, 1.355]], { en: 0.004, off: 0.0215, mal: kob, ag: govdeAg, n: 7, enCok: 2 }); o.serit(gz, [[-0.07, 1.2], [-0.075, 1.27], [-0.09, 1.355]], { en: 0.011, off: 0.0195, mal: koyu, ag: govdeAg, n: 7 });
    for (const s of [-1, 1]) dikis(o, gz, [[s * 0.4, 1.17], [s * 0.415, 1.27], [s * 0.39, 1.365]], { mal: ipA, off: 0.0215, ag: govdeAg, n: 24 });
    // deri kemer, toka, yan çanta
    o.loft(gz, { y: [0.996, 1.0, 1.032, 1.036], dil: 20, off: (u, y) => (y > 0.998 && y < 1.034 ? 0.017 : 0.012), mal: koyu, ag: govdeAg }); o.otur(gz, 0.0, 1.016, 0.019, () => { o.blok(0.05, 0.04, 0.007, { pah: 0.003, mal: met, ag: 'kok', enCok: 1 }); o.yer({ p: [0, 0, -0.003] }, () => o.blok(0.032, 0.024, 0.006, { pah: 0.002, mal: koyu, ag: 'kok', enCok: 1 })); }); o.otur(gz, 0.2, 0.985, 0.03, () => { o.blok(0.07, 0.075, 0.034, { pah: 0.009, mal: koyu, ag: 'kok', enCok: 2 }); o.yer({ p: [0, 0.022, -0.004] }, () => o.blok(0.074, 0.036, 0.036, { pah: 0.008, mal: burunM, ag: 'kok', enCok: 1 })); });
    // kırlangıç kuyruk
    o.oynak(dalga(0.9, 0.42, [0.024, 0.01, 0.07]), () => { panel(o, etek, { u: [0.5, 0.77], ust: 1.02, alt: 0.42, uc: 0.42, kay: -0.02, nu: 10, nv: 9, off: 0.02, kat: 0.014, mal: keten, arkaMal: astar, kenar: lac, kenarEn: 0.008, ag: etekAg(0.45) }); panel(o, etek, { u: [0.27, 0.5], ust: 1.02, alt: 0.54, uc: 0.42, kay: 0.03, nu: 10, nv: 8, off: 0.02, kat: 0.013, mal: lac, arkaMal: astar, kenar: keten, kenarEn: 0.006, ag: etekAg(0.45) }); });
    // dik yaka: solda yüksek, önü açık
    boyunKoy(o, gz, ten, 1.472); o.izgara((s, t) => { const u = ara(0.1, 0.93, s), y = ara(1.435, 1.512 + 0.034 * yum(0.2, 0.7, u) * yum(0.97, 0.85, u), t); return yaka.nokta(u, y, 0.004 + 0.006 * t * t + 0.002 * Math.sin(u * 40) * t); }, o.d(20, 8), o.d(5, 2), { mal: keten, arkaMal: lac, ag: (x, y) => (y > 1.5 ? ['gogus', 0.6, 'boyun', 0.4] : ['gogus', 1]), cift: true, uv: [5, 1] }); dikis(o, yaka, [[0.12, 1.503], [0.4, 1.517], [0.6, 1.526], [0.9, 1.512]], { mal: ipA, off: 0.0125, ag: 'gogus', n: 40 });
    // atkı ucu: rüzgârda iki kumaş şerit
    for (const [i, x, l, w] of [[0, 0, 0.5, 0.05], [1, 0.045, 0.34, 0.036]]) o.oynak((X, y, z) => { const t = yum(0.1, 0.55, z); return [0.05 * t, 0.06 * t, 0.01 * t, 0]; }, () => o.izgara((s, t) => { const q = s * 2 - 1, W_ = w * (0.55 + 0.45 * yum(0, 0.35, t)); return [-0.06 + x + q * W_ - 0.05 * t, 1.468 - 0.02 * i - 0.2 * t * t + 0.012 * Math.sin(t * 9 + i) * t - 0.012 * q * q + 0.006 * Math.sin(q * 5 + t * 4), 0.085 + l * t * 0.92 - 0.03 * t * Math.abs(q)]; }, o.d(5, 2), o.d(11, 4), { mal: i ? astar : lac, arkaMal: i ? astar : ic, cift: true, ag: 'ek', uv: [1.2, 4] }));
    for (const yan of ['L', 'R']) {
      o.kol(yan, () => { this.kolGiydir(o, yan); elKoy(o, koyu, { ust: burunM, kalin: 1.0 }); });
      o.bacak(yan, () => {
        // pantolon: diz arkasında ve çizme ağzında kırışır; yanında dikiş, dizde deri yama
        o.loft(bz, { y: [0.3, 0.33, 0.36, 0.395, 0.43, 0.46, 0.49, 0.52, 0.55, 0.585, 0.64, 0.71, 0.79, 0.87, 0.94], dil: 15, off: (u, y) => 0.0075 - 0.004 * yum(0.36, 0.34, y) + (0.005 * can(y - 0.385, 0.03) + kirisik(u, y, 0.385, 0.03, 0.0065)) * yum(0.355, 0.375, y) + kirisik(u, y, 0.5, 0.045, 0.0045) * (0.35 + 0.65 * yum(0.1, 0.4, Math.abs(isaretli(u)))) + kirisik(u, y, 0.86, 0.04, 0.0035), mal: pan, ag: bacakAg }); dikis(o, bz, [[0.25, 0.42], [0.25, 0.65], [0.25, 0.9]], { mal: ip, off: 0.0125, ag: bacakAg, n: 46 });
        o.yama(bz, { u: [-0.15, 0.15], y: [0.445, 0.605], nu: 6, nv: 6, off: 0.006, kal: (s, t) => 0.007 + 0.006 * can(t - 0.42, 0.2) * can(s - 0.5, 0.3), pah: 0.004, kose: 0.3, mal: koyu, ag: bacakAg }); dikis(o, bz, [[-0.125, 0.47], [-0.128, 0.58], [0.128, 0.58], [0.125, 0.47], [-0.125, 0.47]], { mal: ip, off: 0.0165, ag: bacakAg, n: 36 });
        // çizme: konç, iki kayış, toka, lastik taban
        o.loft(bz, { y: [0.075, 0.1, 0.13, 0.16, 0.2, 0.25, 0.3, 0.335, 0.35, 0.353], dil: 15, off: (u, y) => (y > 0.352 ? 0.006 : 0.0135 + 0.004 * can(y - 0.345, 0.008) + kirisik(u, y, 0.125, 0.03, 0.005)), mal: cizme, ag: bacakAg });
        for (const y of [0.175, 0.29]) { o.loft(bz, { y: [y - 0.013, y - 0.011, y + 0.011, y + 0.013], dil: 15, off: (u, Y) => (Math.abs(Y - y) < 0.012 ? 0.0195 : 0.013), mal: koyu, ag: bacakAg, enaz: 7 }); o.otur(bz, 0.2, y, 0.021, () => o.blok(0.022, 0.03, 0.006, { pah: 0.002, mal: met, ag: 'baldir', enCok: 0 })); } dikis(o, bz, [[0, 0.2], [0, 0.265]], { mal: ipA, off: 0.0155, ag: bacakAg, n: 8 });
        botKoy(o, { mal: cizme, taban: lastik, uc: burunM, en: 0.93, topuk: 0.02, sivri: 0.15, tabanY: 0.026 });
      });
    }
    basKoy(o, hz, kat, ten); kasKoy(o, hz, M('#6b3218', 'sac', 0.6), { n: 30, en: 0.0019, boy: 0.007, kal: 0.8 }); const cz = (u) => { const a = Math.abs(u); return ara(1.750, 1.738, yum(0.03, 0.09, a)) - 0.036 * yum(0.09, 0.155, a) - 0.036 * can(a - 0.186, 0.019) - 0.016 * can(a - 0.25, 0.03) - 0.070 * yum(0.283, 0.325, a) - 0.014 * yum(0.33, 0.44, a) + 0.004 * Math.sin(u * 47); };
    // rüzgârın yatırdığı saç: kabuk + kat kat tel kartları. Yanlar kısa ve yatık, tepe sola ve geriye akar
    sacKep(o, hz, cz, (u, t) => 0.004 + 0.011 * Math.sin(Math.min(1, t * 1.25) * 1.57), sacK, { nu: 44, nv: 8 });
    const isr = (u) => (u > 0.5 ? u - 1 : u);
    sacOr(o, hz, 165, (r, q) => { const u = isr(0.16 + 0.68 * q), a = Math.abs(u), s = Math.sign(u), y0 = cz(u) - 0.002; return { u, y: y0 + (1.764 - y0) * r() ** 0.6, git: [s * (0.03 + 0.03 * r()) * (a < 0.33 ? 1 : 0.3), -0.028 + 0.012 * yum(0.33, 0.45, a) * yum(1.68, 1.65, y0) - 0.014 * r()], off: 0.008 + 0.004 * r(), kalk: 0.003 * r(), en: 0.0075 + 0.003 * r(), altY: 1.575 }; }, { mal: sac, mal2: sacK, tohum: 3 }); // yan ve ense
    sacOr(o, hz, 54, (r, q) => { const s = q < 0.5 ? 1 : -1, a = 0.085 + 0.15 * r(); return { u: s * a, y: cz(s * a) - 0.003 + 0.006 * r(), git: [s * (0.03 + 0.03 * r()), 0.004 - 0.03 * yum(0.1, 0.22, a)], off: 0.004, kalk: 0.004 + 0.004 * r(), en: 0.006 + 0.003 * r(), kal: 0.001 }; }, { mal: sac, mal2: sacK, tohum: 23 }); // saç çizgisi
    sacOr(o, hz, 70, (r, q) => { const u = 0.17 - 0.37 * q, g = r(); return { u, y: cz(u) - 0.002 + 0.007 * r(), git: [-0.07 - 0.07 * g, 0.012 + 0.016 * r()], off: 0.006, kalk: 0.014 + 0.012 * r(), savur: [-0.008 - 0.014 * g, 0.004 * r(), 0.012 * r()], en: 0.0085 + 0.004 * r(), n: 6 }; }, { mal: sac, mal2: sacA, tohum: 29 }); // ön
    sacOr(o, hz, 105, (r, q) => { const u = 0.21 - 0.44 * q + 0.04 * (r() - 0.5), g = r(); return { u, y: 1.755 + 0.031 * r(), git: [-0.10 - 0.09 * g, 0.010 * (r() - 0.5) + (u < -0.05 ? -0.026 : 0.004)], off: 0.013, kalk: 0.012 + 0.018 * r(), savur: [-0.014 - 0.022 * g, 0.002 + 0.008 * r(), 0.010 + 0.016 * r()], en: 0.009 + 0.004 * r(), n: 6 }; }, { mal: sac, mal2: sacA, tohum: 11 });
    sacOr(o, hz, 105, (r, q) => { const u = 0.23 + 0.5 * q; return { u, y: 1.748 + 0.03 * r(), git: [0.05 + 0.05 * r(), -0.022 - 0.03 * r()], off: 0.014, kalk: 0.010 + 0.010 * r(), savur: [-0.016 - 0.014 * r(), 0.003 * r(), 0.012 + 0.012 * r()], en: 0.009 + 0.004 * r() }; }, { mal: sac, mal2: sacA, tohum: 17 });
  },
};
