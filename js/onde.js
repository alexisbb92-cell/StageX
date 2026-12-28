// Propagation du son en 3D : le champ sonore est calculé point par point dans la carte graphique, sur un plan horizontal et un plan vertical.
import * as T from 'three';
const FR=`precision highp float;varying vec3 vW;uniform sampler2D tS;uniform int nS;uniform float f,t,md,mn,mx,al;const float C=343.;
vec4 S(int i,int k){return texelFetch(tS,ivec2(k,i),0);}
vec3 pal(float x){x=clamp(x,0.,1.);vec3 a=vec3(.07,.11,.35),b=vec3(.1,.5,.85),c=vec3(.18,.72,.42),d=vec3(.95,.82,.25),e=vec3(.93,.45,.15),g=vec3(.85,.15,.2);x*=5.;return x<1.?mix(a,b,x):x<2.?mix(b,c,x-1.):x<3.?mix(c,d,x-2.):x<4.?mix(d,e,x-3.):mix(e,g,x-4.);}
void main(){float re=0.,im=0.,en=0.,fr=0.,w=6.2831853*f;vec3 col;for(int i=0;i<nS;i++){vec4 p=S(i,0),x=S(i,1),y=S(i,2),z=S(i,3),q=S(i,4);if(f<q.x||f>q.y)continue;vec3 d=vW-p.xyz;float r=max(length(d),.5),a=p.w/r;if(q.z<.5){float lx=dot(d,x.xyz),ly=dot(d,y.xyz),lz=dot(d,z.xyz),h=degrees(atan(lx,lz)),v=degrees(atan(ly,length(vec2(lx,lz)))),Hf=min(360.,max(x.w,25400./(f*q.w))),dB=-6.*pow(h/(Hf*.5),2.);if(y.w<0.){float uu=3.14159*z.w*f/C*sin(radians(v));a*=abs(uu)<1e-3?1.:abs(sin(uu)/uu);}else{float Vf=min(360.,max(y.w,25400./(f*z.w)));dB-=6.*pow(v/(Vf*.5),2.);}a*=pow(10.,max(dB,-24.)/20.);}
 vec4 u=S(i,5);float ph=w*(r/C+u.x);re+=a*u.y*cos(ph);im-=a*u.y*sin(ph);float s=r-C*(t-u.x);fr+=a*r*.0+a*exp(-s*s*(q.z>.5?1.2:5.));}
 float L=20.*log(max(1e-6,length(vec2(re,im))))/2.302585;float A=al;if(md<.5){col=pal((L-mn)/(mx-mn));A*=.82;}
 else if(md<1.5){float v=re*cos(w*t*.02)-im*sin(w*t*.02);float k=v/max(length(vec2(re,im)),1e-6),g=smoothstep(mn,mx,L);col=mix(vec3(.12,.4,.95),vec3(1.,.45,.12),k*.5+.5)*(.35+.9*g);A*=clamp(abs(k),0.,1.)*(.2+.75*g);}
 else{float g=clamp((20.*log(max(1e-6,fr))/2.302585-mn)/(mx-mn),0.,1.);col=pal(.25+.75*g);A*=smoothstep(.02,.5,g);}
 gl_FragColor=vec4(col,A);}`;
export function makeOnde(scene){let tS=null,G=null;const U={tS:{value:null},nS:{value:0},f:{value:63},t:{value:0},md:{value:2},mn:{value:70},mx:{value:115},al:{value:.9}},M=new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:FR,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,glslVersion:null});
  const O={on:0,md:2,f:63,h:1,v:1,x:0,vit:12,t:0,fin:.4,groupe:null,
    /* Sources : position et niveau, axes, angles, bande utile, retard et polarité */
    sources(gs){const L=[];for(const g of gs)for(const e of g.el){const s=g.c;L.push([...e.p,10**((g.L+(g.eq?.[O.f]||0))/20),...e.x,g.H,...e.y,s.t==='array'?-1:s.V,...e.z,s.h,s.f[0]*.85,s.f[1]*1.3,s.t==='sub'?1:0,s.w,g.dl,g.po,0,0])}const l=L.slice(0,400),d=new Float32Array(Math.max(1,l.length)*24);l.forEach((x,i)=>d.set(x,i*24));tS?.dispose();tS=new T.DataTexture(d,6,Math.max(1,l.length),T.RGBAFormat,T.FloatType);tS.needsUpdate=true;U.tS.value=tS;U.nS.value=l.length;O.n=l.length},
    montre(V,y){O.cache();const m=V.v.m,z0=m.backZ,z1=m.hallBack,W=m.hallW,H=Math.min(m.ceilH,m.open?40:m.ceilH)-V.fy;G=new T.Group();G.name='Onde';if(O.h){const a=new T.Mesh(new T.PlaneGeometry(W,z1-z0),M);a.rotation.x=-Math.PI/2;a.position.set(0,y,(z0+z1)/2);G.add(a)}if(O.v){const a=new T.Mesh(new T.PlaneGeometry(z1-z0,H),M);a.rotation.y=Math.PI/2;a.position.set(O.x,V.fy+H/2,(z0+z1)/2);G.add(a)}G.traverse(o=>{o.renderOrder=6;o.raycast=()=>{};o.frustumCulled=false});scene.add(G);O.fin=Math.hypot(z1-z0,W/2)/343+.05},
    cache(){if(G){scene.remove(G);G.traverse(o=>o.geometry?.dispose());G=null}},
    regle(){U.f.value=O.f;U.md.value=O.md},
    echelle(a,b){U.mn.value=a;U.mx.value=b},
    pas(dt){if(!G)return false;if(O.md===0||O.pause)return false;O.t+=O.md===2?dt/O.vit:dt;if(O.md===2&&O.t>O.fin)O.t=0;U.t.value=O.t;return true},get vu(){return!!G},get G(){return G}};return O}
