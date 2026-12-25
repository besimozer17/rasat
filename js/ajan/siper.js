import { Yuzey, M, yum, can, ara, renk, karis } from './govde-orgu.js';
import { govdeAg, kolAg, bacakAg, etekAg, dalga, govdeYuzey, kolYuzey, bacakYuzey, basYuzey, panel, basKoy, boyunKoy, sacKep, sacOr, elKoy, giysi, isaretKoy, kolY, dikis, kirisik } from './ortak.js';
import { yuzCiz } from './doku.js';
import { yuzEt, kasKoy, sakalTel, sakalKabuk, percin, kundura } from './yuz-ek.js';
import { eski, boyali, gur, gur2, kayis, yakin } from './kumas-ek.js';
const YUZ = { cene: 1.07, kose: 0.75, ceneUcu: 1.02, en: 1.03, sakak: 1.0, elma: 1.15, avurt: 0.45, burun: 1.12, burunEn: 1.2, kemer: 0.35, kasKemik: 1.7, cukur: 1.2, dudakKal: 0.8, gozU: 0.07, ceneY: -2, agizY: -1, burunY: -2, tepe: 1, kulak: 1.08,
  ten: '#ad7d60', golge: '#573021', kas: '#4b423c', kasKal: 3.4, kasEgim: -1.6, kasBoy: 1.08, kasKavis: 6, kasY: -3.0, goz: '#6a5a48', gozEn: 27, gozBoy: 8.6, gozR: 6.3, gozUst: 0.85, egim: -2.0, torba: 1.0, dudak: '#8a5748', dudakBoy: 4.6, agizEn: 23, gulus: -0.6, allik: 0.18, kirpik: 1.2, cizgi: 0.85, sac: '#3d3733', sacGuc: 0.32, sacY: 1.764, sakal: 1.0, sakalRenk: '#57504a',
  boya(x, X, Y, mm, { leke, oluk }) { leke(0.0, 1.64, 12, 9, '#9a4b3a', 0.16); oluk([[-0.036, 1.7], [-0.03, 1.692], [-0.026, 1.683]], 3, 0.5, 31); } };
const kz = kolYuzey(1.17, 1.14), bz = bacakYuzey(1.12), gz = govdeYuzey({ omuz: 1.12, gogus: 1.13, bel: 1.2, kalca: 1.08, der: 1.12, kas: 0.3, boyun: 1.16 }), hz = yuzEt(basYuzey(YUZ), 1.35, [[0.11, 1.632, 0.02, 0.008, 0.0013], [0.0, 1.558, 0.05, 0.006, 0.0018]]);
// keçe: tok, mat, tepelenmiş yün; omuzda soluk, etekte taş tozu
const KC = { p: 0.98, koyu: '#38313d', benek: 0.6, olc: 0.9 }, kece = eski('#403575', { ...KC, sol: '#8a8290', solY: [1.2, 1.46], solG: 0.4, kir: '#5e5447', kirY: [0.62, 0.22], kirG: 0.75 }), keceK = eski('#403575', { ...KC, sol: '#857d8b', solY: [-0.2, 0.03], solG: 0.4 }), keceO = eski('#746b7b', { ...KC, koyu: '#463e4c', sol: '#968e9b', solY: [1.32, 1.47], solG: 0.5 }), keceA = eski('#4a4250', { p: 0.98, koyu: '#2c2631', benek: 0.6 }), astar = M('#2a252d', 'kumas', 0.96);
const deri = eski('#5a3e2a', { k: 'deri', p: 0.55, koyu: '#2c1c12', benek: 0.8, olc: 1.3 }), deriK = eski('#192538', { k: 'deri', p: 0.58, koyu: '#1b120c', benek: 0.7, olc: 1.4 }), eld = eski('#233553', { k: 'deri', p: 0.62, koyu: '#271b12', benek: 0.75, olc: 1.5 }), demir = boyali('#49adad', { guc: 0.4, p: 0.5, m: 0.6, alt: '#86817a', pas: '#5a3826', olc: 1.2 }), demirA = M('#8d8982', 'metal', 0.4, 0.8), anahtar = eski('#6a645c', { k: 'metal', p: 0.4, m: 0.8, koyu: '#38332e', benek: 0.8, olc: 3 });
const atki = eski('#7a6846', { p: 0.97, koyu: '#4b3e28', benek: 0.6, olc: 1.4 }), pan = eski('#231d42', { koyu: '#211d1f', benek: 0.6, kir: '#4d443a', kirY: [0.5, 0.25], kirG: 0.5 }), dolak = eski('#6d6358', { p: 0.97, koyu: '#443c34', benek: 0.65, kir: '#51473a', kirY: [0.3, 0.1], kirG: 0.6 }), ip = M('#a2947c', 'kumas', 0.88), ten = M('#a37459', 'ten', 0.62), kir = M('#79726b', 'sac', 0.62), kirA = M('#9d968d', 'sac', 0.58), kirK = M('#534c47', 'sac', 0.64), kirO = M('#645d57', 'sac', 0.62);
const iplik=M('#5bedd6','metal',.36,.25), zirh=M('#282043','kumas',.64);
export default {
  kimlik: 'siper', kis: [1, 0.3, 0.32, 0.13], kz, efekt: 'esik_tozu', catlak: '#b9a2cc', yuz: yuzCiz(YUZ), kenar: 0.45,
  susler: { hale3: { ust: 'gogus', p: [0, 1.42, 0.17] }, hale1: { ust: 'kok', p: [0.175, 0.985, -0.1] } },
  eldiven: () => ({ mal: eld, parmakMal: eld, ust: deriK, kalin: 1.17 }),
  kolGiydir(o, yan) {
    // kalın keçe kol, önkolda demir kuşaklı deri kolluk
    o.loft(kz, { y: o.birinci ? kolY(o).filter((y) => y > -0.47) : [-0.475, -0.455, -0.43, -0.4, -0.365, -0.335, -0.31, -0.285, -0.26, -0.23, -0.19, -0.14, -0.09, -0.04, 0.01, 0.045], dil: 17, off: (u, y) => 0.0155 + 0.007 * yum(-0.4, -0.45, y) * (o.birinci ? 0 : 1) - 0.004 * yum(-0.06, 0.03, y) - 0.009 * yum(-0.19, -0.1, y) + kirisik(u, y, -0.285, 0.055, 0.011) + kirisik(u, y, -0.16, 0.045, 0.007), mal: keceK, ag: kolAg });
    o.loft(kz, { y: [-0.549, -0.546, -0.52, -0.48, -0.44, -0.405, -0.402], dil: 18, off: (u, y) => (y < -0.547 || y > -0.404 ? 0.006 : 0.0165 + 0.004 * yum(-0.5, -0.41, y) + kirisik(u, y, -0.52, 0.02, 0.002)), mal: deri, ag: 'onkol' });
    for (const [y, f] of [[-0.532, 0.0195], [-0.474, 0.021], [-0.416, 0.0235]]) { kayis(o, kz, [[0, y], [0.25, y], [0.5, y], [0.75, y], [1, y]], { en: 0.0165, kal: 0.0036, off: f, mal: demir, ag: 'onkol', n: 26 }); percin(o, kz, [0.02, 0.14, 0.26, 0.38, 0.5, 0.63, 0.76, 0.89].map((u) => [u, y]), { off: f + 0.0032, mal: demirA, ag: 'onkol', r: 0.0038, enCok: 0 }); }
    if (o.sev < 2) for (const u of [0.14, 0.38]) kayis(o, kz, [[u, -0.525], [u, -0.475], [u, -0.42]], { en: 0.012, kal: 0.003, off: 0.0185, mal: demir, ag: 'onkol', n: 6, enCok: 1 }); dikis(o, kz, [[0.75, -0.54], [0.75, -0.41]], { mal: ip, off: 0.0215, ag: 'onkol', n: 14, en: 0.0018 });
    if (o.birinci) return;
    o.loft(kz, { y: [-0.462, -0.458, -0.43, -0.4, -0.375, -0.371], dil: 17, off: (u, y) => (y < -0.46 || y > -0.373 ? 0.012 : 0.0265 + 0.003 * yum(-0.38, -0.45, y) + 0.0012 * Math.sin(u * 25)), mal: keceA, ag: 'onkol' }); // devrik manşet
    isaretKoy(o, kz, 0.0245, -0.2);
  },
  beden(o, kat) {
    giysi(o,gz,zirh,{off:.009});
    // Baklava örgüsü iki yönde gövdeyi sarar.
    for(const yon of [-1,1]) for(let i=0;i<10;i++){
      const yol=Array.from({length:9},(_,j)=>[i/10+yon*(j-4)*.022,1+j*.052]);
      kayis(o,gz,yol,{en:.005,kal:.002,off:.012,mal:iplik,ag:govdeAg});
    }
    boyunKoy(o,gz,zirh,1.54);
    for (const yan of ['L', 'R']) {
      o.kol(yan, () => { this.kolGiydir(o, yan); elKoy(o, eld, { ust: deriK, kalin: 1.17 }); });
      o.bacak(yan, () => { o.loft(bz, { y: [0.3, 0.34, 0.38, 0.42, 0.455, 0.49, 0.525, 0.565, 0.62, 0.7, 0.79, 0.87, 0.94], dil: 16, off: (u, y) => 0.0085 + kirisik(u, y, 0.48, 0.055, 0.0085) + kirisik(u, y, 0.7, 0.05, 0.005) - 0.008 * yum(0.8, 0.9, y), mal: pan, ag: bacakAg });
        o.loft(bz, { y: [0.1, 0.105, 0.135, 0.165, 0.195, 0.225, 0.255, 0.285, 0.315, 0.345, 0.372, 0.377], dil: 17, off: (u, y) => (y < 0.103 || y > 0.374 ? 0.006 : 0.0125 + 0.0045 * Math.abs(Math.sin((y + u * 0.05) * 63))), mal: dolak, ag: bacakAg }); for (const [y, d] of [[0.17, 0.05], [0.25, -0.05], [0.33, 0.05]]) kayis(o, bz, [[0, y], [0.25, y + d * 0.5], [0.5, y + d], [0.75, y + d * 0.5], [1, y]], { en: 0.014, kal: 0.003, off: 0.0165, mal: deriK, ag: 'baldir', n: 22, enCok: 1 });
        kundura(o, { mal: deriK, taban: M('#17130f', 'seramik', 0.92), serit: demir, uc: demir, en: 1.16, tabanY: 0.028 }); o.loft(bz, { y: [0.07, 0.078, 0.1, 0.122, 0.128], dil: 16, off: (u, y) => (y > 0.125 ? 0.01 : 0.0185), mal: deriK, ag: bacakAg }); });
    }
    const maske=new Yuzey([[1.49,.056,.075,.071],[1.54,.079,.11,.095],[1.62,.102,.128,.111],[1.71,.103,.121,.116],[1.77,.08,.09,.088],[1.804,.033,.04,.04],[1.81,.001,.001,.001]]);
    o.loft(maske,{y:[1.49,1.54,1.62,1.71,1.77,1.804,1.81],dil:32,mal:zirh,ag:'bas',kapak:[1,1]});
    for(let i=0;i<10;i++) kayis(o,maske,[[i/10,1.53],[i/10,1.64],[i/10,1.73],[i/10,1.795]],{en:.0025,kal:.001,off:.002,mal:iplik,ag:'bas'});
    for(const y of [1.57,1.62,1.72,1.76]) kayis(o,maske,Array.from({length:21},(_,i)=>[i/20,y+.009*(i%2)]),{en:.002,kal:.001,off:.003,mal:iplik,ag:'bas',n:40});
    for(const d of [-1,1]) for(const k of [0,1]){
      o.izgara((u,v)=>maske.nokta(d*(.016+u*.153),1.657+.045*u+(v-.5)*(.046-.027*u),.009+k*.002),10,3,{mal:k?M('#caffeb','seramik',.22):iplik,ag:'bas',cift:true});
    }
  },
};