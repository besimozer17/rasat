// Oyuncu hareketi: saf, belirlenimci. Aynı fonksiyon ileride hem host'ta hem istemci tahmininde çalışacak.
import { ADIM, HAREKET as H } from './ayar.js';
import { DUGME as D } from './girdi.js';

export const hareketDurumu = (x = 0, y = 0, z = 0) => ({
  x, y, z, vx: 0, vy: 0, vz: 0, yerde: true, comel: 0, // comel: 0 ayakta .. 1 tam çömelik
  zipBasili: false, inisT: 0, yol: 0, gozSapma: 0, tepeY: y, yavasT: 0, zemin: 'tas',
  kalk: 0, tabanUst: y, // havada çömelme: ayaklar bu kadar yukarı çekildi (m) · çekilmemiş ayağın bu uçuştaki en yüksek yeri
});

export const boy = (d) => H.boy + (H.boyComel - H.boy) * d.comel;
export const gozY = (d) => d.y + H.goz + (H.gozComel - H.goz) * d.comel + d.gozSapma;
export const cekimi = (d) => H.yercekimi * (d.cekim ?? 1); // d.cekim: yerçekimi çarpanı (yalnız hile açıkken vardır)
export const dusmeHasari = (h) => (h < H.dusmeGuvenli ? 0 : Math.round(H.dusmeTaban + (h - H.dusmeGuvenli) * H.dusmeHasar));
export const yatayHiz = (d) => Math.hypot(d.vx, d.vz);

// silahHiz: elde tutulan silahın koşu hızı. olaylar: {tip:'adim'|'zipla'|'inis', ...} eklenir.
export function hareketAdim(d, g, dunya, silahHiz, olaylar = [], nisan = false) {
  const dt = ADIM;
  // --- çömelme (yumuşak); kalkarken tavan denetlenir
  // Yerde baş iner. Havada baş ve zıplama yolu değişmez: ayaklar yukarı çekilir, bırakınca geri uzar.
  const comelIstek = !!(g.d & D.comel), cekme = H.goz - H.gozComel;
  if (d.yerde) { d.kalk = 0; d.tabanUst = d.y; }
  if (comelIstek) {
    const yeni = Math.min(1, d.comel + dt / H.comelmeSuresi);
    if (!d.yerde) { const e = (yeni - d.comel) * cekme; d.y += e; d.kalk += e; }
    d.comel = yeni;
  } else if (d.comel > 0) {
    const yeni = Math.max(0, d.comel - dt / H.kalkmaSuresi), b = H.boy + (H.boyComel - H.boy) * yeni; let y = d.y, e = 0;
    if (d.kalk > 0) { e = yeni ? Math.min(d.kalk, (d.comel - yeni) * cekme) : d.kalk; const z = dunya.zemin(d.x, d.z, H.yaricap * 0.92, d.y + 0.001); y = z ? Math.max(z.y, d.y - e) : d.y - e; }
    if (dunya.tavan(d.x, d.z, H.yaricap - 0.02, d.y + boy(d)) >= y + b) { d.comel = yeni; d.y = y; d.kalk -= e; }
  }
  const yuru = !!(g.d & D.yuru);

  // --- istenen yön ve hız
  const ileri = (g.d & D.ileri ? 1 : 0) - (g.d & D.geri ? 1 : 0), yan = (g.d & D.sag ? 1 : 0) - (g.d & D.sol ? 1 : 0);
  const s = Math.sin(g.yaw), c = Math.cos(g.yaw);
  let ix = -s * ileri + c * yan, iz = -c * ileri - s * yan;
  const u = Math.hypot(ix, iz);
  if (u > 0) { ix /= u; iz /= u; }
  let hiz = silahHiz;
  if (d.comel > 0.5 && !(d.kalk > 0)) hiz *= H.comelCarpan; else if (yuru) hiz *= H.yuruCarpan;
  if (nisan) hiz *= H.nisanCarpan;
  if (d.yavasT > 0) { hiz *= 1 - H.vurulmaYavas * (d.yavasT / H.vurulmaSure); d.yavasT = Math.max(0, d.yavasT - dt); }

  // --- zıplama (basılı tutmak tekrar zıplatmaz)
  const zip = !!(g.d & D.zipla);
  if (zip && !d.zipBasili && d.yerde) {
    d.vy = Math.sqrt(2 * H.yercekimi * H.ziplamaYuk); d.yerde = false; d.tepeY = d.y;
    olaylar.push({ tip: 'zipla' });
  }
  d.zipBasili = zip;

  // --- sürtünme + ivme
  const v0 = Math.hypot(d.vx, d.vz);
  if (d.yerde) {
    // ters tuş freni: eksen eksen (W basılıyken A'dan D'ye geçiş de yan kaymayı keser). A+D birlikte = net istek sıfır = fren.
    const cy = d.vx * c - d.vz * s, ci = -d.vx * s - d.vz * c; // hızın sağ ve ileri bileşeni
    const fy = (g.d & D.sag && g.d & D.sol) || yan * cy < -0.05, fi = (g.d & D.ileri && g.d & D.geri) || ileri * ci < -0.05;
    if (v0 > 0) {
      const birak = u === 0 && !fy && !fi && v0 <= silahHiz * 1.05, k = Math.max(0, v0 - Math.max(v0, birak ? H.birakDurma : H.durmaHizi) * (birak ? H.birakSurtunme : H.surtunme) * dt) / v0;
      d.vx *= k; d.vz *= k;
      if (fy || fi) {
        const by = fy ? cy * k : 0, bi = fi ? ci * k : 0, b = Math.hypot(by, bi), f = b > 0 ? Math.min(1, H.karsiIvme * silahHiz * dt / b) : 0; // sıfırı aşmaz: önce durur, sonra döner
        d.vx -= (by * c - bi * s) * f; d.vz -= (-by * s - bi * c) * f;
      }
    }
    if (fy || fi) { // fren yapılan eksende bu adım hızlanma yok
      const iy = fy ? 0 : ix * c - iz * s, ii = fi ? 0 : -ix * s - iz * c; ix = iy * c - ii * s; iz = -iy * s - ii * c;
    }
    if (u > 0) {
      const su = d.vx * ix + d.vz * iz, ek = hiz - su;
      if (ek > 0) { const a = Math.min(ek, H.ivme * hiz * dt); d.vx += ix * a; d.vz += iz * a; }
    }
  } else if (u > 0) {
    const su = d.vx * ix + d.vz * iz, ek = hiz - su;
    if (ek > 0) { const a = Math.min(ek, H.havaIvme * hiz * dt); d.vx += ix * a; d.vz += iz * a; }
    const v = Math.hypot(d.vx, d.vz), ust = Math.max(v0, hiz);
    if (v > ust) { d.vx *= ust / v; d.vz *= ust / v; }
  }

  // vurulunca yavaşlama hıza HEMEN yansır (sürtünmeyle erimesi beklenirse %72,5 yerine en çok ~%30 yavaşlıyordu). Savrulma hızlarına dokunmaz.
  if (d.yerde && d.yavasT > 0) { const v = Math.hypot(d.vx, d.vz); if (v > hiz && v <= silahHiz * 1.05) { d.vx *= hiz / v; d.vz *= hiz / v; } }

  // --- yatay yol
  const eskiX = d.x, eskiZ = d.z, eskiY = d.y;
  if (!d.yerde) d.tabanUst = Math.max(d.tabanUst, d.y - d.kalk);
  const basamak = d.yerde ? H.basamak : Math.min(Math.max(0, H.havaBasamak - d.kalk), d.tabanUst + H.havaBasamak - d.y); // ayak çekmek tırmanma sınırını yükseltmez
  d.x += d.vx * dt; d.z += d.vz * dt;
  dunya.it(d, H.yaricap, d.y + basamak + 0.001, d.y + boy(d));

  // --- dikey yol
  if (d.yerde) {
    const z = dunya.zemin(d.x, d.z, H.yaricap * 0.92, d.y + basamak);
    if (z && z.y >= d.y - H.basamak - 0.05) {
      if (z.y > d.y + 1e-4 && dunya.tavan(d.x, d.z, H.yaricap * 0.92, z.y + boy(d) - 0.29) < z.y + boy(d)) {
        d.x = eskiX; d.z = eskiZ; d.vx = d.vz = 0; // basamağın üstünde yer yok
      } else {
        const f = z.y - d.y;
        if (Math.abs(f) > 0.06) d.gozSapma = Math.max(-0.5, Math.min(0.5, d.gozSapma - f)); // gerçek basamak: göz yumuşar
        d.y = z.y; d.vy = 0; d.zemin = z.parca.m || 'tas';
      }
    } else { d.yerde = false; d.vy = 0; d.tepeY = d.tabanUst = d.y; }
  } else {
    d.vy = Math.max(-H.azamiDusme, d.vy - cekimi(d) * dt);
    let y = d.y + (d.vy + cekimi(d) * dt * 0.5) * dt;
    if (d.vy > 0) {
      const t = dunya.tavan(d.x, d.z, H.yaricap * 0.92, d.y + boy(d));
      if (y + boy(d) > t) { y = Math.max(d.y, t - boy(d)); d.vy = 0; }
    }
    if (d.vy > 0) { // yükselirken rampaya giriş: yüzeyin altında kalan, sonraki adımda yana (duvarın içine) itiliyordu
      const e = dunya.zemin(d.x, d.z, H.yaricap * 0.92, d.y + 0.001);
      if (e && e.y > y) y = e.y;
    }
    d.tepeY = Math.max(d.tepeY, y - d.kalk);
    const z = d.vy <= 0 && dunya.zemin(d.x, d.z, H.yaricap * 0.92, d.y + basamak);
    if (z && y <= z.y + 1e-4) {
      const dusme = d.tepeY - z.y, f = z.y - y;
      if (f > 0.06) d.gozSapma -= Math.min(0.3, f);
      d.y = z.y; d.yerde = true; d.kalk = 0; d.inisT = H.inisCezaSn; d.zemin = z.parca.m || 'tas';
      d.vx *= H.inisHizCarpan; d.vz *= H.inisHizCarpan;
      olaylar.push({ tip: 'inis', hiz: -d.vy, dusme, hasar: dusmeHasari(dusme * (d.cekim ?? 1)) });
      d.vy = 0; d.tepeY = d.y;
    } else d.y = y;
  }
  d.gozSapma *= Math.exp(-dt * 16);
  if (d.yerde && d.inisT > 0) d.inisT = Math.max(0, d.inisT - dt);

  // --- ayak sesi: yalnız koşuda
  const v = Math.hypot(d.x - eskiX, d.z - eskiZ) / dt;
  if (d.yerde && v > silahHiz * H.sesEsigi && !yuru && d.comel < 0.5) {
    d.yol += v * dt;
    if (d.yol >= H.adimBoyu) { d.yol -= H.adimBoyu; olaylar.push({ tip: 'adim', zemin: d.zemin }); }
  } else if (v < 0.5) d.yol = H.adimBoyu * 0.6;
  return olaylar;
}
