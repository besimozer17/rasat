// EBRU'nun yüzeyleri: su üstünde yayılan boya. Bütün desenler tek işlevden çıkar (battal zemin, tarak çekişi, serpme damla); renkler opak boyadır, ışımaz.
// Bütün akış yavaştır: yanıp sönme yok.
const GENEL = 'varying vec3 vP,vW,vN; varying vec2 vU;\n';
export const EBRU = /* glsl */`
const vec3 EC=vec3(.150,.255,.560),EK=vec3(.055,.085,.215),ES=vec3(.900,.610,.150),EB=vec3(.945,.895,.770),EY=vec3(.215,.470,.520);
// p: metre; ak: akış; dönüş: boya rengi (a: damar, 0-1)
vec4 ebru(vec2 p,float ak){vec3 w=g(vec3(p*.080+uS,ak*.05)).rgb-.5;p+=vec2(w.r,w.b)*2.1;vec3 z=g(vec3(p*.21-uS,ak*.08+.4)).rgb-.5;p+=vec2(z.b,z.r)*.55;
 float v=p.y*1.45+.42*sin(p.x*3.1+ak*.6)+.16*sin(p.x*7.3-ak*.4),f=fract(v),k=min(fwidth(v)*1.1+.012,.12);
 #define SB(e) smoothstep((e)-k,(e)+k,f)
 vec3 c=mix(EK,EC,SB(.10));c=mix(c,EB,SB(.44));c=mix(c,ES,SB(.50));c=mix(c,EB,SB(.72));c=mix(c,EY,SB(.77));c=mix(c,EK,SB(.95));
 float da=SB(.44)*(1.-SB(.50))+SB(.72)*(1.-SB(.77)),h=g(vec3(p*.42+.3,uS*2.)).g;c=mix(c,EB,smoothstep(.70,.73,h));c=mix(c,ES,smoothstep(.75,.78,h));return vec4(c,da);}
`;
export const V_EBRU = GENEL + /* glsl */`
void main(){vP=position;vU=uv;vN=normalize(mat3(modelMatrix)*normal);vec3 p=position;
 #if MOD==1
 p.xy+=vec2(sin(uv.y*5.+uT*1.7)*.035,sin(uv.x*7.+uT*2.1)*.03*(1.-uv.y));p.z+=sin(uv.x*6.+uT*2.3)*.03;
 #elif MOD==2
 p*=1.+.055*sin(position.y*3.+uT*4.1)+.045*sin(position.x*4.-uT*3.3);
 #endif
 vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}
`;
export const F_EBRU = GENEL + EBRU + /* glsl */`
#if MOD==1
uniform vec4 uDg[4];
#endif
void main(){vec3 V=normalize(cameraPosition-vW);
 #if MOD==0 // yerde yayılan ebru (uR metre, uK yayılma 0-1, uB çözülme). uE: oynanış sınırı çizilsin mi
 vec2 m=(vU-.5)*2.12*uR;float r=length(m),an=atan(m.y,m.x);float n=g(vec3(m*.22/max(.35,uR*.16),uS)).r-.5,ke=uR*uK*(1.+n*.16*(1.-uE*uK));if(r>uR*1.05)discard;
 float ic=smoothstep(ke,ke-.05-.02*uR,r);vec2 q=m*mix(1.,.46,uE);float r1=length(q);q=dn(.9*exp(-r1*.55)+uT*.02)*q;vec4 e=ebru(q,uT*.55);
 // ortada hatip çiçeği: iç içe taç yapraklar
 float hr=uR*.19,ya=r/(hr*(1.+.22*cos(an*5.+uT*.12)));vec3 hc=mix(ES,EC,smoothstep(.27,.31,ya));hc=mix(hc,EB,smoothstep(.52,.55,ya));hc=mix(hc,ES,smoothstep(.62,.65,ya));hc=mix(hc,EK,smoothstep(.90,.94,ya));e.rgb=mix(hc,e.rgb,smoothstep(1.,1.05,ya));
 // su yüzeyi: gezinen yumuşak parıltı
 float su=g(vec3(m*.13+vec2(uT*.02,0.),uT*.03)).b,pr=smoothstep(.60,.86,su)*.22;vec3 c=e.rgb*(.80+.34*su)+pr;
 float cz=smoothstep(uB*1.15-.12,uB*1.15+.04,g(vec3(m*.30,uS+.6)).g*.8+.2*(1.-r/uR));
 float kn=smoothstep(.10,.0,abs(r-ke+.05))*.8;c=mix(c,EB,kn);float a=ic*cz*(uE>.5?.74:.90);
 float si=cizgi(r,uR-.05,.05)*uE*smoothstep(.85,1.,uK)*(1.-uB);c=mix(c,uTk,si);a=max(a,si);
 #elif MOD==1 // önündeki boya perdesi: ince akan katman; kendi gözünde (uE) ortası açıktır
 vec2 p=vec2(vP.x,vP.y);float x=abs(vU.x-.5)*2.,y=vU.y;float nk=g(vec3(vP.x*.35,vP.y*.35-uT*.05,uS)).r;float n2=g(vec3(vP.x*.9,vP.y*.9-uT*.16,uS+.5)).b-.5,ka=length(max(vec2(x-.52,abs(y-.5)*2.-.42)*vec2(1.,1.),0.))+n2*.34;float ken=smoothstep(.46,.34,ka)*smoothstep(1.,.96,x)*smoothstep(0.,.02,y)*smoothstep(1.,.98,y);
 vec2 it=vec2(0.);float hl=0.;for(int i=0;i<4;i++){vec4 d=uDg[i];if(d.z<0.||d.z>1.)continue;vec2 dv=p-d.xy;float l=length(dv);float dg=sin((l-d.z*1.9)*17.)*exp(-abs(l-d.z*1.7)*5.)*(1.-d.z);it+=dv/max(l,.05)*dg*.20;hl+=smoothstep(.10,.0,abs(l-d.z*1.5))*(1.-d.z)+smoothstep(.16*(1.-d.z),.0,l)*.8;}
 vec4 e=ebru(p*1.25+it+vec2(0.,uT*.16),uT*1.1);float ac=smoothstep(uK*1.25-.02,uK*1.25-.22,length(vec2(x,(y-.5)*1.5))*.8);
 float yo=smoothstep(.10,1.,length(vec2(x,(y-.55)*1.7)));float a=mix(.24+.30*yo+.20*e.a,.015+.50*yo*yo*yo+.10*e.a*yo,uE);a=max(a,hl*mix(.75,.45,uE));
 float cz=smoothstep(uB*1.2-.15,uB*1.2+.03,g(vec3(p*.40,uS+.3)).g*.75+.25*y);a*=ken*ac*cz;vec3 c=mix(e.rgb,EB,clamp(hl,0.,1.)*.75)*(.92+.2*nk);
 #elif MOD==2 // damla: parlak, dönen boya küresi
 vec3 q=normalize(vP);q.xz=dn(uT*1.3+q.y*1.6)*q.xz;q.xy=dn(.5)*q.xy;vec4 e=ebru(vec2(atan(q.z,q.x)*.75,q.y*1.6)*uR,uT*1.6);vec3 N=normalize(vN);float nv=clamp(dot(N,V),0.,1.),is=dot(N,normalize(vec3(.38,.80,.42)))*.5+.5;
 vec3 c=e.rgb*(.42+.75*is);c=mix(c,EB,pow(1.-nv,3.)*.45);vec3 H=normalize(V+normalize(vec3(.38,.80,.42)));c+=vec3(1.,.98,.92)*pow(clamp(dot(N,H),0.,1.),60.)*.9;float a=1.;
 #elif MOD==3 // alanın kenarında yükselen boya buğusu (uR metre): aşağıda dolgun, yukarıda iplik iplik
 float an=vU.x*6.28318*uR,yk=vU.y;vec2 p=vec2(an,yk*1.9-uT*.20);float n=g(vec3(cos(vU.x*6.28318)*uR*.13,sin(vU.x*6.28318)*uR*.13,yk*.25-uT*.035)).r,ip=g(vec3(cos(vU.x*6.28318)*uR*.33,sin(vU.x*6.28318)*uR*.33,yk*.12-uT*.05)).a;
 vec4 e=ebru(vec2(cos(vU.x*6.28318),sin(vU.x*6.28318))*uR*.8+vec2(yk*1.4,-uT*.12),uT*.5);float a=smoothstep(.12+n*.25,.0,yk)*.62+smoothstep(.62,.90,ip)*(1.-yk)*(1.-yk)*.55;a*=(gl_FrontFacing?1.:.7)*uK*(1.-uB);vec3 c=e.rgb;
 #elif MOD==4 // Sezgi lekesi: duvarın arkasından gelen, yayılıp sönen küçük boya lekesi
 vec2 m=(vU-.5)*2.;float r=length(m),n=g(vec3(m*.35,uS)).r-.5,ke=.80*uK*(1.+n*.55);vec4 e=ebru(m*1.1,uT*1.2);float a=smoothstep(ke,ke-.10,r)*.82;float dl=smoothstep(.05,.0,abs(r-uK*.98))*.55;vec3 c=mix(e.rgb,EB,smoothstep(.10,.0,abs(r-ke+.05)));c=mix(c,ES,dl*(1.-a));a=max(a,dl)*(1.-uB);
 #endif
 a*=uA;if(a<.004)discard;gl_FragColor=vec4(c*a,a);}
`;
// Boya kurdelesi: V_SERIT'in 24 noktalı yolu, opak
export const F_EBRUSERIT = 'varying vec2 vU;varying float vD;\n' + EBRU + /* glsl */`
void main(){float y=abs(vU.y*2.-1.),k=vU.x;vec4 e=ebru(vec2(k*3.4-uT*.7,vU.y*.62+uS*3.),uT*.8);float n=g(vec3(k*1.3-uT*.35,uS,.3)).r;float a=smoothstep(1.,.80,y+(n-.5)*.35)*smoothstep(1.,.90,k)*uA*(.35+.65*vD);vec3 c=mix(e.rgb,EB,smoothstep(.70,.95,y)*.6);if(a<.004)discard;gl_FragColor=vec4(c*a,a);}
`;
// Ekran: Gerçeklik Kırılması içindeki göz. Nişanın olduğu orta nokta yerinde kalır, kenara doğru görüntü sapmanın yönüne (uKirY) akar; kenarda tarak deseni
export const EKRAN_KIRIK = /* glsl */`
 if(uKir>.001){float s=smoothstep(.06,.85,r)*uKir;vec2 w=g(vec3(m*.15+vec2(uKirY*uT*.030,uT*.010),uT*.016)).rb-.5,w2=vec2(sin(vU.y*5.2+uT*.85),cos(vU.x*4.6-uT*.75));vec2 d=(w*.20+w2*.013+vec2(uKirY*.055,0.))*s;d+=(dn(uKirY*.22*s*(1.-.5*r))*m-m)*vec2(.5/asp,.5);
  vec2 b=vec2(.010+.012*w.x,.006*w2.y)*s;vec3 A=texture2D(uArka,clamp(vU+d+b,.002,.998)).rgb,B=texture2D(uArka,clamp(vU+d-b,.002,.998)).rgb;vec3 c=vec3(A.r*.8+B.r*.2,mix(A.g,B.g,.5),B.b*.8+A.b*.2);float l=dot(c,vec3(.3,.6,.1));c=mix(c,mix(EK,EB,l),.26*s);
  ust(o,c,smoothstep(0.,.12,uKir));vec4 e=ebru(m*vec2(1.5,1.5)+d*9.+vec2(-uKirY*uT*.10,0.),uT*.5);float v=smoothstep(.74,1.12,ken+w.y*.42+(r-.9)*.12);ust(o,e.rgb,v*.80*uKir);}
`;
