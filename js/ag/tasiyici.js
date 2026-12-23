// TAŞIYICI: iletiyi karşıya götüren katman. Üç uygulama aynı arayüzü verir:
//   const t = X.hostAc(kod, olay)   ya da   X.baglan(kod, olay)
//   t.gonder(kime, veri, {guvenilir = true})   kime: host için bağlantı no ('b1'...), istemci için 'host' · veri: metin ya da Uint8Array
//   t.at(kime)  bağlantıyı keser   ·   t.kapat()
//   olay: {acik(), hata(tur), baglandi(kime), kapandi(kime), mesaj(kime, veri, guvenilir)}
//   hata türleri: kod-dolu, oda-yok, baglanamadi, sinyal, kutuphane, tarayici
// Bağlantı numarası hostun kendi sayacıdır; PeerJS kimliği ve IP hiçbir üst katmana verilmez.
import { rastgele } from '../sim/rastgele.js';

const ONEK = 'rsarena-', AZAMI_VERI = 65536, KATILMA_MS = 15000;
const PEER_ADRES = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'; // sabit sürüm
const sessiz = (f) => { try { return f(); } catch { return undefined; } };
const uygun = (v) => (typeof v === 'string' ? v.length <= AZAMI_VERI : v instanceof Uint8Array && v.byteLength <= AZAMI_VERI);
const baytla = (v) => (v instanceof ArrayBuffer ? new Uint8Array(v) : ArrayBuffer.isView(v) ? new Uint8Array(v.buffer, v.byteOffset, v.byteLength) : v);

// --- 1) PeerJS (WebRTC). Aracı sunucu yalnız tanıştırır; oyun verisi eşler arasında gider.
let peerSozu = null;
function peerYukle() {
  if (globalThis.Peer) return Promise.resolve(globalThis.Peer);
  if (typeof document === 'undefined') return Promise.reject(new Error('PeerJS yalnız tarayıcıda'));
  return (peerSozu ||= new Promise((tamam, ret) => {
    const s = document.createElement('script'); s.src = PEER_ADRES; s.crossOrigin = 'anonymous'; s.referrerPolicy = 'no-referrer';
    s.onload = () => (globalThis.Peer ? tamam(globalThis.Peer) : ret(new Error('kutuphane'))); s.onerror = () => { peerSozu = null; s.remove(); ret(new Error('kutuphane')); };
    document.head.append(s);
  }));
}
// PeerJS'in reliable:false seçeneği yalnız sırayı kaldırır (ordered:false), yeniden göndermeyi KAPATMAZ (kaynağı: negotiator.ts, 1.5.4).
// Bu yüzden hızlı kanal aynı bağlantının üstünde, iki uçta aynı numarayla (negotiated) açılır: gerçekten güvenilmez, ek tanışma gerekmez.
export function hizliKanal(pc, mesaj) {
  const k = sessiz(() => pc.createDataChannel('hizli', { negotiated: true, id: 101, ordered: false, maxRetransmits: 0 })); if (!k) return null;
  k.binaryType = 'arraybuffer'; k.onmessage = (e) => mesaj(baytla(e.data)); return k;
}
function peerSar(c, olay) { // olay: {acik, mesaj, kapandi}
  let hizli = null, bitti = false; const son = () => { if (!bitti) { bitti = true; olay.kapandi(); } }, al = (v, g) => { if (!bitti && uygun(v)) olay.mesaj(v, g); };
  c.on('open', () => { hizli = hizliKanal(c.peerConnection, (v) => al(v, false)); olay.acik(); });
  c.on('data', (v) => al(baytla(v), true)); c.on('close', son); c.on('error', son);
  return {
    gonder(v, guvenilir) {
      if (!c.open) return;
      if (!guvenilir && hizli?.readyState === 'open') { if (hizli.bufferedAmount < 16384) sessiz(() => hizli.send(v)); return; } // tıkanırsa eski görüntü yığılmaz
      sessiz(() => c.send(v)); // hızlı kanal açılamadıysa her şey güvenilir kanaldan gider
    },
    kapat: () => sessiz(() => c.close()),
  };
}
export const peerTasiyici = {
  ice: () => globalThis.peerjs?.util?.defaultConfig?.iceServers || [{ urls: 'stun:stun.l.google.com:19302' }], // sesli sohbet, oyun bağıyla aynı buluşma sunucularını kullanır
  hostAc(kod, olay) {
    let peer = null, bitti = false, acildi = false, deneme = 0, saat = null, sayac = 0; const baglar = new Map();
    const planla = () => { if (!bitti && !saat) saat = setTimeout(() => { saat = null; onar(); }, Math.min(15000, 1000 * 2 ** Math.min(deneme++, 4)) * (0.8 + Math.random() * 0.4)); };
    const onar = () => { if (bitti || peer?.open) return; if (!peer || peer.destroyed) return kur(); if (peer.disconnected) sessiz(() => peer.reconnect()); planla(); }; // aracı koparsa oyuncu bağlantıları yaşar
    const kur = () => peerYukle().then((Peer) => {
      if (bitti) return; const p = peer = new Peer(ONEK + kod.toLowerCase(), { debug: 0 });
      p.on('open', () => { if (bitti || p !== peer) return; deneme = 0; if (!acildi) { acildi = true; olay.acik?.(); } });
      p.on('connection', (c) => {
        if (bitti || p !== peer || c.serialization !== 'raw' || baglar.size >= 24) { sessiz(() => c.close()); return; }
        const no = 'b' + ++sayac; let acik = false;
        const b = peerSar(c, { acik: () => { acik = true; olay.baglandi?.(no); }, mesaj: (v, g) => { if (baglar.has(no)) olay.mesaj?.(no, v, g); }, kapandi: () => { if (baglar.delete(no) && acik) olay.kapandi?.(no); } }); baglar.set(no, b);
      });
      p.on('disconnected', () => { if (p === peer) planla(); }); p.on('close', () => { if (p === peer) planla(); });
      p.on('error', (h) => {
        if (bitti || p !== peer) return; const tur = h?.type;
        if (tur === 'browser-incompatible') olay.hata?.('tarayici');
        else if (tur === 'unavailable-id' && !acildi) { bitti = true; sessiz(() => p.destroy()); olay.hata?.('kod-dolu'); }
        else if (['network', 'server-error', 'socket-error', 'socket-closed', 'ssl-unavailable', 'unavailable-id'].includes(tur)) { olay.hata?.('sinyal'); planla(); } // tek oyuncunun WebRTC hatası odayı etkilemez
      });
    }).catch(() => { if (!bitti) olay.hata?.('kutuphane'); });
    kur();
    return {
      gonder(kime, v, { guvenilir = true } = {}) { baglar.get(kime)?.gonder(v, guvenilir); },
      at(kime) { const b = baglar.get(kime); if (b) { baglar.delete(kime); b.kapat(); } },
      kapat() { bitti = true; clearTimeout(saat); baglar.clear(); if (peer) sessiz(() => peer.destroy()); },
    };
  },
  baglan(kod, olay) {
    let bitti = false, peer = null, b = null, acik = false;
    const son = (tur) => { if (bitti) return; bitti = true; clearTimeout(sure); if (peer) sessiz(() => peer.destroy()); if (acik) olay.kapandi?.('host'); else olay.hata?.(tur); };
    const sure = setTimeout(() => son(b ? 'baglanamadi' : 'sinyal'), KATILMA_MS);
    peerYukle().then((Peer) => {
      if (bitti) return; peer = new Peer({ debug: 0 }); // kimliği aracı rastgele verir
      peer.on('open', () => { if (bitti || b) return; b = peerSar(peer.connect(ONEK + kod.toLowerCase(), { reliable: true, serialization: 'raw' }), { acik: () => { if (bitti) return; acik = true; clearTimeout(sure); olay.acik?.(); }, mesaj: (v, g) => { if (!bitti) olay.mesaj?.('host', v, g); }, kapandi: () => son('baglanamadi') }); });
      peer.on('error', (h) => { if (!acik) son({ 'peer-unavailable': 'oda-yok', 'browser-incompatible': 'tarayici', webrtc: 'baglanamadi' }[h?.type] || 'sinyal'); });
    }).catch(() => son('kutuphane'));
    return { gonder(kime, v, { guvenilir = true } = {}) { if (!bitti) b?.gonder(v, guvenilir); }, at() { this.kapat(); }, kapat() { bitti = true; clearTimeout(sure); if (peer) sessiz(() => peer.destroy()); } };
  },
};

// --- 2) BroadcastChannel: aynı tarayıcıda sekmeler arası (?yerel=1 denemesi)
const YOKLA_MS = 400, SESSIZ_MS = 2500;
export const yerelTasiyici = {
  ice: () => [], // internete çıkmaz
  hostAc(kod, olay) {
    const k = new BroadcastChannel(ONEK + kod), baglar = new Map(), adres = new Map(); let acik = false, bitti = false, sayac = 0;
    k.onmessage = ({ data: m }) => {
      if (bitti || !m) return;
      if (m.t === 'yokla') { if (acik) k.postMessage({ t: 'dolu' }); return; }
      if (m.t === 'dolu') { if (!acik) { bitti = true; clearTimeout(saat); k.close(); olay.hata?.('kod-dolu'); } return; }
      if (!acik || m.kime !== 'host' || typeof m.kimden !== 'string') return; const no = adres.get(m.kimden);
      if (m.t === 'baglan' && !no) { const y = 'b' + ++sayac; adres.set(m.kimden, y); baglar.set(y, m.kimden); k.postMessage({ t: 'kabul', kime: m.kimden }); olay.baglandi?.(y); }
      else if (m.t === 'veri') { if (!no) k.postMessage({ t: 'kapat', kime: m.kimden }); else if (uygun(m.v)) olay.mesaj?.(no, m.v, m.g); }
      else if (m.t === 'kapat' && no) { adres.delete(m.kimden); baglar.delete(no); olay.kapandi?.(no); }
    };
    k.postMessage({ t: 'yokla' }); const saat = setTimeout(() => { acik = true; olay.acik?.(); }, YOKLA_MS);
    const at = (no) => { const a = baglar.get(no); if (a) { baglar.delete(no); adres.delete(a); k.postMessage({ t: 'kapat', kime: a }); } };
    return { gonder(kime, v, { guvenilir = true } = {}) { const a = baglar.get(kime); if (a && !bitti) k.postMessage({ t: 'veri', kime: a, v, g: guvenilir }); }, at, kapat() { if (bitti) return; clearTimeout(saat); for (const n of [...baglar.keys()]) at(n); bitti = true; k.close(); } };
  },
  baglan(kod, olay) {
    const k = new BroadcastChannel(ONEK + kod), ben = crypto.randomUUID(); let acik = false, bitti = false;
    const son = (tur) => { if (bitti) return; bitti = true; clearTimeout(sure); k.close(); if (acik) olay.kapandi?.('host'); else olay.hata?.(tur); };
    k.onmessage = ({ data: m }) => { if (bitti || m?.kime !== ben) return; if (m.t === 'kabul') { acik = true; clearTimeout(sure); olay.acik?.(); } else if (m.t === 'veri') { if (uygun(m.v)) olay.mesaj?.('host', m.v, m.g); } else if (m.t === 'kapat') son('baglanamadi'); };
    const sure = setTimeout(() => son('oda-yok'), SESSIZ_MS); k.postMessage({ t: 'baglan', kime: 'host', kimden: ben });
    return { gonder(kime, v, { guvenilir = true } = {}) { if (!bitti && acik) k.postMessage({ t: 'veri', kime: 'host', kimden: ben, v, g: guvenilir }); }, at() { this.kapat(); }, kapat() { if (bitti) return; k.postMessage({ t: 'kapat', kime: 'host', kimden: ben }); bitti = true; clearTimeout(sure); k.close(); } };
  },
};

// --- 3) Bellek içi sahte ağ (Node testleri). Saat elle ilerler: ag.ilerlet(ms). Aynı tohum = aynı gecikme ve kayıp.
// gecikme: tek yön ms · titreme: 0..n ms ek · kayip: 0..1 · sira: bu olasılıkla ek 30 ms (sıra bozulur). Güvenilir ileti kaybolmaz: yeniden gönderme süresi eklenir, sıra korunur.
export class SahteAg {
  constructor({ tohum = 1, gecikme = 0, titreme = 0, kayip = 0, sira = 0 } = {}) { Object.assign(this, { gecikme, titreme, kayip, sira, simdi: 0, r: rastgele(tohum), kuyruk: [], no: 0, odalar: new Map(), bayt: new Map(), adet: new Map() }); }
  koy(ms, f) { this.kuyruk.push({ t: this.simdi + ms, no: ++this.no, f }); }
  ilerlet(ms) {
    const son = this.simdi + ms;
    for (;;) { let en = null; for (const q of this.kuyruk) if (q.t <= son && (!en || q.t < en.t || (q.t === en.t && q.no < en.no))) en = q; if (!en) break; this.kuyruk.splice(this.kuyruk.indexOf(en), 1); this.simdi = Math.max(this.simdi, en.t); en.f(); }
    this.simdi = son;
  }
  yolla(hat, v, guvenilir, al) { // hat: {son, yon, no}
    if (!uygun(v)) return; const u = typeof v === 'string' ? new TextEncoder().encode(v).length : v.byteLength, a = hat.yon + hat.no; this.bayt.set(a, (this.bayt.get(a) || 0) + u); this.adet.set(a, (this.adet.get(a) || 0) + 1);
    const veri = typeof v === 'string' ? v : v.slice(); let g = this.gecikme + this.r() * this.titreme;
    if (!guvenilir) { if (this.r() < this.kayip) return; if (this.r() < this.sira) g += 30; this.koy(g, () => al(veri, false)); return; }
    while (this.r() < this.kayip) g += this.gecikme * 2 + 50; hat.son = Math.max(hat.son, this.simdi + g); this.koy(hat.son - this.simdi, () => al(veri, true));
  }
  hostAc(kod, olay) {
    if (this.odalar.has(kod)) { this.koy(0, () => olay.hata?.('kod-dolu')); return { gonder() {}, at() {}, kapat() {} }; }
    const oda = { olay, baglar: new Map(), sayac: 0 }; this.odalar.set(kod, oda); this.koy(0, () => olay.acik?.());
    return {
      gonder: (kime, v, { guvenilir = true } = {}) => { const b = oda.baglar.get(kime); if (b) this.yolla(b.in, v, guvenilir, (q, g) => { if (b.acik) b.olay.mesaj?.('host', q, g); }); },
      at: (kime) => { const b = oda.baglar.get(kime); if (b) { oda.baglar.delete(kime); this.koy(Math.max(this.gecikme, b.in.son - this.simdi), () => b.kapan()); } },
      kapat: () => { for (const b of oda.baglar.values()) this.koy(this.gecikme, () => b.kapan()); oda.baglar.clear(); this.odalar.delete(kod); },
    };
  }
  baglan(kod, olay) {
    const oda = this.odalar.get(kod); if (!oda) { this.koy(this.gecikme, () => olay.hata?.('oda-yok')); return { gonder() {}, at() {}, kapat() {} }; }
    const no = 'b' + ++oda.sayac, b = { olay, acik: true, in: { son: 0, yon: 'in', no }, cik: { son: 0, yon: 'cik', no }, kapan() { if (b.acik) { b.acik = false; olay.kapandi?.('host'); } } };
    this.koy(this.gecikme, () => { oda.baglar.set(no, b); oda.olay.baglandi?.(no); this.koy(this.gecikme, () => olay.acik?.()); });
    return {
      no, gonder: (kime, v, { guvenilir = true } = {}) => { if (b.acik) this.yolla(b.cik, v, guvenilir, (q, g) => { if (oda.baglar.has(no)) oda.olay.mesaj?.(no, q, g); }); },
      at() { this.kapat(); }, kapat: () => { if (!b.acik) return; b.acik = false; this.koy(this.gecikme, () => { if (oda.baglar.delete(no)) oda.olay.kapandi?.(no); }); },
    };
  }
}

// Zamanlayıcı: arka plan sekmesinde de atar (Worker). fn yalnız saate baktığı için fazladan çağrı zararsızdır. Dönen: durdurma işlevi
export function nabiz(fn, ms) {
  const i = setInterval(fn, ms); let w = null;
  sessiz(() => { if (typeof Worker === 'undefined' || typeof document === 'undefined') return; const u = URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),' + Number(ms) + ')'], { type: 'text/javascript' })); w = new Worker(u); URL.revokeObjectURL(u); w.onmessage = fn; });
  return () => { clearInterval(i); w?.terminate(); };
}
