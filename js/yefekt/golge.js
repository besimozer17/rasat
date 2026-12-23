// Yetenek efektlerinin GLSL kaynakları. Renkler doğrudan ekran (sRGB) değeri olarak yazılır; karışım ön-çarpımlı alfa.
// Bütün gürültü tek bir 32^3 döşenebilir 3B dokudan okunur: r=yumuşak fbm, g=kabarık hücre, b=ikinci fbm, a=damar (ridge).
export const ORTAK = /* glsl */`
precision highp sampler3D;
uniform sampler3D uG; uniform float uT,uA,uS,uB,uK,uR,uE;
uniform vec3 uC1,uC2,uC3,uTk;
#define PI 3.14159265
vec4 g(vec3 p){return texture(uG,p);}
mat2 dn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
`;
export const CIZGI = 'float cizgi(float x,float e,float k){return 1.-smoothstep(k*.5,k*.5+fwidth(x)*1.2+1e-4,abs(x-e));}\n';
const V_GENEL = /* glsl */`
varying vec3 vP,vW,vN; varying vec2 vU;
`;
export const V_DUZ = V_GENEL + /* glsl */`
void main(){vP=position;vU=uv;
 #ifdef USE_INSTANCING
 mat4 M=modelMatrix*instanceMatrix;
 #else
 mat4 M=modelMatrix;
 #endif
 vN=normalize(mat3(M)*normal);vec4 w=M*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}
`;

// ---------- Hacimli duman / patlama topu: opak, içe doğru kabaran küre ----------
export const V_DUMAN = V_GENEL + /* glsl */`
void main(){vec3 n=normalize(position);vec3 q=n;q.xz=dn(uT*.10+uS)*q.xz;
 float k=g(q*.80+vec3(0.,-uT*.03,uS)).g;float k2=g(q*1.45+vec3(uS,-uT*.05,0.)).g;k=1.-(1.-k)*(1.-k);k2=1.-(1.-k2)*(1.-k2);
 float ic=(1.-k)*.24+(1.-k2)*.075;
 #ifdef PATLAMA
 ic*=1.7;
 #endif
 vP=n;vU=vec2(k,k2);vec4 w=modelMatrix*vec4(n*(1.-ic),1.);vW=w.xyz;vN=n;gl_Position=projectionMatrix*viewMatrix*w;}
`;
export const F_DUMAN = V_GENEL + /* glsl */`
void main(){
 vec3 V=normalize(cameraPosition-vW);vec3 q=normalize(vP);
 q.xz=dn(uT*.10+uS+q.y*.7)*q.xz;
 vec3 w=g(q*.33+vec3(0.,-uT*.03,uS)).rgb-.5;
 vec3 pp=q*vec3(.38,.80,.38)+w*.62;
 vec4 n=g(pp+vec3(0.,-uT*.035,0.));vec4 n2=g(pp*2.3+vec3(uT*.02,0.,uS));
 vec3 N=normalize(normalize(cross(dFdx(vW),dFdy(vW)))*.75+vN*(gl_FrontFacing?1.:-1.)*.8+w*.55);
 float nv=clamp(dot(N,V),0.,1.);
 #ifdef PATLAMA
 float yas=uK;float isi=(n.g*.75+n2.r*.45)*1.25-yas*1.75-.06+.22*nv;
 vec3 c=mix(uC1,uC2,smoothstep(.06,.32,isi));c=mix(c,uC3,smoothstep(.42,.56,isi));c=mix(c,vec3(1.,.98,.86),smoothstep(.74,.9,isi));
 c*=.82+.3*nv;
 if(n.r*.6+n2.g*.5<uB*1.25)discard;
 gl_FragColor=vec4(c,1.);
 #else
 float er=n.r*.65+n2.r*.45; if(er<uB*1.2)discard;
 float isik=dot(N,normalize(vec3(.35,.85,.3)))*.5+.5;
 float derin=g((q-V*.22)*.55+w*.5+.37).g;
 if(gl_FrontFacing){
  float t=isik*.52+(n.r-.5)*.62+(n2.g-.5)*.22+(derin-.5)*.18+(vU.x-.75)*.75+.20;
  vec3 c=mix(uC1,uC2,smoothstep(.22,.40,t)*.75+.25*clamp(t*1.6,0.,1.));
  c=mix(c,uC3,smoothstep(.60,.72,t)*.8);
  c*=(.80+.28*isik)*mix(.50,1.08,smoothstep(.42,.95,vU.x*.8+vU.y*.2));
  float ken=1.-clamp(dot(normalize(vN),V),0.,1.);
  c=mix(c,uC3,smoothstep(.62,.95,ken)*.35);
  c=mix(c,uTk,smoothstep(.945,.99,ken)*.55);
  c=mix(c,uTk,smoothstep(.07,0.,er-uB*1.2)*step(.001,uB));
  gl_FragColor=vec4(c,1.);
 }else{ // iç yüz: düz, sakin, yavaş akan katmanlar
  float t=(n.r-.5)*.9+(derin-.5)*.6+.5;
  vec3 c=mix(uC1*.62,uC1*1.05,smoothstep(.25,.75,t));c=mix(c,uC2*.75,smoothstep(.72,.86,t)*.55);
  gl_FragColor=vec4(c,1.);
 }
 #endif
}
`;
// Dumanın dış tülü: kenarı yumuşatan, çekirdekten bağımsız akan yarı saydam katman (tam yarıçapta).
export const F_TUL = V_GENEL + /* glsl */`
void main(){vec3 V=normalize(cameraPosition-vW);vec3 q=normalize(vP);q.xz=dn(-uT*.16+uS)*q.xz;
 vec3 w=g(q*.4+vec3(uS,-uT*.05,0.)).rgb-.5;float n=g(q*vec3(.8,1.3,.8)+w*.7).r;float h=g(q*1.9+w).g;
 float nv=abs(dot(normalize(vN),V));float ken=smoothstep(0.,.42,nv);
 float a=smoothstep(.46,.74,n*.75+h*.35)*ken*uA*(1.-uB);
 vec3 c=mix(uC2,uC3,smoothstep(.5,.8,n));gl_FragColor=vec4(c*a,a);}
`;

// ---------- Enerji küreleri ----------
export const F_KURE = V_GENEL + /* glsl */`
void main(){vec3 V=normalize(cameraPosition-vW);vec3 N=normalize(vN);float nv=abs(dot(N,V));float f=pow(1.-nv,2.2);vec3 q=normalize(vP);
 #if MOD==0 // enerji: akan damarlar + parlak kenar
 q.xz=dn(uT*.9+q.y*2.4)*q.xz;vec3 w=g(q*.4+vec3(0.,uT*.12,uS)).rgb-.5;
 float d=g(q*.75+w*.5).a;float l=smoothstep(.66,.80,d);float ic=smoothstep(.25,.9,g(q*.5+w-uT*.05).r);
 float a=(f*.85+l*.75+ic*.20)*uA;vec3 c=mix(uC2,uC3,clamp(l+f*.8,0.,1.));c=mix(uC1,c,clamp(ic+f+l,0.,1.));
 a+=smoothstep(.80,.97,1.-nv)*.5*uA;gl_FragColor=vec4(c*a,a*(1.-uE));
 #elif MOD==1 // ince dış çizgi: patlama kabuğu, kopuk kopuk
 float k=g(q*.9+uS).r;float h=smoothstep(.72,.90,1.-nv)*(1.-smoothstep(.975,1.,1.-nv)*.2);
 float a=h*smoothstep(uB*1.15-.08,uB*1.15+.05,k)*uA;gl_FragColor=vec4(mix(uC2,uC3,h)*a,a*(1.-uE));
 #elif MOD==2 // büzülen çekim küresi: içe akan spiral
 float r=1.-nv;float an=atan(q.z,q.x);float s=sin(an*5.+q.y*9.+uT*7.);float s2=g(vec3(an/PI*.5,q.y*.5-uT*.4,uS)).a;
 float l=smoothstep(.55,.95,s)*.55+smoothstep(.62,.8,s2)*.8;float a=(l*(.35+f)+f*.9)*uA;
 gl_FragColor=vec4(mix(uC1,mix(uC2,uC3,l),clamp(f+l,0.,1.))*a,a*(1.-uE));
 #elif MOD==3 // susturma alanı (uR metre): dışarıdan ince sınır, içeriden çok soluk; yere yakın kesik çizgi, yukarı doğru sönen pullar
 float yk=vP.y*uR+.80;float an=atan(q.z,q.x);float n=g(vec3(q.x*.9,q.y*.9-uT*.02,q.z*.9)).a;vec2 pu=vec2(an*36./PI,yk*.75);pu.x+=.5*mod(floor(pu.y),2.);vec2 pf=fract(pu)-.5;float pl=smoothstep(.07,.0,abs(length(vec2(pf.x,pf.y+.35))-.62))*step(-.35,pf.y);
 float bant=exp(-max(yk,0.)*.55)*step(0.,yk);float ci=smoothstep(.09,.03,abs(yk-.12))*step(.22,fract(an*24./PI+uT*.12));float dalga=smoothstep(.9,1.,sin(yk*1.3-uT*2.2+n*2.));
 float kn=smoothstep(.80,.97,1.-nv);float a=(ci*.85+pl*bant*.42+bant*.07+kn*.30*(.5+n*.6)+dalga*.05*exp(-max(yk,0.)*.18))*step(-.4,yk);a*=(gl_FrontFacing?1.:.42)*smoothstep(uB*1.2-.1,uB*1.2+.02,n*.6+.4*(1.-q.y))*uA;
 vec3 c=mix(uC1,uC2,clamp(kn+pl*.5,0.,1.));c=mix(c,uC3,ci*.7);c=mix(c,uTk,ci*.45);gl_FragColor=vec4(c*a,a*(1.-uE));
 #endif
}
`;
// Kırılma: arka planı büken şok küresi / cam siluet
export const F_KIRILMA = V_GENEL + /* glsl */`
uniform sampler2D uArka;uniform vec2 uEk;
void main(){vec2 s=gl_FragCoord.xy/uEk;vec3 V=normalize(cameraPosition-vW);vec3 N=normalize(vN);float nv=abs(dot(N,V));
 vec2 yon=(viewMatrix*vec4(N,0.)).xy;float b=pow(1.-nv,1.6)*smoothstep(0.,.18,nv);
 vec3 c=texture2D(uArka,s-yon*b*.11*uK).rgb;float p=b*uA*.35;c+=uC3*p;
 float a=smoothstep(0.,.10,b)*uA;gl_FragColor=vec4(c*a,a);}
`;

// ---------- Zemin alanları (birim kare, yarıçap uR metre) ----------
export const F_ZEMIN = V_GENEL + /* glsl */`
float k21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
vec2 k22(vec2 p){float n=k21(p);return vec2(n,k21(p+n+7.1));}
vec3 hucre(vec2 x){vec2 n=floor(x),f=fract(x);float md=8.;vec2 mr,mg;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j);vec2 r=o+k22(n+o)*.85-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=o;}}
 float m2=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=mg+vec2(i,j);vec2 r=o+k22(n+o)*.85-f;if(dot(mr-r,mr-r)>1e-5)m2=min(m2,dot(.5*(mr+r),normalize(r-mr)));}
 return vec3(sqrt(md),m2,k21(n+mg));}
void main(){vec2 m=(vU-.5)*2.12*uR;float r=length(m),an=atan(m.y,m.x),rr=r/uR;vec3 c=vec3(0.);float a=0.;float ek=uE;
 if(rr>1.06)discard;
 float ken=cizgi(r,uR-.05,.055);            // oynanış sınırı: tam yarıçapta takım çizgisi
 float kes=1.-smoothstep(uR-.06,uR-.02,r);
 #if MOD==0 // yanan zemin
 vec3 p=vec3(m*.10,uS);vec3 w=g(p+vec3(0.,0.,uT*.05)).rgb-.5;vec4 n=g(vec3(m*.13+w.xy*.35,uT*.07+uS));vec4 n2=g(vec3(m*.31-w.yx*.3,uT*.16));
 float yay=uK*1.25-rr*.9-(n.r-.5)*.5;float aci=smoothstep(0.,.12,yay)*smoothstep(uB*1.3-.1,uB*1.3+.04,n.r*.7+n2.g*.4);
 float dam=smoothstep(.60,.74,n.a)+.7*smoothstep(.66,.8,n2.a);float d=n.r*.7+n2.r*.4;
 dam=smoothstep(.70,.84,n.a)+.6*smoothstep(.76,.88,n2.a);c=mix(uC1*.62,uC2*.92,smoothstep(.40,.80,d));c=mix(c,uC3,clamp(dam,0.,1.)*.85);c=mix(c,uC1*.35,smoothstep(.40,.22,d)*.6);
 float kn=smoothstep(.16,.0,abs(yay-.06));c=mix(c,uC3,kn*.8*(1.-step(1.2,uK)));
 a=aci*kes*(.80+.2*dam);ek=.25;
 #elif MOD==1 // donmuş/yapışkan kristal yüzey
 vec3 w=g(vec3(m*.09,uS)).rgb-.5;vec3 h=hucre(m*1.25+w.xy*1.4);vec3 h2=hucre(m*3.1+w.yx);float dal=uK*1.2-rr-(w.x)*.35;
 float ac=smoothstep(0.,.05,dal)*smoothstep(uB*1.2-.05,uB*1.2+.03,h.z*.7+.3*(1.-rr));
 float dam=smoothstep(.07,.015,h.y);float yz=.35+.65*h.z;float pr=g(vec3(m*.2,uT*.10)).r;
 c=mix(uC1,uC2,yz*.75+.25*pr);c=mix(c,uC3,dam*.85+smoothstep(.035,.0,h2.y)*.28);
 float isl=smoothstep(.9,1.,sin(h.z*40.+uT*1.7+r*.6));c+=uC3*isl*.30;c+=uC3*smoothstep(.10,.0,dal)*.9;
 a=ac*kes*(.78+.2*dam);
 #elif MOD==2 // taktik güçlendirici: devre halkaları + yukarı oklar
 float ac=smoothstep(uK*1.1,uK*1.1-.04,rr);float iz=0.;vec2 q=m*.9;vec2 id=floor(q);vec2 f=fract(q)-.5;float z=k21(id+3.);
 float l=z<.35?abs(f.x):z<.7?abs(f.y):min(max(abs(f.x),-f.y),max(abs(f.y),-f.x));iz=smoothstep(.055,.025,l)*smoothstep(.25,.8,rr);
 float ak=.35+.65*smoothstep(.75,1.,sin(r*2.4-uT*5.+z*2.));
 float h1=cizgi(r,uR*.36,.05)+cizgi(r,uR*.40,.02);float dis=smoothstep(.93,.935,rr)*kes*step(.35,fract((an+uT*.25)*12./PI));
 float dalga=smoothstep(.10,0.,abs(rr-fract(uT*.45)))*(1.-fract(uT*.45));
 c=mix(uC2,uC3,clamp(h1+dalga+ak*.4,0.,1.));a=ac*(iz*ak*.75+h1+dis*.8+dalga*.35+.10*(1.-rr)+.07)*kes;ek=.45;
 #elif MOD==3 // tehlike çemberi: dönen dişler + dolan daire
 float dol=smoothstep(uK+.01,uK-.01,rr);float pul=.6+.4*sin(uT*(8.+uK*16.));
 float dis=step(.84,rr)*step(rr,.93)*step(.42,fract((an-uT*.5)*10./PI));float ic=cizgi(r,uR*.80,.05)+cizgi(r,uR*uK,.10);
 float tar=smoothstep(.40,.5,abs(fract((m.x+m.y)*.9-uT*.6)-.5))*.30;float art=(step(abs(m.x),.05)+step(abs(m.y),.05))*step(.12,rr)*step(rr,.34);
 c=mix(uC2,uC3,clamp(ic+art,0.,1.));a=kes*(dis*pul+ic+dol*(.16+tar)+art+smoothstep(.80,1.,rr)*.18*pul);ek=.35;
 #elif MOD==4 // boya/kurum lekesi: dikenli sıçrama izi
 float s=g(vec3(cos(an)*.62,sin(an)*.62,uS)).r*.6+g(vec3(cos(an)*1.9,sin(an)*1.9,uS+.4)).a*.55;float sinir=.24+s*.72;
 float ic=smoothstep(sinir,sinir-.05,rr/max(uK,.01));float n=g(vec3(m*.22,uS)).r;float n2=g(vec3(m*.7,uS)).a;
 float damla=smoothstep(.79,.84,g(vec3(m*.30,uS+.2)).g)*step(rr,.95);ic=max(ic,damla*step(rr,uK));
 ic*=smoothstep(uB*1.2-.06,uB*1.2+.04,n*.6+n2*.5);
 c=mix(uC2,uC1,smoothstep(.42,.12,rr+(n-.5)*.3));c=mix(c,uC3,smoothstep(.60,.75,n2)*(1.-uK*.2)*uE);a=ic*.92;ek=uE*.4;ken=0.;
 #elif MOD==5 // yayılan basınç halkası
 float e=uK;float d=rr-e;float b=smoothstep(.0,.03,-d)*smoothstep(-.34*(1.-e*.5),0.,d)*step(d,0.)+smoothstep(.02,0.,abs(d));float n=g(vec3(cos(an)*.9,sin(an)*.9,r*.12-uT*.4)).a;
 b*=.35+.9*smoothstep(.4,.75,n);c=mix(uC2,uC3,smoothstep(.05,0.,abs(d)));a=b*(1.-e);ken=0.;
 #elif MOD==6 // yumuşak ışık lekesi
 a=pow(max(0.,1.-rr),2.);c=mix(uC2,uC3,a*a);a*=.9;ek=1.;ken=0.;
 #elif MOD==7 // dönen geçit / dönüş işareti
 float sp=g(vec3(cos(an+rr*3.2-uT*1.6)*.42,sin(an+rr*3.2-uT*1.6)*.42,rr*.5+uT*.10)).a;float kol=smoothstep(.55,.78,sp);
 float cz=cizgi(r,uR*.70,.035)+cizgi(r,uR*.965,.03);float rn=0.;for(int i=0;i<3;i++){float z=mod(an+uT*(.4+float(i)*.35)+float(i)*2.1,2.*PI);rn+=cizgi(r,uR*(.78+.075*float(i)),.05)*step(z,1.3+.5*float(i));}
 c=mix(uC1,uC2,kol);c=mix(c,uC3,clamp(cz+rn,0.,1.));float ac=smoothstep(uK,uK-.06,rr);a=ac*kes*((1.-rr)*.55+kol*.65*(1.-rr*.6)+cz+rn);ek=.15;
 #elif MOD==8 // perde sınırı: kırık ayna halkası
 float ac=smoothstep(-.02,.02,uK-abs(fract(an/(2.*PI)+.25+uS)-.5)*2.);float f=floor(an*18./PI);float z=k21(vec2(f,3.+floor(uS*9.)));float fk=fract(an*18./PI);
 float kal=.012+.026*z;float kir=step(.10,fk)*smoothstep(kal,kal-.012,abs(rr-.955+(z-.5)*.03+(fk-.5)*(z-.5)*.06));float pr=.35+.65*smoothstep(.6,1.,sin(uT*1.3+z*30.));
 float nn=g(vec3(m*.08,uT*.04)).a;float sis=smoothstep(.60,.80,nn)*.20*smoothstep(.2,1.,rr);
 c=mix(uC2,uC3,kir*pr*.75);a=ac*kes*(kir*(.45+.55*pr)+cizgi(r,uR*.915,.025)*.8+sis+smoothstep(.80,1.,rr)*.13);ek=.4;
 #elif MOD==10 // mezar: çatlaklardan ışık + dönen halka
 vec4 n=g(vec3(m*.17+7.*floor(uS*5.),.31));vec4 n2=g(vec3(m*.36,.62+uS));float ac=smoothstep(0.,.08,uK*1.15-rr);float ct=(smoothstep(.80,.95,n.a)+smoothstep(.84,.96,n2.a)*.6)*smoothstep(1.02,.25,rr);float mk=exp(-rr*rr*14.);
 float hl=cizgi(r,uR*.26,.05)+cizgi(r,uR*.90,.03)*step(.3,fract((an+uT*.35)*14./PI))+cizgi(r,uR*.84,.02);float nf=g(vec3(m*.10,uT*.07)).r;
 c=mix(uC1*.45,uC2,clamp(ct+hl*.8+mk,0.,1.));c=mix(c,uC3,clamp(ct*ct*.7+mk*.8,0.,1.));a=ac*kes*(ct*.9+hl*.85+mk*.8+.20*smoothstep(.35,.7,nf)+smoothstep(.72,1.,rr)*.16);ek=.25;
 #elif MOD==11 // ağıt: titreşen ses halkaları + solgun duman kıvrımları
 float ac=smoothstep(0.,.06,uK*1.15-rr);vec3 w=g(vec3(m*.09,uT*.05+uS)).rgb-.5;float kv=smoothstep(.66,.86,g(vec3(m*.13+w.xy*.9,uT*.04)).a);float tt=sin(an*22.+uT*17.)*.045+sin(an*9.-uT*11.)*.05;
 float fz=fract(r*.62-uT*1.25+tt);float hz=smoothstep(.0,.05,fz)*smoothstep(.20,.07,fz)*(1.-rr*.45);float hz2=smoothstep(.36,.39,fz)*smoothstep(.46,.41,fz)*.45;
 c=mix(uC2,uC3,clamp(hz*1.1+hz2,0.,1.));c=mix(c,uC1,kv*(1.-hz)*.75);a=ac*kes*(hz*.85+hz2*.7+kv*.42+.13+smoothstep(.8,1.,rr)*.14);ek=.25;
 #elif MOD==12 // yerçekimsiz alan: süzülen eş merkezli halkalar + nokta ızgarası
 float ac=smoothstep(0.,.08,uK*1.15-rr);float f12=fract(r*.55-uT*.42);float h12=smoothstep(.0,.04,f12)*smoothstep(.13,.05,f12);float ince12=smoothstep(.50,.52,f12)*smoothstep(.56,.54,f12);vec2 q12=vec2(an*18./PI,r*2.2);float nk=smoothstep(.20,.10,length((fract(q12)-.5)*vec2(r*.17+.1,.45)))*step(.35,k21(floor(q12)));
 float n12=g(vec3(m*.10,uT*.05)).r;c=mix(uC2,uC3,clamp(h12+nk*.8,0.,1.));a=ac*kes*(h12*(.45+.55*smoothstep(.3,.6,n12))+ince12*.4+nk*.35+.13+smoothstep(.75,1.,rr)*.16);ek=.4;
 #elif MOD==13 // gölge bataklığı: ağır, katran gibi dönen yüzey + soluk kırmızı damar + kabarcık
 vec3 w=g(vec3(m*.08,uT*.03+uS)).rgb-.5;vec2 q13=m*.14+w.xy*.9;vec4 n=g(vec3(q13,uT*.05));vec4 n2=g(vec3(m*.33+w.yx*.7,uT*.09));float ac=smoothstep(0.,.07,uK*1.2-rr-w.z*.35)*smoothstep(uB*1.25-.08,uB*1.25+.04,n.r*.6+(1.-rr)*.45);
 float dl=smoothstep(.72,.90,n.a);c=mix(uC1*.45,uC2*.75,smoothstep(.42,.85,n.r));c=mix(c,uC2*1.25,smoothstep(.62,.9,n2.a)*.55);c=mix(c,uC3,dl*.62);vec3 h13=hucre(m*1.7);float yas=fract(uT*.5+h13.z*7.);float kb13=smoothstep(.05,.02,abs(h13.x-.34*yas))*(1.-yas)*step(.55,h13.z);c=mix(c,uC3,kb13*.8);
 a=ac*kes*(.90+.08*dl);ek=.06;
 #elif MOD==14 // elektrik alanı: merkezden kenara atlayan arklar, kenarda çatırdayan halka
 float ark=0.,hl=0.;for(int i=0;i<7;i++){float fi=float(i),z=floor(uT*(7.+fi*.9)+fi*.37),h=k21(vec2(z,fi*3.7+1.));float kay=(g(vec3(r*.30,h*7.,.2)).r-.5)*1.9+(g(vec3(r*1.1,h*5.,.6)).r-.5)*.7;float dd=mod(an-h*2.*PI-kay+PI,2.*PI)-PI;float d=abs(dd)*r;float uz=smoothstep(.55+.45*k21(vec2(h,2.)),.45,rr);float s=1.-fract(uT*(7.+fi*.9)+fi*.37);ark+=smoothstep(.055,.012,d)*uz*s;hl+=exp(-d*9.)*uz*s;}
 float kr=(g(vec3(cos(an)*1.6,sin(an)*1.6,uT*1.7)).a-.5)*.09;float hk=smoothstep(.022,.004,abs(rr-.93-kr))*(.5+.5*step(.4,fract(uT*11.+an*2.)));ark=min(ark,1.);
 c=mix(uC2,uC3,clamp(ark+hk*.7,0.,1.));a=kes*smoothstep(uK*1.1,uK*1.1-.12,rr)*(ark+hl*.35+hk*.7+smoothstep(.55,1.,rr)*.12+.05)*(1.-uB);ek=.55;
 #elif MOD==9 // hedef/konum halesi (küçük)
 float d1=cizgi(r,uR*.9,.05)*step(.3,fract((an+uT*1.2)*3./PI));float d2=cizgi(r,uR*.6,.035);a=d1+d2*.8+(1.-rr)*.35;c=mix(uC2,uC3,d1+d2);ek=.6;ken=0.;
 #endif
 #if MOD==0||MOD==1||MOD==2||MOD==3||MOD==8||MOD>=10
 float gor=smoothstep(.55,1.,uK);a=max(a,ken*gor*(1.-uB)*.95);c=mix(c,uTk,ken*gor);
 #endif
 a*=uA;gl_FragColor=vec4(c*a,a*(1.-ek));}
`;

// ---------- Duvar şeridi: ikinci derece eğri boyunca (uP0,uP1,uP2), yükseklik uR ----------
export const V_DUVAR = V_GENEL + /* glsl */`
#if MOD==1
uniform vec3 uP0,uP1,uP2;
#else
uniform vec3 uYol[16];
#endif
uniform float uL;
void main(){float x=uv.x,y=uv.y;vU=vec2(x*uL,y);
 #if MOD==1
 vec3 p=mix(mix(uP0,uP1,x),mix(uP1,uP2,x),x);vec3 t=normalize(mix(uP1-uP0,uP2-uP1,x)+1e-5);
 #else
 float q=x*15.;int i=int(min(q,14.));vec3 p=mix(uYol[i],uYol[i+1],q-float(i));vec3 t0=uYol[i+1]-uYol[i];vec3 t1=i<14?uYol[i+2]-uYol[i+1]:t0;vec3 tm=i>0?uYol[i]-uYol[i-1]:t0;vec3 t=normalize(mix(tm+t0,t0+t1,q-float(i))+1e-5);
 #endif
 vec3 n=normalize(vec3(-t.z,0.,t.x));
 #if MOD==0
 float s=g(vec3(x*uL*.10,y*.3-uT*.22,uS)).r-.5;p+=n*s*.50*(.25+y);p.y+=y*uR*1.22;
 #elif MOD==2
 p+=n*(g(vec3(x*uL*.10,y*.3-uT*.22,uS)).r-.5)*.5;p.y+=(.10+y*1.30)*uR;
 #elif MOD==3
 p+=n*(y-.5)*2.6;p.y+=.03;
 #else
 float uc=sin(x*PI);float yk=uR*(.70+.30*sqrt(max(uc,0.)));float s=(g(vec3(x*.8,y*.4-uT*.5,uS)).r-.5)*.7;float kv=smoothstep(.45,1.,y);
 p.y+=(y-kv*kv*.22)*yk;p+=n*(kv*kv*.60-.35*sin(y*PI)+s*.5)*uE;
 #endif
 vP=vec3(x,y,uL);vN=n;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
`;
export const F_DUVAR = V_GENEL + /* glsl */`
#if MOD==2
uniform sampler2D uArka;uniform vec2 uEk;
#endif
void main(){float x=vU.x,y=vU.y;
 #if MOD==0 // ateş duvarı
 vec3 w=g(vec3(x*.07,y*.22-uT*.16,uS)).rgb-.5;vec4 n=g(vec3(x*.11+w.x*.35,y*.34-uT*.34+w.y*.3,uS+uT*.03));vec4 n2=g(vec3(x*.27,y*.7-uT*.62,uS+.5));
 float on=smoothstep(0.,.25,uK*vP.z*1.04-x);// en alçak yeri 3,5 m: 1,22*uR yüksekliğin %72'si. Çekirdek OPAK: arkası hiçbir açıdan görünmez.
 vec4 n3=g(vec3(x*.62+w.x*.5,y*.34-uT*1.05,uS+.7));float ust=max(.72,.84+(n.r-.5)*.30+(n2.r-.5)*.24+(n3.r-.5)*.34);ust*=on*(1.-uB*1.15);
 if(y>ust)discard;float uz=(ust-y);
 float kiv=smoothstep(.60,.72,n.a)*(1.-y*.55)+smoothstep(.68,.82,n2.a)*.45;float dip=exp(-y*7.5);
 vec3 c=mix(uC1,uC2,clamp(n.r*.9-y*.35+.10,0.,1.));c=mix(c,uC2*1.12,clamp(kiv,0.,1.)*.8);c=mix(c,uC3,clamp(dip*1.25+smoothstep(.70,.86,n.a)*(1.-y)*.85,0.,1.));
 float ince=smoothstep(.56,.78,n3.a)*(1.-y*.6);c=mix(c,uC2*1.1,ince*.55);c=mix(c,uC3,ince*smoothstep(.45,.0,y)*.6);c*=1.-.30*smoothstep(.55,.30,n3.r)*smoothstep(.12,.5,y);c=mix(c,uC3,smoothstep(.05,.0,uz)*.6);c=mix(c,uTk,smoothstep(.10,.07,y*uR*1.22)*.85);gl_FragColor=vec4(c,1.);
 #elif MOD==2 // alevin üstünde ısı kırılması
 vec2 s=gl_FragCoord.xy/uEk;vec3 w=g(vec3(x*.16,y*.6-uT*.75,uS)).rgb-.5;float a=smoothstep(0.,.2,y)*smoothstep(1.,.62,y)*smoothstep(0.,.06,uK*vP.z*1.04-x)*smoothstep(0.,.5,x)*smoothstep(0.,.5,vP.z-x)*(1.-uB)*uA;vec3 c=texture2D(uArka,s+w.xy*.045*a).rgb+uC2*.07*a;gl_FragColor=vec4(c*a,a);
 #elif MOD==3 // yanık iz + zemine vuran ışık
 float d=abs(y-.5)*2.;vec4 n=g(vec3(x*.17,y*.42,uS));float on=smoothstep(0.,.4,uK*vP.z*1.04-x)*smoothstep(0.,.7,x)*smoothstep(0.,.7,vP.z-x);float iz=smoothstep(.55+(n.r-.5)*.5,.15,d)*on*(1.-smoothstep(.35,1.,uB));float isi=pow(max(0.,1.-d),1.6)*on*uE*(.75+.25*sin(uT*9.+x));
 vec3 c=mix(vec3(.05,.035,.03),uC2,smoothstep(.72,.90,n.a)*uE);float a=iz*.88;gl_FragColor=vec4(c*a+uC2*isi*.75,a);
 #else // karanlık dalga
 vec3 w=g(vec3(x*.10,y*.3+uT*.12,uS)).rgb-.5;vec4 n=g(vec3(x*.13+w.x*.4,y*.45-uT*.55,uS));vec4 n2=g(vec3(x*.33,y*1.0-uT*.9,uS+.3));
 float uc=sin(vP.x*PI);float ust=.80+(n.r-.5)*.30+(n2.r-.5)*.42;float gv=smoothstep(ust,ust-.04,y)*smoothstep(0.,.10,uc-(n2.r-.5)*.22);
 float kir=smoothstep(uB*1.2-.05,uB*1.2+.05,n.r*.6+n2.g*.5);gv*=kir;if(gv<.01)discard;
 float ak=smoothstep(.62,.76,n.a)*.8+smoothstep(.70,.84,n2.a)*.5;float tepe=smoothstep(.16,.0,ust-y);
 vec3 c=mix(uC1*.7,uC1*1.7,n.r);c=mix(c,uC2,ak*ak*.55+smoothstep(.45,.0,y)*.18);float inc=smoothstep(.80,.95,n.a)*smoothstep(.25,.9,y);float tel=smoothstep(.62,.92,g(vec3(x*.75,y*.10-uT*.25,uS+.2)).a)*smoothstep(.0,.8,y);c=mix(c,uC2*1.25,tel*.55);tepe=smoothstep(.085,.0,ust-y);c=mix(c,uC3,clamp(tepe+inc*.6,0.,1.));
 float a=gv*(.93)*uA;gl_FragColor=vec4(c*a,a);
 #endif
}
`;

// ---------- Örnekli alev dilleri ----------
export const V_DIL = /* glsl */`
attribute vec4 a0,a1;varying vec2 vU;varying vec2 vI;
void main(){vec3 p=a0.xyz;float buy=smoothstep(a1.z,a1.z+.18,uK)*(1.-smoothstep(1.-a1.w*.4-.3,1.-a1.w*.4,uB+.0001*a1.w));vec4 w=modelMatrix*vec4(p,1.);
 vec3 sg=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));float nb=.82+.18*sin(uT*7.+a0.w*9.);
 w.xyz+=sg*position.x*a1.x*buy;w.y+=(position.y+.5)*a1.y*buy*nb;vU=uv;vI=a0.ww+vec2(0.,uT);gl_Position=projectionMatrix*viewMatrix*w;}
`;
export const F_DIL = /* glsl */`
varying vec2 vU;varying vec2 vI;
void main(){float x=vU.x*2.-1.,y=vU.y;float s=vI.x;vec4 n=g(vec3(x*.20+s,y*.34-uT*.62,s*3.1));float n2=g(vec3(x*.5+s,y*.8-uT*1.25,s)).r;
 x+=(n.b-.5)*1.3*y+sin(y*4.2-uT*4.6+s*40.)*.26*y;float hw=1.12*pow(1.-y,1.45)*(.62+1.05*sqrt(y));float v=.12+(hw-abs(x))*1.35+(n.r-.5)*.70*(.2+y)+(n2-.5)*1.0*y*(1.-y)-smoothstep(.8,1.,y)*.4;
 float a=smoothstep(.12,.19,v);vec3 c=mix(uC1,uC2,smoothstep(.15,.33,v));c=mix(c,uC3,smoothstep(.50,.72,v)*(1.-y*.7));c=mix(c,vec3(1.,.97,.82)*max(uC3.r,max(uC3.g,uC3.b)),smoothstep(.78,.98,v)*.7*(1.-y));
 a*=uA*mix(.78,1.,smoothstep(.2,.45,v))*smoothstep(0.,.05,y);gl_FragColor=vec4(c*a,a*.78);}
`;

// ---------- Dikey sütunlar (açık silindir; uv.y 0..1) ----------
export const F_SUTUN = V_GENEL + /* glsl */`
void main(){vec3 V=normalize(cameraPosition-vW);float nv=abs(dot(normalize(vN),V));float an=vU.x,y=vU.y;float ek=uE,a=0.;vec3 c=uC2;
 #if MOD==0 // yörüngesel ışın
 float sr=g(vec3(cos(an*2.*PI)*.9,sin(an*2.*PI)*.9,y*.16+uT*1.5)).r;float ic=g(vec3(cos(an*2.*PI)*2.3,sin(an*2.*PI)*2.3,y*.10+uT*2.6)).a;
 float cz=smoothstep(.55,.70,ic);float g0=smoothstep(.15,.9,nv);float dip=exp(-y*16.);
 c=mix(uC1,uC2,smoothstep(.30,.60,sr));c=mix(c,uC3,clamp(cz+g0*g0*.55+dip,0.,1.));c=mix(c,vec3(1.),cz*g0*.55);
 a=(.62+.38*g0)*smoothstep(1.,.7,y)*uA*smoothstep(uB*1.1-.05,uB*1.1+.05,sr);a=max(a,smoothstep(.10,.02,nv)*.85*uA);ek=.18;
 #elif MOD==1 // rüzgâr sarmalı
 float s=fract(an*uR+y*(1.2+uR*.16)-uT*(2.4-uR*.1));float l=smoothstep(.0,.10,s)*smoothstep(uR>4.?.22:.46,.10,s);float n=g(vec3(cos(an*2.*PI)*.6,sin(an*2.*PI)*.6,y*.6-uT*.8)).a;
 l*=smoothstep(.38,.66,n);a=l*smoothstep(0.,.08,y)*smoothstep(1.,.45,y)*uA*(.45+.55*nv);c=mix(uC2,uC3,l*nv);
 #elif MOD==2 // iyileşme/diriltme: yükselen kristal kurdeleler
 float s=fract(an*4.-y*.7-uT*.35);float l=smoothstep(.0,.05,s)*smoothstep(.30,.24,s);float n=g(vec3(an*2.,y*.55-uT*.35,uS)).a;
 float isn=smoothstep(.62,.78,n);a=(l*.30+isn*.42+.05+exp(-y*9.)*.5)*smoothstep(1.,.35,y)*uA;c=mix(uC2,uC3,clamp(isn+exp(-y*7.),0.,1.));
 #elif MOD==3 // perde: zeminden yükselen ince ışık tülü
 float w=g(vec3(cos(an*2.*PI)*1.1,sin(an*2.*PI)*1.1,y*.10-uT*.05)).a;float kv=smoothstep(.42,.75,w);float in1=smoothstep(.93,1.,abs(sin(an*PI*34.+w*3.)));
 float ac=smoothstep(-.02,.02,uK-abs(fract(an+.25+uS)-.5)*2.);float yk=exp(-y*3.4);
 a=ac*(yk*(.16+.42*kv)+in1*yk*.34+exp(-y*42.)*.8)*uA;c=mix(uC2,uC3,clamp(in1*.7+exp(-y*30.),0.,1.));c=mix(c,uTk,exp(-y*60.)*.6);ek=.55;
 #elif MOD==5 // mezar sütunu: burularak yükselen ruh kurdeleleri
 float w=g(vec3(cos(an*2.*PI)*.45,sin(an*2.*PI)*.45,y*.55-uT*.22)).r;float s=fract(an*3.+y*1.5-uT*.42+(w-.5)*.6);float l=smoothstep(.0,.07,s)*smoothstep(.36,.20,s);float s2=fract(an*2.-y*1.1-uT*.30+w*.4);float l2=smoothstep(.0,.04,s2)*smoothstep(.16,.10,s2);
 float d5=smoothstep(.62,.84,g(vec3(cos(an*2.*PI)*.7,sin(an*2.*PI)*.7,y*.9-uT*.5)).a);float ust5=smoothstep(1.,.35,y);a=(l*.52+l2*.55+d5*.30+.14+exp(-y*11.)*.7)*ust5*uA*(.55+.45*nv);c=mix(uC2,uC1,clamp(l2*1.2+y*.45,0.,1.));c=mix(c,uC3,clamp(d5*.6+exp(-y*13.),0.,1.));ek=.35;
 #elif MOD==6 // görüş konisi (y=0 göz, y=1 menzil)
 float tr6=smoothstep(.80,1.,fract(y*5.-uT*1.1));float n6=g(vec3(cos(an*2.*PI)*.5,sin(an*2.*PI)*.5,y*.7-uT*.3)).a;a=(.10+.16*smoothstep(.55,.8,n6)+tr6*.24+smoothstep(.025,.0,abs(y-.985))*.7+pow(1.-nv,3.)*.28)*smoothstep(0.,.03,y)*(1.-y*.45)*smoothstep(uK,uK-.05,y-.02)*uA;c=mix(uC2,uC3,clamp(tr6+smoothstep(.1,0.,y),0.,1.));ek=.55;
 #elif MOD==7 // girdap: huni biçimli hava hortumu
 float ka=an*2.*PI;vec4 n7=g(vec3(cos(ka+y*3.-uT*5.)*.42,sin(ka+y*3.-uT*5.)*.42,y*.7-uT*.35));float s7=fract(an*2.+y*2.6-uT*1.9+(n7.r-.5)*.45);float b7=smoothstep(.0,.10,s7)*smoothstep(.62,.18,s7);float i7=smoothstep(.0,.03,s7)*smoothstep(.12,.05,s7);
 a=(.20+.62*b7*smoothstep(.25,.6,n7.r)+i7*.6+.25*smoothstep(.6,.85,n7.a))*smoothstep(0.,.05,y)*smoothstep(1.,.70,y)*uA*(.62+.38*nv);c=mix(uC1,uC2,clamp(b7*.9+n7.r*.5,0.,1.));c=mix(c,uC3,clamp(i7+b7*b7*.55,0.,1.));ek=.12;
 #elif MOD==4 // düz ince huzme (işaret/iniş kılavuzu)
 a=pow(nv,1.5)*smoothstep(1.,.3,y)*uA;c=mix(uC2,uC3,nv);
 #endif
 gl_FragColor=vec4(c*a,a*(1.-ek));}
`;

// ---------- Örnekli halkalar ----------
export const V_HALKA = /* glsl */`
varying vec2 vU;varying float vF;void main(){vU=uv;vF=float(gl_InstanceID);gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}
`;
export const F_HALKA = /* glsl */`
varying vec2 vU;varying float vF;uniform float uKal;
void main(){vec2 m=vU*2.-1.;float r=length(m),an=atan(m.y,m.x);float d=abs(r-.86);float k=uKal;float cek=smoothstep(k,k*.35,d);float hal=smoothstep(k*4.5,0.,d);
 float n=g(vec3(cos(an)*.5,sin(an)*.5,uT*.3+vF*.37)).a;float par=.55+.45*step(.25,fract(an*(2.+mod(vF,3.))/PI+uT*.35*(mod(vF,2.)*2.-1.)));
 float a=(cek*par+hal*hal*.45*(.5+n))*uA;if(a<.004)discard;vec3 c=mix(uC2,uC3,cek);gl_FragColor=vec4(c*a,a*(1.-uE));}
`;

// ---------- İz şeridi: 24 noktalı, kameraya dönük ----------
export const V_SERIT = /* glsl */`
uniform vec3 uN[24];uniform float uKal;varying vec2 vU;
void main(){int i=int(position.x+.5);vec3 p=uN[i];vec3 o=i<23?uN[i+1]:uN[22];vec3 t=i<23?p-o:o-p;vec3 v=cameraPosition-p;vec3 n=cross(t,v);n=length(n)>1e-6?normalize(n):vec3(0.);
 float k=float(i)/23.;vU=vec2(k,position.y);gl_Position=projectionMatrix*viewMatrix*vec4(p+n*(position.y-.5)*uKal*(1.-k*.8),1.);}
`;
export const F_SERIT = /* glsl */`
varying vec2 vU;
void main(){float y=abs(vU.y*2.-1.),k=vU.x;float n=g(vec3(k*.9-uT*.9,vU.y*.35,uS)).r;float gv=smoothstep(1.,.55,y+(n-.35)*k*1.3);float oz=smoothstep(.45,.05,y)*(1.-k);
 float a=(gv*.70*(1.-k)+oz*.6)*uA;vec3 c=mix(uC2,uC3,clamp(oz*1.3,0.,1.));c=mix(c,uC1,k*k*.7);gl_FragColor=vec4(c*a,a*(1.-uE));}
`;

// ---------- Yerdeki iz çizgisi: 64 noktalı yol, zemine yatık kurdele (uYol[0] sahibi, son nokta rakip; uL metre) ----------
export const V_YOL = /* glsl */`
uniform vec3 uYol[64];uniform float uL,uKal;varying vec2 vU;varying float vL;
void main(){float q=uv.x*63.;int i=int(min(q,62.));float f=q-float(i);vec3 p=mix(uYol[i],uYol[i+1],f);vec3 t0=uYol[i+1]-uYol[i];vec3 t1=i<62?uYol[i+2]-uYol[i+1]:t0;vec3 tm=i>0?uYol[i]-uYol[i-1]:t0;vec3 t=mix(tm+t0,t0+t1,f);
 vec2 n=vec2(-t.z,t.x);n/=max(length(n),1e-4);p.xz+=n*(uv.y-.5)*uKal;p.y+=.07;vU=vec2((1.-uv.x)*uL,uv.y*2.-1.);vL=uv.x*uL;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
`;
export const F_YOL = /* glsl */`
varying vec2 vU;varying float vL;uniform float uL;
void main(){float x=vU.x,y=vU.y,ay=abs(y);float n=g(vec3(x*.10+uT*.10,y*.18,uS)).r;                        // x: rakibe kalan metre, y: -1..1
 float ok=fract((x-ay*.55)*.62+uT*1.35);float okz=smoothstep(.0,.05,ok)*smoothstep(.30,.10,ok)*smoothstep(.80,.55,ay);     // rakibe doğru akan oklar
 float t1=smoothstep(.13,.03,abs(y-sin(x*1.25+uT*2.6)*.52)),t2=smoothstep(.11,.03,abs(y+sin(x*1.6+uT*2.1+1.)*.62));       // sarılan iki koku teli
 float gv=smoothstep(1.,.25,ay+(n-.45)*.9);float a=gv*.30+okz*.85+t1*.55+t2*.38;
 a*=smoothstep(.5,2.,vL)*smoothstep(0.,.5,x)*smoothstep(0.,1.2,uK*(uL+1.3)-vL)*(1.-uB)*uA;float uc=smoothstep(1.4,0.,abs(uK*(uL+1.3)-vL))*(1.-step(1.,uK));a+=uc*gv*.6*uA;if(a<.004)discard;
 vec3 c=mix(uC1,uC2,clamp(gv+t1,0.,1.));c=mix(c,uC3,clamp(okz*.75+uc,0.,1.));a=min(a,1.);gl_FragColor=vec4(c*a,a*.62);}
`;

// ---------- Kristaller: örnekli, bölüm bölüm büyür/kırılır ----------
export const V_KRISTAL = /* glsl */`
attribute vec4 aB;uniform vec4 uBuy,uKir;varying vec3 vP,vW;varying vec4 vI;varying float vKr;
void main(){int s=int(aB.x+.5);float b=clamp(uBuy[s]*1.35-aB.z*.35,0.,1.);b=1.-pow(1.-b,3.);b*=1.+.10*sin(b*PI);float k=uKir[s];
 vec3 p=position;p.y*=b;p.xz*=.35+.65*b;p*=1.-smoothstep(.55,1.,k)*.95;vec4 m=instanceMatrix*vec4(0.,.5*b,0.,1.);
 if(k>0.){float z=k*1.1;vec3 y=vec3(aB.y-.5,.35+aB.z*.7,aB.w-.5)*vec3(5.5,4.2,5.5);p.y-=.4*b;p.xy=dn(z*(4.+aB.y*7.))*p.xy;p.yz=dn(z*(3.+aB.w*7.))*p.yz;p.y+=.4*b;p*=1.-.45*smoothstep(0.,.12,k);
  vec4 w=modelMatrix*(instanceMatrix*vec4(p,1.));w.xyz+=y*z;w.y-=7.5*z*z;w.y=max(w.y,modelMatrix[3][1]+.04);vW=w.xyz;}
 else vW=(modelMatrix*(instanceMatrix*vec4(p,1.))).xyz;
 vP=position;vI=aB;vKr=k;if(b<=0.)vW=vec3(0.,-99.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}
`;
export const F_KRISTAL = /* glsl */`
varying vec3 vP,vW;varying vec4 vI;varying float vKr;
void main(){vec3 V=normalize(cameraPosition-vW);vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(N,V)<0.)N=-N;float nv=clamp(dot(N,V),0.,1.);
 float is=dot(N,normalize(vec3(.4,.8,.45)))*.5+.5;vec3 q=vW*.16-V*.14;vec4 n=g(q+vI.y);vec4 n2=g(vW*.33-V*.35);
 float yk=clamp(vP.y,0.,1.);vec3 c=mix(uC1*.72,uC2,clamp(is*1.15-.34+(n.r-.5)*.55+yk*.22+(vI.y-.5)*.22,0.,1.));
 float cat=g(vW*vec3(.8,.42,.8)-V*.30+vI.y).a;c=mix(c,uC3,smoothstep(.88,.97,cat)*(.25+.75*uK));c=mix(c,uC2*1.3+.08,smoothstep(.55,.85,n2.r)*.28*yk);                       // iç damarlar (kehribar)
 c=mix(c,uC3,exp(-yk*9.)*.45);float par=pow(max(0.,dot(reflect(-V,N),normalize(vec3(.4,.8,.45)))),18.);
 c+=vec3(1.,.98,.92)*par*.55;c=mix(c,vec3(.92,1.,.98),pow(1.-nv,3.)*.55);c+=uC3*uB*(.35+.65*smoothstep(.5,.8,n.a));
 c=mix(c,uTk,smoothstep(.10,.0,abs(vP.y-.965))*0.);gl_FragColor=vec4(c,1.);}
`;

// ---------- Küçük nesneler (köşe renkli, örnekli) ----------
export const V_NESNE = /* glsl */`
attribute vec3 aC;attribute float aI;varying vec3 vC,vN,vW;varying float vI;
void main(){vC=aC;vI=aI;mat4 m=modelMatrix*instanceMatrix;vN=normalize(mat3(m)*normal);vec4 w=m*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}
`;
export const F_NESNE = /* glsl */`
varying vec3 vC,vN,vW;varying float vI;
void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);float is=dot(N,normalize(vec3(.35,.85,.3)))*.42+.58;vec3 c=vC*is;float k=pow(1.-max(dot(N,V),0.),3.);
 c+=uTk*k*.75;c=mix(c,vC*(1.05+.35*sin(uT*9.)*uK)+.12,vI);c=mix(c,uC3,uB);gl_FragColor=vec4(c,1.);}
`;

// ---------- İnsan silueti ----------
export const V_SILUET = /* glsl */`
attribute float aU;uniform float uYur;varying vec3 vP,vW,vN;varying vec2 vU;
void main(){vec3 p=position,n=normal;float f=sin(uT*9.5)*uYur;
 if(aU>.5){float yon=(aU<1.5||aU>3.5)?1.:-1.;float piv=aU<2.5?.92:1.42;mat2 r=dn(f*yon*(aU<2.5?.75:.6));p.y-=piv;p.zy=r*p.zy;n.zy=r*n.zy;p.y+=piv;if(aU<2.5&&position.y<.48){float b=max(0.,-f*yon)*.55;p.z-=(.48-position.y)*b*1.2;p.y+=b*.10;}}
 p.y+=abs(cos(uT*9.5))*.05*uYur;p.z+=(p.y-.8)*.16*uYur;
 #ifdef PARCALAN
 float z=g(position*.5+uS).r;float s=smoothstep(0.,.55,uB*1.5-z*.55-(uE>0.?1.-position.y/1.85:position.y/1.85)*.35);vec3 y=g(position*.9+uS).rgb-.5;p+=(n*.35+y*1.5+vec3(0.,.9,0.))*s*s;
 #endif
 #ifdef HAYALET
 float al=smoothstep(1.05,0.,position.y);p.x*=1.-.72*al;p.z=p.z*(1.-.5*al)+al*al*.55;p.x+=sin(position.y*5.5+uT*2.6)*.13*al;p.xz*=1.10;p.y+=sin(uT*1.7)*.05-al*.05;
 #endif
 #ifdef USE_INSTANCING
 mat4 M=modelMatrix*instanceMatrix;
 #else
 mat4 M=modelMatrix;
 #endif
 vP=position;vU=uv;vN=normalize(mat3(M)*n);vec4 w=M*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}
`;
export const F_SILUET = /* glsl */`
varying vec3 vP,vW,vN;varying vec2 vU;uniform sampler2D uArka;uniform vec2 uEk;
void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);float nv=clamp(abs(dot(N,V)),0.,1.),f=pow(1.-nv,2.);
 #if MOD==0 // katı kukla
 float is=dot(N,normalize(vec3(.35,.85,.3)))*.5+.5;vec3 c=mix(uC1,uC2,is);c+=uTk*pow(1.-nv,4.)*.35;gl_FragColor=vec4(c,1.);
 #elif MOD==1 // enerji gövdesi: parçalanarak belirir/kaybolur
 vec4 n=g(vP*.45+vec3(0.,-uT*.12,uS));vec4 n2=g(vP*1.3+uS);float e=n.r*.55+n2.r*.5;float h=uE>0.?(1.-vP.y/1.85):(vP.y/1.85);float es=uB*1.75-.35-h*.45;if(e<es)discard;
 float kn=smoothstep(.10,.0,e-es)*step(.01,uB);float d=smoothstep(.62,.78,n.a);vec3 c=mix(uC1,uC2,clamp(f*1.2+d*.8,0.,1.));c=mix(c,uC3,clamp(kn+f*f*.8+d*d*.35,0.,1.));
 float a=uA*(.72+.28*clamp(f+kn+d,0.,1.));gl_FragColor=vec4(c*a,a);
 #elif MOD==2 // titrek yansıma (sahte kopya): tarama + kırık renk kayması
 float tar=smoothstep(.35,.65,fract(vW.y*17.-uT*1.6));float n=g(vP*.5+vec3(0.,uT*.3,uS)).r;float bl=step(.90,g(vec3(floor(vP.y*9.)*.21,floor(uT*11.)*.37,uS)).r);
 vec3 c=mix(uC1,uC2,f+.35*n);c=mix(c,uC3,f*f+bl*.5);float a=uA*(.74+.24*f+.10*tar+bl*.2)*(1.-uB);gl_FragColor=vec4(c*a,a);
 #elif MOD==3 // görünmezlik: arka planı kıran cam gövde; uE=dost parlaklığı, uK=kırılma gücü, uB=belirme parlaması
 vec2 s=gl_FragCoord.xy/uEk;vec3 w=g(vW*.55+vec3(0.,-uT*.22,uS)).rgb-.5;vec2 y=(viewMatrix*vec4(N,0.)).xy;vec2 k=(y*.035*(.35+f)+w.xy*.030)*uK;
 vec3 c;c.r=texture2D(uArka,s+k*1.25).r;c.g=texture2D(uArka,s+k).g;c.b=texture2D(uArka,s+k*.8).b;
 float fas=g(floor(vP*5.)*.17+uS).r;float dam=smoothstep(.66,.8,g(vP*.55+vec3(0.,-uT*.06,0.)).a);
 c=mix(c,uC2,uE*(.10+.10*fas));c+=uC3*uE*(f*.85+dam*.20);c=mix(c,uC3,uB*(.45+.55*f)*.9);gl_FragColor=vec4(c*uA,uA);
 #elif MOD==5 // hayalet: içi boş soluk ruh, yanan gözler, dumanlaşan etek
 vec4 n=g(vP*vec3(.6,.35,.6)+vec3(0.,-uT*.22,uS));float et=smoothstep(.02,.85,vP.y);float cz=smoothstep(uB*1.3-.12,uB*1.3+.06,n.r*.7+(1.-vP.y/1.85)*.35+.05);
 float dam=smoothstep(.62,.85,n.a);vec3 c=mix(uC2*.55,uC1,smoothstep(.2,.9,vP.y/1.8+(n.r-.5)*.5));c=mix(c,uC3,clamp(f*1.1+dam*.35,0.,1.));float a=(.50+.50*f+.25*dam)*et*(.55+.45*smoothstep(.15,.6,n.r+et*.4));
 float goz=0.;if(vP.z<-.02){vec2 q=vec2(abs(vP.x)-.040,vP.y-1.685);goz=smoothstep(.030,.014,length(q*vec2(.8,1.3)));float ag=smoothstep(.040,.022,length((vP.xy-vec2(0.,1.595))*vec2(1.5,.8)));c=mix(c,uC2*.18,ag);a=max(a,ag*.8);}
 c=mix(c,vec3(1.,.97,1.),goz);a=max(a,goz)*cz*uA;c=mix(c,uC3,smoothstep(.12,0.,abs(cz-.5))*.5);gl_FragColor=vec4(c*a,a*(1.-goz*.6));
 #elif MOD==6 // ruh içme: gövdede yukarı akan ışık (uE=0) / geçici kalkan kabuğu (uE=1)
 vec4 n=g(vP*vec3(.7,.35,.7)+vec3(0.,-uT*.55,uS));float bant=smoothstep(.55,1.,fract(vP.y*1.1-uT*1.25+(n.r-.5)*.5));float ak=clamp(bant*.75+smoothstep(.62,.84,n.a)*.7,0.,1.)*smoothstep(uK*2.,uK*2.-.25,vP.y);
 float hs=smoothstep(.10,.03,abs(fract((vP.y+vP.x*.6)*7.)-.5))*.35+smoothstep(.10,.03,abs(fract((vP.y-vP.x*.6)*7.)-.5))*.35;float es=smoothstep(uB*1.15-.05,uB*1.15+.03,1.-vP.y/1.9+(n.r-.5)*.25);
 float a1=ak*.85+f*.55,a2=(pow(1.-nv,2.6)*1.05+hs*.45+.05)*es;float a=mix(a1,a2,uE)*uA;vec3 c=mix(uC2,uC3,clamp(mix(ak,f*.7,uE),0.,1.));gl_FragColor=vec4(c*a,a*.45);
 #elif MOD==4 // duvar arkası vurgu
 float b=smoothstep(.45,.85,1.-nv);float t=.5+.5*step(.5,fract(gl_FragCoord.y*.125+uT*2.));float a=uA*(b+.26*t);gl_FragColor=vec4(mix(uC2,uC3,b)*a,a*.6);
 #endif
}
`;

// ---------- Ruhlar (örnekli, kameraya dönük): MOD0 süzülen ruh alevi, MOD1 topraktan uzanan solgun el ----------
// a0: merkez + tohum · a1: en, boy, yörünge yarıçapı, gecikme (uK) · uR: yükselme boyu
export const V_RUH = /* glsl */`
attribute vec4 a0,a1;varying vec2 vU;varying vec2 vI;
void main(){vec3 p=a0.xyz;float s=a0.w;float buy=smoothstep(a1.w,a1.w+.2,uK)*(1.-uB),sol=1.;
 #if MOD==0
 if(a1.z>0.){float an=s*6.283+uT*(1.1+s*.9);float yr=fract(s*7.13+uT*(.16+.08*s));p.xz+=a1.z*(1.-.45*yr)*vec2(cos(an),sin(an));p.y+=yr*uR;sol=smoothstep(0.,.14,yr)*smoothstep(1.,.72,yr);}
 else p.y+=sin(uT*2.1+s*6.283)*.07;
 float yb=(position.y+.25)*a1.y*buy;
 #else
 float yk=smoothstep(-.55,.6,sin(uT*(.9+s*.5)+s*6.283));float yb=(position.y-.5+yk)*a1.y*buy;
 #endif
 vec4 w=modelMatrix*vec4(p,1.);vec3 sg=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));w.xyz+=sg*position.x*a1.x*buy;w.y+=yb;
 #if MOD==1
 sol=smoothstep(-.02,.22,w.y-modelMatrix[3][1]-a0.y);
 #endif
 vU=uv;vI=vec2(s,sol);gl_Position=projectionMatrix*viewMatrix*w;}
`;
export const F_RUH = /* glsl */`
varying vec2 vU;varying vec2 vI;
float par(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*h)-mix(r0,r1,h);}
void main(){float x=vU.x*2.-1.,y=vU.y,s=vI.x;float a;vec3 c;
 #if MOD==0
 vec4 n=g(vec3(x*.22+s,y*.45-uT*.42,s*3.7));float nb=.5+.5*sin(uT*5.2+s*20.);x+=(n.b-.5)*1.1*smoothstep(.25,1.,y)+sin(y*7.-uT*3.4+s*30.)*.20*smoothstep(.25,.9,y);
 vec2 q=vec2(x,(y-.25)*4.);float t=clamp(y,0.,1.);float hw=.66*sqrt(smoothstep(0.,.20,t))*pow(1.-t,.85);float v=(hw-abs(x))+(n.r-.5)*.5*t;
 float gv=smoothstep(.0,.10,v);float cek=smoothstep(.40+.08*nb,.05,length(q*vec2(1.,.85)));float tel=0.;for(int i=0;i<3;i++){float f=float(i)-1.;tel+=smoothstep(.07,.0,abs(x-f*.22*(1.-t)-sin(t*6.-uT*2.6+f*2.1+s*9.)*.16*t))*smoothstep(.30,.5,t)*smoothstep(1.,.75,t);}
 c=mix(uC1,uC2,smoothstep(.05,.34,v+(.35-t)*.35));c=mix(c,uC3,clamp(cek*1.2+tel*.5,0.,1.));
 float yz=max(smoothstep(.115,.07,length((vec2(abs(q.x)-.17,q.y-.10))*vec2(1.,.75))),smoothstep(.12,.07,length((q-vec2(0.,-.24))*vec2(1.2,.8))));c=mix(c,uC2*.28,yz*.85);
 float hal=pow(max(0.,1.-length(q*vec2(1.,.62))*.78),2.)*.55;a=max(gv*(.55+.35*cek),tel*.8);a=max(a,hal);c=mix(uC2,c,smoothstep(0.,.3,max(gv,tel)));a*=vI.y*uA;gl_FragColor=vec4(c*a,a*(.72-.35*cek));
 #else
 vec2 q=vec2(x*.5+sin(y*3.+uT*1.3+s*9.)*.05*y,y);float d=par(q,vec2(0.,-.1),vec2(0.,.52),.085,.058);d=min(d,length((q-vec2(0.,.60))*vec2(1.,.85))-.105);float kiv=.5+.5*sin(uT*1.8+s*12.);
 for(int i=0;i<4;i++){float f=float(i)-1.5;vec2 k0=vec2(f*.062,.67),k1=k0+vec2(f*.050,.125-.012*f*f),k2=k1+vec2(f*.01-(kiv-.5)*.07,.085-.05*kiv);d=min(d,min(par(q,k0,k1,.028,.023),par(q,k1,k2,.023,.012)));}
 d=min(d,min(par(q,vec2(.08,.57),vec2(.165,.66),.03,.024),par(q,vec2(.165,.66),vec2(.175,.74),.024,.012)));
 vec4 n=g(vec3(q*.9+s,uT*.12));float ic=smoothstep(.012,-.012,d+(n.r-.5)*.05*(1.-y));float cz=smoothstep(.03,.0,abs(d));c=mix(uC2*.55,uC1,smoothstep(.1,.8,y+(n.r-.5)*.5));c=mix(c,uC3,cz*.75);
 a=(ic*.62+cz*ic*.35+smoothstep(.09,.0,d)*.14)*smoothstep(.0,.38,y)*vI.y*uA;gl_FragColor=vec4(c*a,a*.85);
 #endif
}
`;
// ---------- Ruh zinciri / ruh ipi (örnekli): a0 başlangıç + tohum, a1 bitiş + uzanma (0..1) ----------
export const V_BAG = /* glsl */`
attribute vec4 a0,a1;varying vec2 vU;varying vec2 vI;
void main(){float k=uv.y*a1.w,L=distance(a0.xyz,a1.xyz);vec3 d=a1.xyz-a0.xyz;vec3 p=a0.xyz+d*k;float yay=sin(k*PI);
 #if MOD==0
 p.y-=yay*L*.07;p+=(g(vec3(k*.5,a0.w*5.,uT*.35)).rgb-.5)*.22*yay;
 #elif MOD==2 // elektrik arkı: kırık, her karede yer değiştiren çizgi
 {float z=floor(uT*22.)*.137+a0.w*5.;p+=((g(vec3(k*.9,z,a0.w)).rgb-.5)*.85+(g(vec3(k*3.1,z+.4,a0.w)).rgb-.5)*.40)*min(1.,yay*1.6)*min(L,1.6)*.55;}
 #else
 p.y+=yay*(.35+.25*sin(a0.w*9.));vec3 y=normalize(cross(d,vec3(0.,1.,0.))+1e-5);p+=y*sin(k*7.-uT*6.+a0.w*6.283)*.20*yay;p.y+=cos(k*7.-uT*6.+a0.w*6.283)*.16*yay;
 #endif
 vec3 n=cross(d,cameraPosition-p);n=length(n)>1e-6?normalize(n):vec3(0.);p+=n*position.x*uR;vU=vec2(uv.x*2.-1.,k*L);vI=vec2(k,a0.w);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(a1.w<=.001)gl_Position=vec4(2.,2.,2.,1.);}
`;
export const F_BAG = /* glsl */`
varying vec2 vU;varying vec2 vI;
void main(){float x=vU.x,a;vec3 c;
 #if MOD==0
 float z=vU.y/uR*.62-uT*.25;float f=fract(z)-.5;float tek=mod(floor(z),2.);float ov=abs(length(vec2(f*1.75,x*(tek>.5?.95:2.4)))-.62);float hk=smoothstep(.20,.10,ov);float isn=smoothstep(.75,1.,sin(vU.y*3.-uT*7.+vI.y*6.)) ;
 float hal=pow(max(0.,1.-abs(x)),2.)*.38;c=mix(uC2,uC3,hk*(.45+.55*isn));a=max(hk*.95,hal)*uA*smoothstep(0.,.04,vI.x)*(1.-uB);gl_FragColor=vec4(c*a,a*.6);
 #elif MOD==2
 float oz2=smoothstep(.22,.05,abs(x)),hl2=pow(max(0.,1.-abs(x)),2.5)*.5;float yn=.45+.55*step(.35,fract(sin(floor(uT*22.)*12.99+vI.y*78.2)*437.5));c=mix(uC2,uC3,oz2);a=(oz2+hl2)*yn*uA*(1.-uB);gl_FragColor=vec4(c*a,a*.35);
 #else
 float n=g(vec3(vU.y*.35-uT*.9,x*.3,vI.y)).r;float w=smoothstep(uK*1.4-.45,uK*1.4-.25,vI.x+.05)*smoothstep(uK*1.4+.02,uK*1.4-.06,vI.x);w=mix(w,smoothstep(0.,.05,vI.x)*smoothstep(1.,.95,vI.x),uE);float tl=smoothstep(.16,.03,abs(x-sin(vU.y*5.-uT*9.)*.35))+smoothstep(.12,.02,abs(x+sin(vU.y*4.-uT*8.)*.45))*.8;
 float gv=smoothstep(1.,.2,abs(x)+(n-.4)*.9)*.55;c=mix(mix(uC1,uC2,gv*1.6),uC3,clamp(tl,0.,1.));a=clamp(gv+tl*.8,0.,1.)*w*uA;gl_FragColor=vec4(c*a,a*.5);
 #endif
}
`;

// ---------- Yakın görüş küresi: kamerayı sarar, uzağı örter ----------
export const F_ORTU = V_GENEL + /* glsl */`
void main(){vec3 q=normalize(vP);q.xz=dn(uT*.07)*q.xz;vec3 w=g(q*.35+vec3(0.,uT*.03,uS)).rgb-.5;float n=g(q*vec3(.5,.9,.5)+w*.7).r;float d=g(q*.8+w).a;
 vec3 c=mix(uC1,uC2,smoothstep(.35,.95,n)*.30);c=mix(c,uC2,smoothstep(.72,.95,d)*.10);float a=uA*(.93+.07*n);gl_FragColor=vec4(c*a,a);}
`;

// ---------- Parçacık ----------
export const V_PARCA = /* glsl */`
attribute vec4 a0,a1,a2,a3,a4,a5,a6;varying vec2 vU;varying vec4 vC;varying vec4 vI;
void main(){float y=uT-a0.w,k=y/a1.w;if(y<0.||k>=1.||a1.w<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float d=a2.w;float f=d>.01?(1.-exp(-d*y))/d:y;vec3 p=a0.xyz+a1.xyz*f;p.y+=.5*a2.z*y*y;vec3 v=a1.xyz*exp(-d*y);v.y+=a2.z*y;
 if(a6.z!=0.){mat2 r=dn(a6.z*y);p.xz=r*(p.xz-a6.xy)+a6.xy;v.xz=r*v.xz+vec2(-(p.z-a6.y),p.x-a6.x)*-a6.z;}
 bool yerde=p.y<a6.w;p.y=max(p.y,a6.w);if(yerde)v=vec3(0.);
 float s=mix(a2.x,a2.y,1.-(1.-k)*(1.-k));vec4 m=viewMatrix*vec4(p,1.);vec2 q=position.xy;vU=q*2.;
 if(a5.z>0.){vec2 vv=(viewMatrix*vec4(v,0.)).xy;float L=length(vv);vec2 e=L>1e-4?vv/L:vec2(0.,1.);q=e*q.y*(s+a5.z*L)+vec2(e.y,-e.x)*q.x*s;}
 else q=dn(a5.x+a5.y*(yerde?0.:y))*q*s;
 m.xy+=q;gl_Position=projectionMatrix*m;
 float al=smoothstep(0.,.06,k)*(1.-k*k);vC=vec4(mix(a3.rgb,a4.rgb,smoothstep(0.,.75,k)),al);vI=vec4(a3.w,a4.w,a5.w,k);}
`;
export const F_PARCA = /* glsl */`
varying vec2 vU;varying vec4 vC;varying vec4 vI;
void main(){vec2 u=vU;float r=length(u),a=0.,ek=vI.y;vec3 c=vC.rgb;int t=int(vI.x+.5);
 if(t==0){a=max(0.,1.-r);a*=a;c=mix(c,vec3(1.),a*a*.5*ek);}
 else if(t==1){float y=u.y*.5+.5;a=smoothstep(1.,.2,abs(u.x)/(.12+.88*y))*smoothstep(0.,.5,y)*smoothstep(1.,.93,y);c=mix(c,vec3(1.),smoothstep(.55,.0,abs(u.x))*.45);}
 else if(t==2){float n=g(vec3(u*.22+vI.z,vI.z*5.+vI.w*.5)).r;float v=1.-r+(n-.5)*.9-vI.w*.35;a=smoothstep(.16,.26,v);c*=.8+.5*smoothstep(.3,.7,v);}
 else if(t==3){float n=g(vec3(u*.20+vI.z,vI.z*3.+vI.w*.35)).g;float n2=g(vec3(u*.42-vI.z,vI.w*.5)).r;float v=1.-r+(n-.5)*.75+(n2-.5)*.3-vI.w*.30;a=smoothstep(.20,.42,v)*.85;c*=.72+.45*smoothstep(-.6,.8,u.y*.6+(n-.5)*1.6);}
 else if(t==4){float z=fract(vI.z*7.3);vec2 q=u+vec2(z*.3,0.);float d=max(-q.y-.55,max(q.y*.55+q.x*(1.1+z*.5)-.5,q.y*.55-q.x*(1.2-z*.4)-.5));a=smoothstep(.03,-.03,d);c=mix(c*.72,min(c*1.25+.10,vec3(1.)),step(q.x*.7+q.y*.25,0.));c=mix(c,vec3(1.),smoothstep(-.12,-.02,d)*.4);}
 else if(t==5){a=smoothstep(.06,.015,abs(r-.9))+smoothstep(.32,0.,abs(r-.9))*.18*step(r,1.);}
 else if(t==6){float k1=smoothstep(.09,.0,abs(u.x)*(.4+abs(u.y)*3.))*smoothstep(1.,.1,abs(u.y));float k2=smoothstep(.09,.0,abs(u.y)*(.4+abs(u.x)*3.))*smoothstep(1.,.1,abs(u.x));vec2 q=dn(.785)*u*1.6;float k3=smoothstep(.09,.0,min(abs(q.x)*(.4+abs(q.y)*3.),abs(q.y)*(.4+abs(q.x)*3.)))*smoothstep(1.,.1,max(abs(q.x),abs(q.y)));float m=max(0.,1.-r*1.5);a=clamp(k1+k2+k3*.6+m*m*1.6,0.,1.);c=mix(c,vec3(1.),clamp(a*a,0.,1.)*.8);}
 else if(t==7){vec2 q=abs(u);float d=min(max(q.x-.22,q.y-.72),max(q.y-.22,q.x-.72));a=smoothstep(.05,-.03,d);}
 else if(t==8){float an=atan(u.y,u.x);float n=g(vec3(cos(an)*.6+vI.z,sin(an)*.6,vI.z*2.)).r;a=smoothstep(.0,-.06,r-.35-n*.6);c*=.85+.3*smoothstep(-.4,.5,u.y);}
 else if(t==9){float y=u.y*.5+.5;a=smoothstep(.0,-.08,abs(u.x)-(1.-y)*.75*smoothstep(0.,.16,y));c=mix(c,vec3(1.,.98,.85),smoothstep(.6,.0,y)*.6);}
 else if(t==10){float d=abs(u.y-.15+abs(u.x)*.8);a=smoothstep(.20,.12,d)*step(abs(u.x),.75);}
 else if(t==11){vec2 q=abs(u);float d=max(q.x*.866+q.y*.5,q.y);a=smoothstep(.06,.0,abs(d-.78))+smoothstep(.8,.75,d)*.18;}
 a*=vC.a*uA;if(a<.004)discard;gl_FragColor=vec4(c*a,a*(1.-ek));}
`;

// ---------- Ekran üstü ----------
export const V_EKRAN = /* glsl */`varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
export const F_EKRAN = /* glsl */`
varying vec2 vU;uniform sampler2D uArka;uniform vec2 uEk;uniform float uKor,uYan,uIyi,uSer,uSis,uAyna,uKilit,uHiz,uBog,uRuh,uOmur,uIzl,uSus;uniform vec3 uKorC;uniform vec2 uKorY;
float kutu(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void ust(inout vec4 o,vec3 c,float a){a=clamp(a,0.,1.);o=vec4(c*a+o.rgb*(1.-a),a+o.a*(1.-a));}
void main(){float asp=uEk.x/uEk.y;vec2 m=(vU-.5)*vec2(asp,1.)*2.;float r=length(m/vec2(asp,1.));float ken=max(abs(m.x)/asp,abs(m.y));vec4 o=vec4(0.);
 if(uSer>.001){vec2 d=vec2(.034+.014*cos(uT*2.1),.016*sin(uT*2.7))*uSer;vec2 z=(vU-.5)*(1.-uSer*(.09+.03*sin(uT*3.3)))+.5;z+=vec2(sin(vU.y*7.+uT*3.),cos(vU.x*6.+uT*2.4))*.013*uSer;vec3 c=vec3(0.);
  for(int i=0;i<5;i++){float k=(float(i)-2.)*.5;vec2 s=(vU-.5)*k*.060*uSer*(.35+r);c+=texture2D(uArka,z+d+s).rgb*.11+texture2D(uArka,z-d+s).rgb*.09;}
  float l=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(l)*vec3(.86,.93,1.08),.62*uSer);c*=1.-smoothstep(.42,1.2,r+.06*sin(uT*4.2))*.82*uSer;ust(o,c,smoothstep(0.,.15,uSer));}
 if(uHiz>.001){float an=atan(m.y,m.x);float n=g(vec3(cos(an)*2.6,sin(an)*2.6,r*.12-uT*1.6)).a;ust(o,uC3,smoothstep(.68,.90,n)*smoothstep(.75,1.45,r)*uHiz*.55);}
 if(uYan>.001){float n=g(vec3(m*.22+vec2(0.,-uT*.32),uT*.10)).r,n2=g(vec3(m*.6+vec2(0.,-uT*.7),.4)).r;float v=ken-.98+(n-.35)*.42+(n2-.5)*.16+(uYan-1.)*.35;vec3 c=mix(vec3(.66,.05,.03),vec3(1.,.42,.08),smoothstep(.02,.16,v));c=mix(c,vec3(1.,.86,.40),smoothstep(.17,.30,v));ust(o,c,smoothstep(-.10,.10,v)*.9*uYan);}
 if(uIyi>.001){float n=g(vec3(m*vec2(.42,.22)+vec2(0.,-uT*.13),uT*.06)).a;float v=smoothstep(.70,1.08,ken);ust(o,mix(uC2,uC3,smoothstep(.70,.95,n)*.8),v*(.22+.42*smoothstep(.45,.9,n))*uIyi);}
 if(uSis>.001){float n=g(vec3(m*.17+vec2(uT*.02,-uT*.03),uT*.03)).r,d=g(vec3(m*.30,uT*.04)).a;float v=smoothstep(.70,1.35,r+(n-.5)*.55);ust(o,mix(vec3(.27,.21,.40),vec3(.66,.58,.86),smoothstep(.55,1.,d)*.55+n*.25),v*.72*uSis);}
 if(uAyna>.001){float an=atan(m.y,m.x);float kr=0.;float f=floor(an*7./PI);float z=fract(sin(f*91.7)*437.5);float ic=.80+.13*z;float d=ken-ic-(fract(an*7./PI)-.5)*.10*(z-.5)*2.;float cr=smoothstep(0.,.012,d);kr=smoothstep(.02,.0,abs(d));
  vec3 c=texture2D(uArka,vU+vec2(z-.5,fract(z*7.)-.5)*.16).rgb;c=mix(c,vec3(.80,.78,.92),.38+.25*z);ust(o,c,cr*uAyna);ust(o,vec3(.97,.96,1.),kr*uAyna);ust(o,vec3(.62,.55,.80),(1.-cr)*.10*uAyna);}
 if(uKilit>.001){vec2 p=(m-vec2(0.,-.42))/.075;float gv=kutu(p-vec2(0.,-.35),vec2(.72,.55),.14);float ky=max(abs(length((p-vec2(0.,.30))*vec2(1.,.9))-.46)-.10,-(p.y-.16));float d=min(gv,ky);float dl=min(length(p-vec2(0.,-.25))-.14,kutu(p-vec2(0.,-.46),vec2(.055,.20),.02));
  float h=abs(length(p)-1.75)-.035;float an=atan(p.y,p.x);ust(o,vec3(.10,.07,.16),smoothstep(1.75,1.6,length(p))*.55*uKilit);ust(o,vec3(.90,.86,1.),smoothstep(.04,-.04,d)*smoothstep(-.03,.05,dl)*uKilit);ust(o,vec3(.72,.60,.95),smoothstep(.05,-.02,h)*step(.12,fract(an*4./PI+uT*.15))*uKilit);}
 if(uBog>.001){float n=g(vec3(m*.16+vec2(0.,uT*.03),uT*.05)).r,d=g(vec3(m*.26-vec2(uT*.02,0.),uT*.06)).a;float v=smoothstep(1.25-.62*uBog,1.72-.42*uBog,r+(n-.5)*.75);float hl=smoothstep(.72,1.,sin(r*17.+uT*5.+(n-.5)*5.));
  ust(o,vec3(.42,.20,.34),.16*uBog);ust(o,mix(vec3(.40,.10,.27),vec3(.98,.70,.86),clamp(smoothstep(.45,1.,d)*.7+n*.25,0.,1.)),v*.68*uBog);ust(o,vec3(1.,.82,.92),hl*smoothstep(.55,1.1,r)*.16*uBog);}
 if(uRuh>.001){float dolu=uRuh-1.;for(int i=0;i<4;i++){float fi=float(i),f=clamp(dolu-fi,0.,1.),pp=1.+.55*sin(f*PI)*step(f,.999);vec2 p=(m-vec2((fi-1.5)*.145,-.52))/(.058*pp);if(max(abs(p.x),abs(p.y))>2.2)continue;
  float e=abs(p.x)*.95+abs(p.y)*.72;ust(o,vec3(.13,.03,.09),smoothstep(1.12,1.04,e)*.55);ust(o,mix(vec3(.62,.34,.50),vec3(1.,.56,.80),f),smoothstep(.10,.04,abs(e-1.08)));float t=clamp((p.y+.86)/1.72,0.,1.);float hw=1.02*sqrt(smoothstep(0.,.3,t))*pow(1.-t,.95);float x=p.x+sin(t*6.-uT*4.+fi)*.10*t;float v=(hw*.78-abs(x))*step(abs(p.y),.86);
  ust(o,mix(vec3(1.,.31,.63),vec3(1.,.90,.96),smoothstep(.12,.42,v)),smoothstep(0.,.08,v)*f);ust(o,vec3(.56,.91,.89),smoothstep(.07,.0,abs(v-.02))*step(abs(p.y),.8)*f*.7);}}
 // susturma alanının içi: soğuk petrol kenar + sönümlenip düzleşen ses çizgileri
 if(uSus>.001){float n=g(vec3(m*.18+vec2(0.,uT*.02),uT*.04)).r;float v=smoothstep(.72,1.12,ken+(n-.5)*.30);ust(o,vec3(.02,.13,.15),v*.72*uSus);float ax=abs(m.x)/asp;float ic=smoothstep(.80,.99,ax);float gen=.012+.05*ic*(.5+.5*sin(uT*3.));
  float sl=0.;for(int i=0;i<3;i++){float fi=float(i);float xx=.875+.04*fi;sl+=smoothstep(.006,.001,abs(ax-xx-sin(m.y*(26.-6.*fi)+uT*(5.+fi))*gen*.22*exp(-m.y*m.y*2.5)))*step(.18,fract(m.y*5.+fi*.4+uT*.2));}
  ust(o,vec3(.27,.94,.88),sl*.55*smoothstep(1.,.55,abs(m.y))*uSus);ust(o,vec3(.94,.29,.88),smoothstep(.985,1.,ken)*.55*uSus);}
 // izleniyorsun: nabız gibi atan macenta kenar + üstte açılıp kapanan dikey gözbebeği
 if(uIzl>.001){float nb=pow(.5+.5*sin(uT*5.2),3.)*.6+.4;float n=g(vec3(m*.35,uT*.12)).a;float v=smoothstep(.80,1.12,ken+(n-.5)*.16);ust(o,mix(vec3(.45,.04,.40),vec3(.94,.29,.88),n),v*(.30+.40*nb)*uIzl);
  vec2 p=(m-vec2(0.,.60))/.085;float ac=.62*(1.-smoothstep(.93,1.,sin(uT*1.9))*.9);float kp=abs(p.y)-ac*(1.-p.x*p.x);float gz=smoothstep(.06,-.06,kp)*step(abs(p.x),1.);float cv=smoothstep(.13,.04,abs(kp))*step(abs(p.x),1.05);float bb=smoothstep(.05,-.03,length(p*vec2(3.6+sin(uT*2.3)*.6,1.))-.50);
  ust(o,vec3(.10,.02,.10),gz*.70*uIzl);ust(o,vec3(.27,.94,.88),gz*smoothstep(.52,.44,length(p))*.9*uIzl);ust(o,vec3(.05,.0,.06),gz*bb*uIzl);ust(o,vec3(1.,.72,.96),cv*uIzl);}
 // omurga uyarısı: iki kenardan içeri kapanan omur dizileri (0-1), kırılmada ortadan inen çatlak ve parlama (1-2)
 if(uOmur>.001){float w=min(uOmur,1.),kr=clamp(uOmur-1.,0.,1.);float ax=abs(m.x)/asp,sg=fract(m.y*4.5+.5)-.5,asg=abs(sg),kx=mix(1.10,.86,w);float nb=.6+.4*sin(uT*15.);
  ust(o,vec3(.03,.06,.04),smoothstep(.62,1.25,r)*.62*w);ust(o,uC2,smoothstep(.055,.0,abs(ax-kx))*.75*nb*w);
  float gv=.030+.022*smoothstep(.10,.40,asg);float om=smoothstep(.006,-.006,abs(ax-kx)-gv)*smoothstep(.44,.40,asg);float uc=kx-.03-.13*max(0.,1.-asg*3.6);float dk=smoothstep(-.004,.006,ax-uc)*step(ax,kx)*step(asg,.277);
  vec3 kc=mix(vec3(.42,.36,.24),vec3(.95,.91,.79),smoothstep(.45,.0,asg));ust(o,kc,max(om,dk)*.95*w);
  if(kr>.001){float z=(g(vec3(m.y*.55,.31,.7)).r-.5)*.55+(g(vec3(m.y*1.7,.12,.2)).r-.5)*.16;float cx=abs(m.x+z);ust(o,uC2,smoothstep(.20,.0,cx)*.55*kr);ust(o,vec3(1.,1.,.94),smoothstep(.030*kr+.004,.002,cx)*kr);ust(o,uC3,.30*kr*kr);}}
 if(uKor>.001){float k=uKor;float lek=smoothstep(.55,.0,length(m-uKorY));vec3 c=mix(uKorC,vec3(1.),smoothstep(.55,1.,k)*.9);float a=smoothstep(0.,.62,k)*(.86+.14*lek)+lek*k*.4;ust(o,c,a);}
 gl_FragColor=o;}
`;
