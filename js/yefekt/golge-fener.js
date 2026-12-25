// FENER'in gölgelendiricileri: ışın şeridi (iki dünya noktası arasında, hep kameraya döner) ve merceğin yerdeki ışık yelpazesi.
export const V_FENERISIN = /* glsl */`
uniform vec3 uP0,uP1; varying vec2 vQ; varying float vL,vD; varying vec3 vW;
void main(){float t=position.y+.5;vec3 d=uP1-uP0;float L=max(length(d),1e-3);d/=L;vec3 p=mix(uP0,uP1,t);vec3 k=cross(d,cameraPosition-p);k/=max(length(k),1e-4); // uR, uE: baştaki ve uçtaki yarı en (m)
 p+=k*position.x*2.*mix(uR,uE,t);vQ=vec2(position.x*2.,t);vL=t*L;vW=p;vD=distance(p,cameraPosition);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
`;
// uK: çekirdeğin inceliği · uB: uca doğru sönme 0-1 · hiçbir terim hızlı yanıp sönmez, yalnız ışıktaki toz akar
export const F_FENERISIN = /* glsl */`
varying vec2 vQ; varying float vL,vD; varying vec3 vW;
void main(){float x=abs(vQ.x),n=g(vec3(vL*.30-uT*.9,vQ.x*.35+uS,uT*.12)).r,t=g(vW*.8+vec3(uS,-uT*.10,0.)).g;
 float c=exp(-x*x*uK*uK)*smoothstep(1.,.45,x),h=pow(max(0.,1.-x),2.);float a=(c+h*(.20+.55*n*t))*uA*mix(1.,pow(1.-vQ.y,1.3)*smoothstep(1.,.75,vQ.y),uB)*smoothstep(.15,1.3,vD)*smoothstep(0.,.25,vL+.05);
 vec3 r=mix(uC2,uC3*1.25,clamp(c*1.1,0.,1.));gl_FragColor=vec4(r*a,min(1.,a)*.55);}
`;
export const F_FENERYER = /* glsl */`
varying vec3 vP,vW,vN; varying vec2 vU;
void main(){vec2 p=vP.xz*2.;float r=length(p),q=abs(atan(p.x,-p.y));float e=smoothstep(uE,uE-.07,q)*smoothstep(1.,.75,r);
 float k=cizgi(q,uE-.02,.012)*smoothstep(1.,.5,r),b=.5+.5*sin(r*26.-uT*1.6),n=g(vec3(vW.xz*.4,uT*.05)).g;
 float a=(e*(.20+.10*b)*(1.-r*.75)*(.6+.6*n)+k*.55+e*uB*.5*(1.-r))*uA*smoothstep(.02,.10,r);gl_FragColor=vec4(mix(uC2,uC3,.35+.4*uB)*a,a*.5);}
`;
