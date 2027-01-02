// Barrières de concert : autour de la scène, avec un couloir de sécurité vide, et autour de chaque totem planté dans le public.
import {CAT} from './data.js';
import {bord} from './bord.js';
const r2=v=>+v.toFixed(2),rad=Math.PI/180;
/* Une ligne de barrières de a à b ; le public est à gauche quand on va de a vers b vu de dessus (face pleine tournée vers lui) */
function ligne(mk,V,a,b,y0,nom,grp){const w=Math.hypot(b[0]-a[0],b[1]-a[1]);if(w<.9)return null;const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,y=V.sol(x,z,y0+.3);if(y==null||Math.abs(y-y0)>.5)return null;return mk('crash',[r2(x),+y.toFixed(3),r2(z)],{w:r2(w)},{name:nom,ry:+(Math.atan2(-(b[1]-a[1]),b[0]-a[0])/rad).toFixed(1),grp})}
/* Sol plat sous toute l'emprise */
export const plat=(V,x,z,y,hw,hd,tol=.12)=>[[0,0],[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1]].every(([i,j])=>{const s=V.sol(x+i*hw,z+j*hd,y+.3);return s!=null&&Math.abs(s-y)<tol});
/* Carré de barrières autour d'un totem */
export function anneau(mk,V,x,y,z,hw,hd,nom,grp){const P=[[x-hw,z+hd],[x+hw,z+hd],[x+hw,z-hd],[x-hw,z-hd]];return P.map((p,i)=>ligne(mk,V,p,P[(i+1)%4],y,`Barrières ${nom} ${i+1}`,grp)).filter(Boolean)}
/* Tour de scène : devant, sur les côtés et derrière quand il y a la place, en contournant une avancée */
export function autour(mk,V,uid,objs=[]){const m=V.v.m,B=bord(m),hw=m.stageW/2,big=!!m.bowl&&!m.bowl.nw&&m.bowl.sh!=='fan',y=V.fy,g=uid(),o=[],add=(a,b,n)=>{const l=ligne(mk,V,a,b,y,n,g);if(l)o.push(l)},rang=Math.min(...V.seats.filter(s=>!s.hid&&s.z>(B.rond?-9:.5)&&Math.abs(s.x)<hw*(B.rond?.9:.6)).map(s=>B.d(s.x,s.z)).filter(d=>d>.5)),
  /* subs et tours posés devant la scène : la ligne passe derrière eux, jambes de force comprises */
  dv=Math.max(0,...objs.filter(q=>{const c=CAT[q.k];return(['sub','spk'].includes(c.t)||c.vert)&&!q.parent&&Math.abs(q.p[1]-y)<.3&&Math.abs(q.p[0])<hw+2}).map(q=>{const d=B.d(q.p[0],q.p[2]);return d>.1&&d<2.4?d+(CAT[q.k].d||CAT[q.k].w||.6)/2+.66:0})),z=r2(Math.min(3.4,Math.max(1.5,Math.min(big?2.4:2,rang-.45),dv)));
  /* Largeur : jusqu'aux murs dans un théâtre, deux mètres de plus que la scène dans une aréna */
  /* bord arrondi : on longe la courbe jusqu'au premier obstacle, car tirer tout droit buterait sur les gradins */
  const longe=c=>{let x=0;while(x<hw+2){const n=Math.min(hw+2,x+.5),p=[c*x,y+.7,B.z(x,z)],q=[c*(n-x),0,B.z(n,z)-p[2]],l=Math.hypot(...q),f=V.loin(p,q.map(v=>v/l),l+.15);if(f<l+.15)return x+Math.max(0,f-.15)*(n-x)/l;x=n}return x};
  const X=big?hw+2:B.rond?Math.min(longe(1),longe(-1)):Math.min(hw+2,V.loin([0,y+.7,z],[1,0,0])-.15,V.loin([0,y+.7,z],[-1,0,0])-.15);
  /* Devant : la ligne suit le bord, arrondi compris, par tronçons de deux barrières ; un mètre quand la courbe est serrée */
  const front=(a,b,n)=>{const P=B.ligne(a,b,z,B.R>15?2:1);P.slice(1).forEach((p,i)=>add(P[i],p,P.length>2?n+' '+(i+1):n))};
  /* Avancée dans le public : praticables qui dépassent devant la scène */
  const A=objs.filter(q=>CAT[q.k].f==='riser'&&q.p[2]+q.prm.d/2>z&&Math.abs(q.p[0])<1).sort((a,b)=>a.p[2]-b.p[2]);
  /* Scène ronde : un cercle de barrières, avec un passage de service de 3 m au lointain */
  if(m.rond&&!A.length){const R=m.apronR,q=R+z,n=Math.max(12,Math.round(2*Math.PI*q/2)),a0=Math.asin(Math.min(1,1.5/q)),T=i=>{const a=Math.PI-a0-i/n*2*(Math.PI-a0);return[q*Math.sin(a),-R+q*Math.cos(a)]};for(let i=0;i<n;i++)add(T(i+1),T(i),'Barrières devant la scène '+(i+1));return o}
  if(!A.length)front(-X,X,'Barrières devant la scène');
  else{const c=1.1,P=[];A.forEach((q,i)=>{const w=q.prm.w/2+c,z0=i?q.p[2]-q.prm.d/2-c:r2(B.z(w,z)),z1=q.p[2]+q.prm.d/2+(i<A.length-1&&A[i+1].prm.w>q.prm.w?-c:c);P.push([w,z0],[w,z1])});for(let i=2;i<P.length;i+=2)if(P[i][0]<P[i-1][0])P[i][1]=P[i-1][1];else P[i-1][1]=P[i][1];
    front(P[0][0],X,'Barrières devant la scène, cour');front(-X,-P[0][0],'Barrières devant la scène, jardin');for(let i=0;i<P.length-1;i++){add(P[i+1],P[i],'Barrières de l’avancée, cour '+(i+1));add([-P[i][0],P[i][1]],[-P[i+1][0],P[i+1][1]],'Barrières de l’avancée, jardin '+(i+1))}const L=P.at(-1);add([-L[0],L[1]],[L[0],L[1]],'Barrières au bout de l’avancée')}
  if(big){const zb=r2(m.backZ-1.8),fond=V.sol(0,zb,y+.3),z1=r2(fond!=null&&Math.abs(fond-y)<.3&&V.loin([0,y+.6,zb+1],[0,0,-1])>2?zb:m.backZ);add([X,z],[X,z1],'Barrières côté cour');add([-X,z1],[-X,z],'Barrières côté jardin');/* passage de service de 3 m au lointain */if(z1===zb){add([X,zb],[1.5,zb],'Barrières au lointain, cour');add([-1.5,zb],[-X,zb],'Barrières au lointain, jardin')}}
  return o}
/* Places à vider : sous une barrière, ou entre une barrière et ce qu'elle protège (scène, avancée, totem) */
export function couloirs(V,objs){const m=V.v.m,E=bord(m),F=m.frameZ||0,B=objs.filter(o=>o.k==='crash'&&!o.tr).map(o=>{const a=(o.r[1]||0)*rad,c=Math.cos(a),s=Math.sin(a);return{o,x:o.p[0],z:o.p[2],y:o.p[1],c,s,h:o.prm.w/2}});if(!B.length)return null;
  const T=objs.filter(o=>CAT[o.k].vert&&o.p[2]>F+1).map(o=>({x0:o.p[0]-.2,x1:o.p[0]+.2,z0:o.p[2]-.2,z1:o.p[2]+.2,B:[]})),S=[{x0:-m.stageW/2,x1:m.stageW/2,z0:m.backZ,z1:0,nez:1,B:[]},...objs.filter(o=>CAT[o.k].f==='riser'&&o.p[2]>0).map(o=>({x0:o.p[0]-o.prm.w/2,x1:o.p[0]+o.prm.w/2,z0:o.p[2]-o.prm.d/2,z1:o.p[2]+o.prm.d/2,B:[]}))],pres=(q,x,z)=>{const a=Math.max(q.x0,Math.min(q.x1,x));return[a,Math.max(q.z0,Math.min(q.nez?E.z(a):q.z1,z))]};
  const loin=(q,b)=>{const[a,c]=pres(q,b.x,b.z);return Math.hypot(a-b.x,c-b.z)};for(const b of B){const t=T.filter(q=>loin(q,b)<4&&b.h<4);if(t.length)t.forEach(q=>q.B.push(b));else S.forEach(q=>q.B.push(b))}
  const coupe=(L,x,z,dx,dz,y)=>L.some(b=>{if(Math.abs(b.y-y)>1)return false;/* repère de la barrière : u le long, v vers le public */const u=(x-b.x)*b.c-(z-b.z)*b.s,v=(x-b.x)*b.s+(z-b.z)*b.c;if(!dx&&!dz&&Math.abs(v)<.55&&Math.abs(u)<b.h+.2)return true;if(!dx&&!dz)return false;const du=dx*b.c-dz*b.s,dv=dx*b.s+dz*b.c;if(Math.abs(dv)<1e-6)return false;const t=-v/dv;return t>0&&t<1&&Math.abs(u+du*t)<b.h+.35});
  /* De la place vers ce qui est protégé : si aucune barrière n'est franchie, la place est du mauvais côté */
  const sous=(L,s)=>coupe(L,s.x,s.z,0,0,s.y),y0=B[0].y;
  return s=>{for(const q of T){if(!q.B.length)continue;const[a,c]=pres(q,s.x,s.z),l=Math.hypot(s.x-a,s.z-c);if(l<3.4&&Math.abs(s.y-q.B[0].y)<.6&&!coupe(q.B,s.x,s.z,a-s.x,c-s.z,s.y))return true;if(l<4.5&&sous(q.B,s))return true}
    if(!S[0].B.length||Math.abs(s.y-y0)>.6)return false;if(sous(S[0].B,s))return true;let b=null,m=4.5;for(const q of S){const[a,c]=pres(q,s.x,s.z),l=Math.hypot(s.x-a,s.z-c);if(l<m){m=l;b=[a,c]}}return!!b&&!coupe(S[0].B,s.x,s.z,b[0]-s.x,b[1]-s.z,s.y)}}
