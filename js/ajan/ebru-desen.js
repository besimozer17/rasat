// Gerçek ebru deseni (doku katı): önce battal (öd ile açılan damlalar, aralarında damar), sonra gelgit ve ince tarak, en son bizle çekilmiş hatip motifleri.
// Karo her yönde dikişsizdir. RGB boya, A kumaş dokuması. veri: doku dizisinin baytları, bas: katın başı, B: kenar (piksel)
const RENK = [[27, 40, 84], [203, 138, 40], [219, 207, 174], [84, 114, 162], [20, 26, 52], [226, 174, 92]].map((c) => c); // çivit, safran, fildişi, açık çivit, koyu damar, açık safran
const hs = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const P2 = Math.PI * 2, kesir = (x) => x - Math.floor(x);
export function ebruDeseni(veri, bas, B) {
  // battal: kaymış hücreler; hücre rengi, ortasında ikinci damla, sınırda damar; üstüne serpilen küçük damlalar
  const N = 9, T = new Uint8Array(B * B), C = [], K = 34, S = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = hs(i, j, 7); C.push([i + 0.1 + 0.8 * hs(i, j, 1), j + 0.1 + 0.8 * hs(i, j, 2), 0.75 + 0.5 * hs(i, j, 3), q < 0.26 ? 1 : q < 0.64 ? 0 : q < 0.84 ? 3 : 2, [2, 3, 5, 1][(hs(i, j, 8) * 4) | 0], 0.2 + 0.26 * hs(i, j, 9)]); }
  for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) S.push([0.2 + 0.6 * hs(i, j, 11), 0.2 + 0.6 * hs(i, j, 12), hs(i, j, 13) < 0.2 ? 0.1 + 0.22 * hs(i, j, 14) : 0, [2, 5, 2, 0][(hs(i, j, 15) * 4) | 0]]);
  for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
    let X = x / B, Y = y / B; const w = 0.016 * Math.sin(P2 * (3 * Y + X)) + 0.010 * Math.sin(P2 * (5 * X - 2 * Y)), v = 0.016 * Math.sin(P2 * (3 * X - Y) + 1) + 0.010 * Math.sin(P2 * (4 * Y + 3 * X)); X = kesir(X + w) * N; Y = kesir(Y + v) * N; const I = X | 0, J_ = Y | 0; let a = 9, b = 9, c = null;
    for (let l = -1; l < 2; l++) for (let k = -1; k < 2; k++) { const i = (I + k + N) % N, j = (J_ + l + N) % N, q = C[j * N + i], d = Math.hypot(q[0] - i + I + k - X, q[1] - j + J_ + l - Y) / q[2]; if (d < a) { b = a; a = d; c = q; } else if (d < b) b = d; }
    let r = b - a < 0.075 ? 4 : a < c[5] * 0.45 ? c[3] : a < c[5] ? c[4] : c[3]; const sx = X / N * K, sy = Y / N * K, s = S[((sy | 0) % K) * K + ((sx | 0) % K)]; if (s[2] && Math.hypot(kesir(sx) - s[0], kesir(sy) - s[1]) < s[2]) r = s[3]; T[y * B + x] = r;
  }
  // hatip motifleri: iç içe damlalar, bizle yaprak yaprak çekilmiş
  const M = [[0.25, 0.27, 0.088, 5, 0.3], [0.76, 0.74, 0.078, 6, 1.1]], HR = [[0.2, 1], [0.36, 2], [0.56, 0], [0.74, 3], [0.88, 2], [1, 4]];
  const tarak = (t) => { const d = Math.abs(kesir(t) - 0.5) * 2; return 1 / (1 + 5 * (1 - d)); }, SS = [[0.25, 0.25], [0.75, 0.75]];
  for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
    let R = 0, G = 0, L = 0; for (const [ox, oy] of SS) {
      let X = (x + ox) / B, Y = (y + oy) / B, r = -1; for (const [cx, cy, R0, n, f] of M) { const dx = X - cx, dy = Y - cy, d = Math.hypot(dx, dy); if (d > 0.24) continue; const an = Math.atan2(dy, dx) + f, k = R0 * (0.76 + 0.24 * Math.abs(Math.cos(an * n / 2)) ** 0.6), q = d / k; if (q < 1) { const e = q * (0.9 + 0.1 * Math.cos(an * n)); r = HR.find((h) => e <= h[0])?.[1] ?? 4; break; } const it = Math.sqrt(Math.max(0, 1 - (k / d) ** 2)), g = 1 - Math.max(0, Math.min(1, (d - 0.14) / 0.1)), m = 1 + (it - 1) * g; X = cx + dx * m; Y = cy + dy * m; }
      if (r < 0) { // taraklı kuşaklar ile taraksız battal alanlar yan yana
        const z = 0.5 + 0.5 * Math.sin(P2 * (X + 0.09 * Math.sin(P2 * Y)) - 0.9), m = z * z * (3 - 2 * z), Y1 = Y + 0.115 * m * tarak(X * 18) + 0.012 * Math.sin(P2 * 3 * X), q = Y1 * 6, X1 = X + 0.13 * m * ((Math.floor(q) & 1) ? 1 : -1) * tarak(q) + 0.022 * Math.sin(P2 * (2 * Y1 + X)); r = T[((kesir(Y1) * B) | 0) * B + ((kesir(X1) * B) | 0)]; }
      R += RENK[r][0]; G += RENK[r][1]; L += RENK[r][2]; }
    const o = bas + (y * B + x) * 4, k = 0.5 * (0.93 + 0.1 * hs(x >> 2, y, 21)); veri[o] = R * k; veri[o + 1] = G * k; veri[o + 2] = L * k; veri[o + 3] = 236 + (((x + y) & 3) < 2 ? 14 : -10);
  }
}
