// Haritaların görünüş teması: gök, güneş, sis, ortam ışığı, hava, tabela renkleri, menü arka planı turu. Harita kimliğiyle seçilir.
// Geometri: harita-gorsel.js (İskele) ve kirikay-gorsel.js (Kırıkay). Tema eklemek için buraya bir satır yeter.
export const TEMA = {
  iskele: {
    gok: 'firtina', gunes: [-0.66, 0.6, 0.5], sis: '#93a1aa', sisAra: [12, 150], isik: ['#f3e6d2', 3.7], yari: ['#a3bbdc', '#7f7976', 2.05], onIsik: ['#f0e8dc', 2.3], onYari: ['#b9cdec', '#7d7772', 1.0], deniz: true, hava: 'yagmur', ses: 'yagmur',
    tur: [[20, 3.65, -8, -100, 0], [2, 3.65, 5, 35, 4], [-36, 5.2, -4, -90, -6], [-6, 1.65, 36, -15, 2], [37, 5.3, -14, 120, -8], [-30.5, 3.65, 19, 0, 1], [-2.5, 1.65, 30, 185, 3], [-19, 3.65, -14, 55, 2], [-2.5, 2.7, 14, 0, 2], [26, 1.65, 28, 8, 3]],
  },
  kirikay: {
    gok: 'kirikay', gunes: [0.52, 0.66, 0.54], sis: '#9a86b4', sisAra: [26, 240], isik: ['#ffd9c2', 3.3], yari: ['#b9b4f2', '#9a80a0', 2.5], onIsik: ['#ffe2d0', 2.2], onYari: ['#bdb6f0', '#8a7488', 1.05], deniz: false, hava: 'toz', ses: 'bosluk',
    tur: [[25, 3.65, -5, 90, 3], [-8.5, 5.4, -20, 215, 2], [12, 1.65, 6.5, 62, 6], [-10, 3.65, 6, -75, 0], [36, 4.65, -30, 200, 1], [-14, 3.2, 35.5, -40, 3], [33, 1.65, 19, 60, 3], [-24, 3.65, 0, -90, 5], [26, 4.65, -31, 90, 4], [6, 1.65, 34, 25, 6]],
  },
};
export const tema = (kimlik) => TEMA[kimlik] || TEMA.iskele;
