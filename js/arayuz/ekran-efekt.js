// Ekran üstü efekt katmanı: hasar kızarması, kör olma, sersemleme, yanma kenarı, ölüm kararması. Yetenekler de bunu kullanacak.
export class EkranEfekt {
  constructor(kok, tuval) { this.t = tuval; this.k = {}; this.s = {}; for (const a of ['dusuk', 'hasar', 'yanma', 'sersem', 'kor', 'olum']) { const e = document.createElement('div'); e.className = 'ef ' + a; kok.append(e); this.k[a] = e; this.s[a] = { t: 0, sure: 1, guc: 0 }; } this.sars = 0; this.son = {}; }
  ac(ad, sure, guc = 1) { const s = this.s[ad]; s.t = s.sure = sure; s.guc = Math.min(1, Math.max(guc, ad === 'hasar' ? s.simdi * 0.7 + guc * 0.6 || guc : guc)); }
  kapa(ad) { this.s[ad].t = 0; }
  sarsinti(g) { this.sars = Math.min(1, this.sars + g); }
  guncelle(dt, z) {
    for (const [a, s] of Object.entries(this.s)) { if (s.t > 0) s.t = Math.max(0, s.t - dt); const f = s.t / s.sure; s.simdi = s.t <= 0 ? 0 : s.guc * (a === 'kor' ? (f > 0.45 ? 1 : (f / 0.45) ** 1.6) : a === 'olum' ? 1 : a === 'yanma' ? Math.min(1, f * 4) * (0.75 + 0.25 * Math.sin(z * 11)) : a === 'sersem' ? Math.min(1, f * 3) : f); const o = s.simdi.toFixed(2); if (this.son[a] !== o) { this.son[a] = o; this.k[a].style.opacity = o; this.k[a].style.visibility = o === '0.00' ? 'hidden' : 'visible'; } }
    this.sars = Math.max(0, this.sars - dt * 3.2); const q = this.s.sersem.simdi; // sersem: görüntü ağır ağır yalpalar
    const tr = q > 0.01 ? 'scale(' + (1 + q * 0.05).toFixed(3) + ') rotate(' + (Math.sin(z * 2.1) * q * 1.5).toFixed(2) + 'deg)' : ''; if (this.son.tr !== tr) { this.son.tr = tr; this.t.style.transform = tr; }
  }
}
