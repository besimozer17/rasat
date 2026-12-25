import { kutu } from '../carpisma.js';

export const KIMLIK = 'yorunge', AD = 'Yörünge';
export const TANITIM = 'Ay yörüngesinde bir araştırma istasyonu. Orta hangarın turuncu panelini vur, ezici kapıyı kilitle. B arka kapısı kırılabilir.';
export const KEMERLER = [], KORKULUKLAR = [], MERDIVENLER = [
  [-40,-37.5,16,21,'z',2.2,0], [37.5,40,9,14,'z',0,2.2]
];
const seyir = [[-40,-37.5,9,16,2.2,'metal'],[37.5,40,14,21,2.2,'metal']];
export const YAPILAR = [], BARIYERLER = [], ORTULER = [];
const duvar = (x0,x1,z0,z1,y=6) => YAPILAR.push({x0,x1,z0,z1,y});
duvar(-42,-40,-39,39,8);
duvar(40,42,-39,39,8);
duvar(-40,40,-39,-37.5,8);
duvar(-40,40,37.5,39,8);

// Beş güverte sırası. Kaydırılmış kapı ağızları düz görüşü keser.
// Hücreler arasındaki yatay geçitlerin x merkezleri.
const aciklik = [
  [-35,-13,0,13,35],
  [-29,-19,0,19,29],
  [-35,-13,3,13,35],
  [-30,-19,0,19,30]
];
for(let i=0;i<4;i++){
  const z=-22.5+i*15;
  let bas=-40;
  for(const x of aciklik[i]){
    const pay=i===1 && !x ? 4 : i===3 && !x ? 1.5 : 2.25;
    duvar(bas,x-pay,z-1.5,z+1.5,6+i%2);
    bas=x+pay;
    if(i===0 || i===2) BARIYERLER.push({taraf:i?'savunan':'saldiran',x0:x-pay,x1:x+pay,z0:z-.15,z1:z+.15,y:0,ad:'Kilit '+(i*5+aciklik[i].indexOf(x)+1)});
  }
  duvar(bas,40,z-1.5,z+1.5);
}
// Dikey geçitler, araştırma laboratuvarlarının çevresinde dolaşan halkalar oluşturur.
const yanYollar = [[-32,-28,-32,-28],[-12,-18,-12,-18],[3,-3,3,-3],[12,18,12,18],[28,32,28,32]];
for(let i=0;i<5;i++){
  const z=i*15-30;
  for(let j=0;j<4;j++){
    const x=j*16-24, ara=yanYollar[i][j];
    duvar(x-1,x+1,z-(i===0?7.5:6),ara-2,5.5);
    duvar(x-1,x+1,ara+2,z+(i===4?7.5:6),5.5);
  }
}
for(const [x,z,dx,dz] of [
  [-31,-15,2,3],[31,-15,2,3],[-16,-13,3,1],[16,-17,3,1],
  [-34,0,1,4],[-15,1,1,4],[15,-1,1,4],[34,0,1,4],
  [-4,2,2,1],[4,-2,2,1],[-17,15,1,3],[17,15,1,3],
  [-15,-30,2,1],[15,-30,2,1],[-16,30,2,1],[16,30,2,1]
]) duvar(x-dx,x+dx,z-dz,z+dz,4.8);
for(const [x,z] of [[-16,-15],[16,-15],[-32,0],[32,0],[-16,15],[16,15]]){
  ORTULER.push({x0:x-7,x1:x+7,z0:z-6,z1:z+6,y:4.6,ust:4.8});
}
export const KAPILAR = [
  {no:1,x0:-4,x1:4,z0:-7.7,z1:-7.3,y:0,h:4.5,acik:true,tekYon:true,sure:.85,dugmeler:[],
    paneller:[kutu(-5.6,-4.5,1,2.15,-9.14,-9),kutu(-5.6,-4.5,1,2.15,-6,-5.86)]},
  {no:2,x0:-1.5,x1:1.5,z0:22.3,z1:22.7,y:0,h:2.6,acik:false,kirilir:true,can:240,dugmeler:[]}
];
// Duvarların kapladığı zeminleri çıkar, radar ve gezinme aynı planı kullanır.
let taban=[[-40,40,-37.5,37.5]];
const kesimler=[...YAPILAR,...[...seyir,...MERDIVENLER].map(([x0,x1,z0,z1])=>({x0,x1,z0,z1}))];
for(const {x0:a,x1:b,z0:c,z1:d} of kesimler) {
  taban=taban.flatMap(([l,r,u,v])=>{
    if(a>=r || b<=l || c>=v || d<=u) return [[l,r,u,v]];
    const x=Math.max(a,l), y=Math.min(b,r);
    return [[l,x,u,v],[y,r,u,v],[x,y,u,c],[x,y,d,v]].filter(([i,j,k,m])=>i<j && k<m);
  });
}
export const ZEMINLER=[...taban.map(q=>[...q,0,'metal']),...seyir];
export const SIPERLER=[
  [-37,16,3,2.4],[-30,11,2,1.1],[-4,12,2,2.3],[2,17,3,1.2],
  [28,17,2,2.4],[34,12,3,1.1],[-5,-16,2,2.4],[3,-19,2,1.2],
  [-36,-30,3,2.3],[30,-32,2,2.4],[-33,30,3,1.2],[34,32,2,2.4],
  [-20,4,2,1.2],[18,-6,2,1.2],[-2,26,3,2.5],[-1,-29,3,2.5]
].map(([x0,z0,w,h])=>({tur:'kasa',x0,x1:x0+w,z0,z1:z0+2,h,y:0}));
export const BOLGELER={
  A:{ad:'Gözlemevi',kurma:[-36,-28,11,19],alan:[-40,-25,9,21],renk:'#ffa145'},
  B:{ad:'Reaktör',kurma:[-4,4,11,19],alan:[-7,7,9,21],renk:'#45e6ff'},
  C:{ad:'Kriyo',kurma:[28,36,11,19],alan:[25,40,9,21],renk:'#d795ff'}
};
export const YERLER=[
  ['Ana Kilit',-7,7,-9,-6],['B Arka Kapı',-3,3,21,24],
  ...Object.values(BOLGELER).map(q=>[q.ad,...q.alan]),
  ...['Kargo','Deney','Aktarma','Modül','Komuta'].flatMap((ad,i)=>
    ['Batı','Sol','Orta','Sağ','Doğu'].map((yon,j)=>[ad+' '+yon,j*16-40,j*16-24,i*15-37.5,i*15-22.5]))
];
YERLER.unshift(['A Seyir',-40,-37.5,9,16],['C Seyir',37.5,40,14,21]);
export const YAZI2D={bolge:{A:[-40,25],B:[0,25],C:[40,25]},kay:{},
  kisa:Object.fromEntries(YERLER.map(([ad],i)=>[ad,ad==='Ana Kilit'?'Panel':ad==='B Arka Kapı'?'Kırılabilir':i<7 || [22,24,26].includes(i)?'':ad]))};
const takim=(z,yaw)=>[-5,-2.5,0,2.5,5].map(x=>({x,y:0,z,yaw}));
export const DOGMA={saldiran:takim(-34,Math.PI),savunan:takim(34,0)};
export const KURELER=[{id:'A',x:-29,y:0,z:-11},{id:'C',x:29,y:0,z:-11}];
export const OLCUM={gecitA:[-35,6],gecitB:[3,6],ortaMeydan:[0,0],tutusA:[-32,20],tutusB:[0,20],kurmaA:[-32,15],kurmaB:[0,15],kurmaC:[32,15],saldiran:[0,-34],savunan:[0,34]};
export const KUKLALAR=[[-32,15],[0,16],[32,14],[-28,1],[-37,-4],[28,-3],[37,4],[-12,-2],[12,2],[0,-4],[-3,-12],[19,-12],[-19,-18],[-35,-18],[36,-12],[4,12]].map(([x,z])=>({x,z}));
