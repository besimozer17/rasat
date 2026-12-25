import { merdiven } from './yapi.js';
﻿import * as V from '../sim/harita-ham.js';
import { KATMAN as K } from './dokular.js';
import { renk } from './orgu.js';
import { serit, cember } from './susleme.js';

export const TABELA={A:'#fc8525',B:'#0486aa',C:'#9457d8',yazi:'#ffffff',levha:'#14243b',kenar:'#69deff',font:'Arial,sans-serif',isik:['#bfefff',.5]};
const mal=(k,c)=>({k,r:renk(c)}), isik=r=>({k:K.duz,r,ao:1});
const koyu=mal(K.metal,'#3c4964'),govde=mal(K.panel,'#92a5c1'),beyaz=mal(K.metal,'#d2e3ee');
const buz=isik([.22,1.5,2.4]),turuncu=isik([2.6,.53,.04]),mor=isik([1.34,.44,2.6]);
const hat=x=>x<-10?turuncu:x>10?mor:buz;

export function yorungeOr(o,r,t,dunya,olc){
  const isiklar=[];
  const kutu=(a,b,y,h,c,d,m,p=0)=>o.kutu(a,b,y,h,c,d,m,p);
  olc('zemin',()=>{
    kutu(-40,40,-2,0,-37.5,37.5,mal(K.panel,'#8393a9'));
    for(let i=-39;i<=39;i+=3) kutu(i,i+.035,0,.003,-37.5,37.5,koyu);
    for(let i=-36;i<=36;i+=3) kutu(-40,40,0,.004,i,i+.035,koyu);
    for (const m of V.MERDIVENLER) merdiven(o,m,K.metal,{ust:govde.r,tas:beyaz.r,task:koyu.r,yan:K.panel});
    for (const [a,b,c,d,h] of V.ZEMINLER) if(h>0){
      kutu(a,b,0,h,c,d,govde,.035);
      serit(o,a,b,c,d,.09,h+.01,hat(a));
    }
    // Kapının süpürdüğü şerit, iki yakadan da okunur.
    for(const z of [-8.02,-6.98]){
      kutu(-4,4,.005,.012,z-.22,z+.22,koyu);
      for(let i=-4;i<3.9;i+=.5)
        o.dortgen([i,.018,z-.2],[i+.24,.018,z-.2],[i+.47,.018,z+.2],[i+.23,.018,z+.2],[0,1,0],turuncu);
    }
    for(const [id,q] of Object.entries(V.BOLGELER)){
      const [a,b,c,d]=q.kurma,x=(a+b)/2,m=hat(x);
      serit(o,a,b,c,d,.17,.022,m);
      for(let j=0;j<12;j++) cember(o,x,15,.018,3.1,.1,m,j/12,(j+.82)/12,6);
      const u=id==='B'?-4.4:Math.sign(x)*35;
      t.ekle(id,[u-1.35,2,20.88],[u+1.35,2,20.88],2.7,[0,0,-1]);
    }
    for(const x of [-32,0,32])for(const z of [-30,30]) {
      cember(o,x,z,.012,3.6,.2,hat(x));
      cember(o,x,z,.012,3.1,.06,beyaz);
    }
  });
  olc('modul',()=>{
    for(const {x0:a,x1:b,z0:c,z1:d,y} of V.YAPILAR){
      const m=hat((a+b)/2);
      kutu(a,b,-.1,y,c,d,govde,.07);
      for(const [h,w,p,s] of [[0,.35,.045,koyu],[.4,.045,.05,m],[3,.45,.055,koyu],[3.15,.09,.06,m],[y-.4,.5,.085,beyaz]])
        kutu(a-p,b+p,h,h+w,c-p,d+p,s);
      // Dikey kaburgalar ve üst aydınlatma
      for(let x=a+1.6;x<b-.5;x+=3.2) for(const z of [c,d]){
        kutu(x-.09,x+.09,.4,y-.4,z-.075,z+.075,koyu);
        kutu(x-.06,x+.06,3.65,y-.65,z-.08,z+.08,m);
      }
      for(let z=c+1.6;z<d-.5;z+=3.2) for(const x of [a,b])
        kutu(x-.075,x+.075,.4,y-.4,z-.085,z+.085,koyu);
    }
    for(const {x0:a,x1:b,z0:c,z1:d,y,ust} of V.ORTULER){
      kutu(a,b,y,ust,c,d,koyu);
      for(let z=c+1;z<d;z+=3){
        kutu(a,b,y-.09,y,z,z+.28,beyaz);
        kutu(a+1,b-1,y-.12,y-.09,z+.05,z+.23,buz);
      }
    }
    for(const {x0:a,x1:b,z0:c,z1:d,h} of V.SIPERLER){
      kutu(a,b,0,h,c,d,koyu,.08);
      for(const x of [a+.16,b-.16]) kutu(x-.09,x+.09,.05,h+.01,c-.02,d+.02,beyaz,.02);
      kutu(a-.015,b+.015,h-.31,h-.21,c-.025,d+.025,hat(a));
    }
  });
  olc('istasyon',()=>istasyon(o,t));
  for(const p of V.KAPILAR[0].paneller){
    const z=p.z0<-8?p.z0:p.z1,yon=z<-8?-1:1;
    kutu(p.x0,p.x1,p.y0,p.y1,p.z0,p.z1,koyu);

    const x=(p.x0+p.x1)/2;
    t.ekle('VUR • KİLİTLE',[x-1.5,2.25,z],[x+1.5,2.25,z],.75,[0,0,yon]);
  }
  for(const s of [-1,1]) {
    const z=22.5+1.64*s;
    kutu(-1.5,1.5,3.12,4.24,z-.04,z+.04,koyu);
    const yuz=z+s*.06;
    t.ekle('KIRILABİLİR',[-1.5,3.38,yuz],[1.5,3.38,yuz],.75,[0,0,s]);
  }
  // İstasyonun çevresindeki haberleşme direkleri ve yörünge halkaları
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9,x=62*Math.cos(a),z=62*Math.sin(a),h=9+r()*18;
    kutu(x-1,x+1,-10,h,z-1,z+1,koyu);
    kutu(x-.16,x+.16,h,h+4,z-.16,z+.16,beyaz);
    kutu(x-.24,x+.24,h+4,h+4.5,z-.24,z+.24,turuncu);
  }
  for(const R of [64,65.5]) for(let i=0;i<96;i++){
    const p=j=>[R*Math.cos(j*Math.PI/48),20+12*Math.sin(j*Math.PI/48),R*Math.sin(j*Math.PI/48)];
    o.cubuk(p(i),p(i+1),R===64?.46:.1,R===64?koyu:buz,6);
  }
  return {isiklar};
}

// Büyük siluetler görüş hatlarının dışında, bölge duvarlarının üzerinde durur.
function istasyon(o,t){
  function halka(p,r,m,kal=.08,n=32){
    for(let i=0;i<n;i++) o.cubuk(p(i*2*Math.PI/n,r),p((i+1)*2*Math.PI/n,r),kal,m,5);
  }
  function silindir(x,z,y,h,r,m){
    o.donel(x,z,[[.001,y],[r*.9,y],[r,y+.06],[r,y+h-.06],[r*.9,y+h],[.001,y+h]],24,m);
  }
  for(const z of [-24.12,5.88]){
    for(const [id,x] of [['A>',-4.6],['C<',z<0?4.6:8]]){
      t.ekle(id,[x-.9,1.15,z],[x+.9,1.15,z],1.8,[0,0,-1]);
    }
  }
  // Reflektörün odağına bağlanan üç taşıyıcı.
  silindir(-35,22.5,7,2,1,koyu);
  const dish=(a,r)=>[-35+r*Math.cos(a),9+.65*r*Math.sin(a)+.085*r*r,22.5+.76*r*Math.sin(a)-.073*r*r];
  for(let j=0;j<32;j++){
    const a=j*Math.PI/16,b=a+Math.PI/16;
    for(let k=0;k<5;k++){
      const r=.02+k*.7;
      const v=[dish(a,r),dish(b,r),dish(b,r+.7),dish(a,r+.7)];
      o.dortgen(...v,[0,.76,-.65],j%4?beyaz:govde);
      o.dortgen(...v.slice().reverse(),[0,-.76,.65],koyu);
    }
  }
  halka(dish,3.52,turuncu);
  for(let j=0;j<3;j++) o.cubuk(dish(j*Math.PI*2/3,3.5),[-35,12.4,19.6],.07,koyu);
  silindir(-35,19.6,12.15,.5,.24,turuncu);

  // Reaktörün aydınlık çekirdeği ve eğik koruma çemberleri.
  silindir(-4,22.5,7,7,1.18,koyu);
  for(let i=0;i<10;i++) silindir(-4,22.5,7.6+i*.57,.33,1.23,buz);
  for(const s of [-1,1]){
    const p=(a,r)=>[-4+r*Math.cos(a),10.5+s*r*.69*Math.sin(a),22.5+r*.72*Math.sin(a)];
    halka(p,3.1,beyaz,.18);
    halka(p,2.84,buz,.055);
  }
  // Kriyo kolektörleri.
  for(const x of [33.6,36,38.4]){
    const h=x===36?6.8:4.8;
    silindir(x,22.5,7,h,1.02,govde);
    for(const y of [7.3,7+h-.6]) silindir(x,22.5,y,.3,1.08,mor);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      const p=y=>[x+1.01*Math.cos(a),y,22.5+1.01*Math.sin(a)];
      o.cubuk(p(7.7),p(7+h-.7),.074,i%2?mor:koyu);
    }
    o.cubuk([x,7+h,22.5],[x,15,22.5],.2,koyu);
  }
  o.cubuk([33.6,15,22.5],[38.4,15,22.5],.22,koyu);
}
