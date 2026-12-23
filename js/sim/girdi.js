// Girdi biçimi: ağdan da aynen gidecek küçük nesne {seq, d (düğme bitleri), yaw, pitch}
export const DUGME = {
  ileri: 1, geri: 2, sol: 4, sag: 8, zipla: 16, yuru: 32, comel: 64, ates: 128, nisan: 256,
  doldur: 512, silah1: 1024, silah2: 2048, silah3: 4096, silah4: 8192, kullan: 16384, incele: 32768,
};
export const girdi = (seq = 0, d = 0, yaw = 0, pitch = 0) => ({ seq, d, yaw, pitch });

// yaw 0 = -z yönü; pozitif yaw sola döner. pitch pozitif = yukarı.
export const yon = (yaw, pitch) => {
  const c = Math.cos(pitch);
  return [-Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c];
};
