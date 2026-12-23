// Bütün silahlar tek sayfada. ?skin=kubbe&silah=zenit,rasit&aci=60&egim=10&siluet=1
import * as THREE from 'three';
import { SILAHLAR } from './sim/silah-veri.js';
import { SKINLER } from './veri/skinler.js';
import { silahModeli } from './cizim/silah-model.js';
import { siluetKur, siluet } from './cizim/siluet.js';
import { gokyuzu } from './cizim/gokyuzu.js';
import { zamanU } from './cizim/skin-desen.js';
const P = new URLSearchParams(location.search), r = new THREE.WebGLRenderer({ canvas: document.querySelector('canvas'), antialias: true }); r.setPixelRatio(Math.min(2, devicePixelRatio)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.setClearColor('#16262e');
const ortam = gokyuzu(r).ortam, adlar = P.get('silah') ? P.get('silah').split(',') : Object.keys(SILAHLAR); let skin = P.get('skin') || 'nobetci', aci = +(P.get('aci') ?? 90), don = P.has('don');
const n = adlar.length, sut = n > 12 ? 5 : n > 6 ? 4 : n > 4 ? 3 : n > 1 ? 2 : 1, sat = Math.ceil(n / sut), k = document.querySelector('#k'); k.style.gridTemplate = 'repeat(' + sat + ',1fr) / repeat(' + sut + ',1fr)'; siluetKur(r);
k.innerHTML = adlar.map((a) => '<div>' + SILAHLAR[a].ad + '<small>' + SILAHLAR[a].fiyat + '</small>' + (P.has('siluet') ? '<br><img style="width:80%;margin-top:6%" src="' + siluet(a).url + '">' : '') + '</div>').join('');
const sahneler = adlar.map((a) => { const s = new THREE.Scene(); s.environment = ortam; const i = new THREE.DirectionalLight('#ffe6c4', 3), j = new THREE.DirectionalLight('#7fc8ff', 1.4); i.position.set(1.4, 2, 2); j.position.set(-2, 0.5, -1.5); s.add(i, j); const g = new THREE.Group(); s.add(g); return { a, s, g }; });
function kur() { for (const q of sahneler) { q.g.clear(); const m = silahModeli(q.a, skin); q.m = m; m.kok.position.set(0, 0, 0); q.g.rotation.set(0, 0, 0); q.g.add(m.kok); q.g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(q.g), c = b.getCenter(new THREE.Vector3()); m.kok.position.sub(c); q.u = Math.max(b.max.z - b.min.z, (b.max.y - b.min.y) * 1.9); let t = 0; m.kok.traverse((o) => { if (o.isMesh) t += o.geometry.attributes.position.count / 3; }); q.t = t; } window.__ucgen = Object.fromEntries(sahneler.map((q) => [q.a, q.t])); }
document.querySelector('nav').innerHTML = SKINLER.map((s) => '<button data-s="' + s.id + '">' + s.ad + '</button>').join('') + '<button data-d="1">Döndür</button>'; document.querySelector('nav').addEventListener('click', (e) => { if (e.target.dataset.s) { skin = e.target.dataset.s; kur(); } if (e.target.dataset.d) don = !don; }); kur();
const kam = new THREE.PerspectiveCamera(24, 1, 0.01, 20); let son = 0;
function ciz(t) { requestAnimationFrame(ciz); const dt = (t - son) / 1000; son = t; zamanU.value += dt; if (don) aci += dt * 30; const W = innerWidth, H = innerHeight; r.setSize(W, H, false); r.domElement.style.width = W + 'px'; r.domElement.style.height = H + 'px'; r.setScissorTest(true); const w = W / sut, h = H / sat;
  if (!P.has('siluet')) sahneler.forEach((q, i) => { const x = (i % sut) * w, y = H - (Math.floor(i / sut) + 1) * h; r.setViewport(x, y, w, h); r.setScissor(x, y, w, h); kam.aspect = w / h; kam.position.set(0, 0, q.u * 1.42 * Math.max(1, 1.9 / kam.aspect)); kam.position.y = Math.sin(+(P.get('egim') ?? 8) * Math.PI / 180) * kam.position.z; kam.lookAt(0, -0.02 * q.u, 0); kam.updateProjectionMatrix(); q.g.rotation.y = aci * Math.PI / 180 + Math.PI; r.render(q.s, kam); }); }
requestAnimationFrame(ciz);
