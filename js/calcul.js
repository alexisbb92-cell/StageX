// Simulation sonore complète, calculée à part (fil séparé) : phase, retards, polarité, réflexions du premier ordre, masques et champ réverbéré.
// Modèle : chaque boîte est une source ponctuelle directive. Sous 250 Hz, toutes les enceintes s'additionnent en phase. Au-dessus, chaque enceinte s'additionne en phase avec elle-même, et en énergie avec les autres.
const C=343,rad=Math.PI/180;
export const FB=[63,125,250,500,1000,2000,4000,8000];
const AIR=[.0001,.0003,.0011,.0028,.005,.009,.0229,.0766],MASQ=[3,5,7,9,12,15,19,23],F5=[.76,.87,1,1.15,1.32];
const dir=(c,H,h,v,f)=>{if(c.t==='sub')return 1;const Hf=Math.min(360,Math.max(H,25400/(f*c.w)));let d=-6*(h/(Hf/2))**2,s=1;if(c.t==='array'){const u=Math.PI*c.h*f/C*Math.sin(v*rad);s=Math.abs(u)<1e-4?1:Math.sin(u)/u}else{const Vf=Math.min(360,Math.max(c.V,25400/(f*c.h)));d-=6*(v/(Vf/2))**2}return s*10**(Math.max(d,-24)/20)};
/* Pression complexe d'une enceinte en un point */
function pres(g,x,y,z,f,o){let re=0,im=0;const w=2*Math.PI*f/C,c=g.c,wd=2*Math.PI*f*g.dl;for(const s of g.el){const dx=x-s.p[0],dy=y-s.p[1],dz=z-s.p[2],r=Math.max(.5,Math.hypot(dx,dy,dz));let a=1/r;if(c.t!=='sub'){const lx=dx*s.x[0]+dz*s.x[2],ly=dx*s.y[0]+dy*s.y[1]+dz*s.y[2],lz=dx*s.z[0]+dy*s.z[1]+dz*s.z[2];a*=dir(c,g.H,Math.atan2(lx,lz)/rad,Math.atan2(ly,Math.hypot(lx,lz))/rad,f)}const t=w*r+wd;re+=a*Math.cos(t);im-=a*Math.sin(t)}o[0]=re*g.po;o[1]=im*g.po}
/* J : sources g, points P (x,y,z), masques hid [point × source], parois pl, absorption ab, réverbération rv et rt par bande */
export function simuler(J){const n=J.P.length/3,G=J.g,ng=G.length,tot=new Float32Array(n*8),dr=new Float32Array(n*8),o=[0,0],oc=G.map(g=>FB.map(f=>f>=g.c.f[0]*.85&&f<=g.c.f[1]*1.3)),am=G.map(g=>FB.map((f,b)=>10**((g.L+(g.eq?.[f]||0))/20)));
  for(let i=0;i<n;i++){const x=J.P[i*3],y=J.P[i*3+1],z=J.P[i*3+2];let dm=1e9;const ds=G.map(g=>{const p=g.el[g.el.length>>1].p,d=Math.hypot(x-p[0],y-p[1],z-p[2]);if(g.c.t!=='sub')dm=Math.min(dm,d);return d});if(dm>1e8)dm=Math.min(30,...ds);
    for(let b=0;b<8;b++){const f0=FB[b];let e=0;for(let k=0;k<5;k++){const f=f0*F5[k];let R=0,I=0;for(let j=0;j<ng;j++){if(!oc[j][b])continue;pres(G[j],x,y,z,f,o);const q=am[j][b]*10**(-(ds[j]*AIR[b]+(J.hid[i*ng+j]?MASQ[b]:0))/20);if(f0<=250){R+=o[0]*q;I+=o[1]*q}else e+=(o[0]*o[0]+o[1]*o[1])*q*q}e+=R*R+I*I}e/=5;let rf=0;
      for(const pl of J.pl){const Q=[x,y,z];Q[pl.n]=2*pl.at-Q[pl.n];for(let j=0;j<ng;j++){if(!oc[j][b])continue;pres(G[j],...Q,f0,o);const d=G[j].el[G[j].el.length>>1].p,l=Math.hypot(Q[0]-d[0],Q[1]-d[1],Q[2]-d[2]);rf+=(1-J.ab[b])*(o[0]*o[0]+o[1]*o[1])*(am[j][b]*10**(-l*AIR[b]/20))**2}}
      const rv=J.rv[b]>-90?10**((J.rv[b]-.174*Math.min(60,dm)/J.rt[b])/10):0;dr[i*8+b]=10*Math.log10(e+1e-12);tot[i*8+b]=10*Math.log10(e+rf+rv+1e-12)}}
  return{tot,dr}}
/* Fil séparé : l'affichage reste fluide pendant le calcul */
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=e=>{const{id,J}=e.data,r=simuler(J);self.postMessage({id,...r},[r.tot.buffer,r.dr.buffer])};
