// Baş üstündeki durum simgesinin seçimi (saf; Node testinde de çalışır). ek: 'dokunulmaz' simgesinin kalan süresi
import { gorunmezMi } from '../sim/yetenek/durum-etkisi.js';
export const SIRA = ['dokunulmaz', 'sersem', 'kor', 'askida', 'boyaBagi', 'kirik', 'dolandi', 'dugumlu', 'yavas', 'yakinGorus', 'bugu', 'sagir', 'isaretli'];
export const simgeSec = (o, ek = 0) => { if (!o?.canli || gorunmezMi(o)) return null; if (ek > 0) return 'dokunulmaz'; return SIRA.find((t) => o.etkiler.some((e) => e.tur === t)) || null; };
