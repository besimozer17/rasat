// Üç boyutlu vitrinli karakter seçimi: tek kişilik ekran ve ağ lobisi aynı yolu kullanır.
//   const s = vitrinliSecim(() => vitrin)   vitrin(): SecimVitrin ya da onu veren söz (ilk istekte kurulur)
//   s.ac({ kadro, secili, onSec, onVazgec, dolu }) -> Promise<{kapat(), doluYaz()}> · s.portre(kimlik) -> Promise<url | null> · s.kare(dt) açıksa çizer ve true döner
import { karakterSecimAc } from './karakter-secim.js';
export function vitrinliSecim(kur) {
  let v = null, soz = null, etkin = null; const vitrin = () => (soz ||= Promise.resolve().then(kur).then((q) => (v = q))), // tek çizici: aynı anda gelen istekler aynı sözü bekler
    portre = async (k) => { try { return await (await vitrin()).portre(k); } catch { return null; } };
  const dus = (e) => { console.warn('3B karakter vitrini açılamadı, portre gösteriliyor:', e); v?.kapat(); };
  async function ac({ onSec, onVazgec, ...o }) {
    let hazir = null; try { hazir = await vitrin(); } catch (e) { dus(e); }
    etkin?.kapat(); let gez = o.secili; const birak = () => { if (etkin === d) { etkin = null; v?.kapat(); } };
    const s = karakterSecimAc({ ...o, portre, onGez: (k) => { gez = k; if (v?.acik) try { v.sec(k); } catch (e) { dus(e); } }, onSec: (k) => { birak(); onSec?.(k); }, onVazgec: onVazgec && (() => { birak(); onVazgec(); }) });
    const d = etkin = { kapat() { s.kapat(); birak(); }, doluYaz: s.doluYaz }; if (hazir) try { hazir.ac(s.modelYuvasi, gez); } catch (e) { dus(e); } return d;
  }
  return { ac, portre, kapat: () => etkin?.kapat(), kare(dt) { if (!v?.acik) return false; try { v.kare(dt); } catch (e) { dus(e); } return true; } };
}
