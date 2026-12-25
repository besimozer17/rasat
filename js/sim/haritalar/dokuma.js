export const KIMLIK = 'dokuma', AD = 'Dokuma', TANITIM = 'Üç avlulu ipek çarşısı. A üzerinde Heaven, batıda tünel ve iki düğmeli kepenk geçidi.';
export const KEMERLER = [], KORKULUKLAR = [];
const blok = [
  [-43,-40,-41,41],[40,43,-41,41],[-40,40,-41,-38],[-40,40,38,41],
  [-34,-8,-29,-22],[8,34,-29,-22],[-3,3,-31,-25],
  [-40,-30,-17,-8],[30,40,-17,-8],[-24,-19,-18,-1],[19,24,-18,-1],
  [-19,-8,-16,-9],[8,19,-16,-9],[-13,-8,-9,-1],[8,13,-9,-1],
  [-3,3,-12,-6],[-18,-10,4,21],[10,18,4,21],
  [-40,-35,11,29],[-35,-22,17,29],[22,40,17,29],
  [-16,-4,26,32],[4,16,26,32],[-5,5,16,21],
];
export const YAPILAR = blok.map(([x0,x1,z0,z1],i)=>({x0,x1,z0,z1,y:7+i%5,ton:i%3,cati:'siper'}));
export const MERDIVENLER = [[-25,-19,11,17,'x',3,0]];
// Zemin parçaları hem radarı hem yürünebilir alanı belirler.
let taban = [[-40,40,-38,38]];
for (const [a,b,c,d] of [...blok,[-35,-19,11,17]]) {
  taban = taban.flatMap(([l,r,u,v])=>{
    if (a>=r || b<=l || c>=v || d<=u) return [[l,r,u,v]];
    const x=Math.max(a,l), y=Math.min(b,r);
    return [[l,x,u,v],[y,r,u,v],[x,y,u,c],[x,y,d,v]].filter(([i,j,k,m])=>i<j && k<m);
  });
}
export const ZEMINLER = [...taban.map(q=>[...q,0,'tas']),[-35,-25,11,17,3,'tas']];
export const ORTULER = [{x0:-30,x1:-24,z0:-17,z1:-8,y:3.6,ust:4.2},{x0:13,x1:19,z0:-9,z1:-1,y:4,ust:4.6}];
export const KAPILAR = [[-30,-24,-10,true],[13,19,-5,false]].map(([x0,x1,z,acik],i)=>({
  no:i+1,x0,x1,z0:z-.15,z1:z+.15,y:0,h:3,acik,can:400,
  dugmeler:[-1,1].map(s=>({x:x0,y:1.25,z:z+s,yaw:-Math.PI/2}))
}));
export const SIPERLER = [
  [-32,3,3,2.5],[-26,7,2,1.2],[-22,1,2,2.4],[-34,12,2,1,3],
  [-6,5,3,2.5],[1,9,3,2.4],[4,3,2,1.1],
  [25,6,3,2.8],[28,7,2,1.3],[34,1,3,2.3],[21,11,2,1.2],
  [-37,-23,2,2],[34,-27,2,2],[-14,-21,2,1.2],[10,-20,2,2.4],
  [-7,-7,2,1.2],[5,-16,2,2],[-24,32,3,2.5],[26,31,3,2.5],[-2,26,2,1.2]
].map(([x0,z0,w,h,y=0])=>({tur:'kasa',x0,x1:x0+w,z0,z1:z0+2,y,h}));
export const BOLGELER = {
  A:{ad:'Boya Avlusu',alan:[-40,-19,-1,11],kurma:[-33,-25,1,9],renk:'#ff9349'},
  B:{ad:'Tezgâh',alan:[-10,10,0,16],kurma:[-4,4,4,12],renk:'#31d5bd'},
  C:{ad:'İpek Pazarı',alan:[19,40,-1,17],kurma:[25,34,2,11],renk:'#ba91ff'}
};
export const YERLER = [['A Heaven',-35,-25,11,17],['A Merdiven',-25,-19,11,17],['A Tünel',-30,-24,-17,-8],['C Kepenk',13,19,-9,-1],
  ...Object.values(BOLGELER).map(q=>[q.ad,...q.alan]),['A Uzun',-40,-19,-30,0],['C Uzun',19,40,-30,0],['Orta',-19,19,-29,0],['Saldıran',-40,40,-38,-29],['Savunan',-40,40,21,38],['Batı',-40,0,0,21],['Doğu',0,40,0,21]];
const dogma=(z,yaw)=>[-5,-2.5,0,2.5,5].map(x=>({x,y:0,z,yaw}));
export const DOGMA={saldiran:dogma(-35,Math.PI),savunan:dogma(35,0)};
export const BARIYERLER=[[-40,-34,-26],[-8,-3,-26],[3,8,-26],[34,40,-26],[-30,-24,-9],[-19,-13,-2],[-8,8,-4],[13,19,-2],[24,30,-9]].map(([x0,x1,z0],i)=>({x0,x1,z0,z1:z0+.3,y:0,ad:'Geçit '+(i+1),taraf:i<4?'saldiran':'savunan'}));
export const KURELER=[{id:'A',x:-27,z:-19,y:0},{id:'C',x:27,z:-19,y:0}];
export const YAZI2D={kisa:{'Boya Avlusu':'','Tezgâh':'','İpek Pazarı':'','Batı':'','Doğu':''},kay:{},bolge:{A:[-36,12],B:[0,17],C:[37,17]}};
export const OLCUM={gecitA:[-27,-8],gecitB:[5,-5],ortaMeydan:[0,0],tutusA:[-30,14],tutusB:[6,13],kurmaA:[-27,4],kurmaB:[0,6],kurmaC:[31,5],saldiran:[0,-35],savunan:[0,35]};
export const KUKLALAR=[[-29,14],[-36,5],[-27,3],[-27,-13],[-16,-4],[-5,-13],[5,-10],[0,1],[6,9],[-2,12],[16,-3],[23,3],[32,9],[27,-13],[28,-20],[-10,-19]].map(([x,z])=>({x,z}));
