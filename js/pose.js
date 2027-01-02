// Place de la scène dans un stade ou une aréna. Tout le projet est calé sur la scène (z = 0 au nez) : on déplace donc la salle autour d'elle, et le matériel reste en place.
// Repère de la salle : x vers la cour, z vers le fond opposé à la scène d'origine. p.x, p.z = centre de la scène ; p.r = direction du public, en degrés ; p.tour = public sur 360°.
const rad=Math.PI/180,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),r2=v=>+v.toFixed(2);
export const posable=v=>!!v?.m?.bowl&&!v.m.bowl.nw&&v.m.bowl.sh!=='fan';
export const poseDef=v=>({x:0,z:v.m.backZ/2,r:0,tour:0,rond:0,w:v.m.stageW,p:-v.m.backZ});
const n180=a=>((a+180)%360+360)%360-180;
/* Valeurs propres, ou null quand la scène est à sa place d'origine */
export function cleanPose(v,q){if(!posable(v)||!q||typeof q!=='object')return null;const d=poseDef(v),w=v.m.bowl,N=(k,a,b)=>{const x=+q[k];return r2(cl(q[k]!=null&&Number.isFinite(x)?x:d[k],a,b))};
  const p={x:N('x',-w.a,w.a),z:N('z',Math.max(w.cz-w.b,w.wall!=null?w.wall+2:-1e9),w.cz+w.b),r:r2(n180(N('r',-720,720))),tour:q.tour?1:0,rond:q.rond?1:0,w:N('w',4,90),p:N('p',4,60)};if(p.rond)p.p=p.w;
  return Object.keys(d).every(k=>Math.abs(p[k]-d[k])<.006)?null:p}
/* Salle → scène, et retour */
export const versScene=(P,X,Z)=>{const a=X-P.x,b=Z-P.z;return[a*P.c-b*P.s,a*P.s+b*P.c+P.k]};
export const versSalle=(P,x,z)=>{const b=z-P.k;return[x*P.c+b*P.s+P.x,-x*P.s+b*P.c+P.z]};
export const repere=p=>({x:p.x,z:p.z,c:Math.cos(p.r*rad),s:Math.sin(p.r*rad),r:p.r,k:-p.p/2});
/* Distance au bord du plateau, dans le repère de la scène */
export const auPlateau=(m,x,z)=>m.rond?Math.hypot(x,z+m.apronR)-m.apronR:Math.max(Math.abs(x)-m.stageW/2,z,m.backZ-z);
const dans=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
export const dansAire=(m,loop,x,z)=>dans(loop(m.bowl,m.bowl.rings[0].off-.6),x,z);
/* Modèle de salle avec la scène placée */
export function poser(v,q,loop){const p=cleanPose(v,q);if(!p)return v;const m=JSON.parse(JSON.stringify(v.m)),w=m.bowl,L0=m.hallBack-Math.max(m.backZ,-m.hallBack),W0=m.hallW;
  m.stageW=m.frameW=p.w;m.backZ=-p.p;if(p.rond){m.rond=1;m.apronR=p.w/2}
  w.pose={...repere(p),tour:p.tour};m.vol=[W0,L0];
  const e=Math.max(...w.rings.map(r=>r.off+r.n*r.st))+(w.back||2),O=loop(w,e),X=O.map(a=>a[0]),Z=O.map(a=>a[1]);m.xA=r2(Math.min(...X));m.xB=r2(Math.max(...X));m.hallW=r2(2*Math.max(-m.xA,m.xB));m.hallBack=r2(Math.max(...Z));m.zMin=r2(Math.min(...Z));
  m.vc=versScene(w.pose,0,w.cz).map(r2);const I=loop(w,w.rings[0].off-.6);let zE=0;while(zE<200&&dans(I,0,zE+.5))zE+=.5;m.zE=zE;
  const f=m.foh;m.foh=[0,f[1],r2(Math.min(f[2],Math.max(7,zE*.55)))];
  /* Part du contour de scène qui mord sur les tribunes */
  const C=[];for(let i=0;i<48;i++){const t=i/48*2*Math.PI;if(p.rond)C.push([p.w/2*Math.sin(t),-p.w/2+p.w/2*Math.cos(t)]);else{const k=1/Math.max(Math.abs(Math.sin(t)),Math.abs(Math.cos(t)));C.push([p.w/2*Math.sin(t)*k,-p.p/2+p.p/2*Math.cos(t)*k])}}m.mord=C.filter(a=>!dans(I,a[0],a[1])).length/48;
  return{...v,m,pose:p}}
/* Places de l'aire centrale autour de la scène placée : même densité que le modèle d'origine */
export function aire(m,loop,fl,fy){const w=m.bowl,kf=Math.max(1,Math.ceil(fl.seats/(fl.stand?3000:2600))),A=fl.w*fl.depth,I=loop(w,w.rings[0].off-1.2),F=m.foh,tour=w.pose.tour,out=[],d0=Math.max(2.5,fl.d0),hw=m.stageW/2,dp=-m.backZ,ok=(x,z)=>dans(I,x,z)&&Math.hypot(x-F[0],(z-F[2])*.8)>4,put=(x,z,ry,s)=>{if(ok(x,z))out.push({x:r2(x),y:fy,z:r2(z),ry,zone:fl.name,st:fl.stand,k:kf,w:Math.min(s*.92,kf*.5)})};
  const M=Math.hypot(m.hallW,m.hallBack-m.zMin);
  if(fl.stand){const s=Math.sqrt(A*kf/fl.seats);for(let z=Math.ceil(m.zMin/s)*s;z<m.hallBack;z+=s)for(let x=-Math.floor(m.hallW/2/s)*s;x<=m.hallW/2;x+=s){const d=tour?auPlateau(m,x,z):z;if(d<d0||!tour&&Math.abs(x)>hw+6+z)continue;put(x,z,0,s)}return out}
  const s=kf*.55,rs=Math.max(.85,A/fl.seats/.55);
  if(tour&&m.rond){const R=m.apronR;for(let d=d0;d<M;d+=rs){const r=R+d,n=Math.floor(2*Math.PI*r/s);for(let i=0;i<n;i++){const a=i/n*2*Math.PI;if(Math.abs(((a/(Math.PI/4))%1+1)%1-.5)>.5-.7/r)continue;/* huit allées */put(r*Math.sin(a),-R+r*Math.cos(a),a,s)}}return out}
  /* Quatre blocs, un par côté, séparés par des allées en diagonale */
  for(const[k,h]of tour?[[0,hw],[1,dp/2],[2,hw],[3,dp/2]]:[[0,hw]])for(let d=d0;d<M;d+=rs){const U=h+d-(tour?1:-6);for(let u=-Math.floor(U/s)*s;u<=U;u+=s)put(...[[u,d],[hw+d,-dp/2-u],[-u,-dp-d],[-hw-d,-dp/2+u]][k],[0,Math.PI/2,Math.PI,-Math.PI/2][k],s)}
  return out}
/* Abscisse z où un anneau coupe l'axe de la scène (coupe longitudinale) */
export function axeZ(w,off,s,loop){if(!w.pose)return w.cz+s*(w.b+off);const P=loop(w,off),L=[];for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]];if((a[0]<=0)!==(b[0]<=0))L.push(a[1]+(b[1]-a[1])*(0-a[0])/(b[0]-a[0]))}return L.length?(s>0?Math.max(...L):Math.min(...L)):w.cz}
/* Positions prêtes, adaptées aux cotes de la salle */
export function modeles(v){const d=poseDef(v),w=v.m.bowl,c=Math.min(w.a*.75,d.w,28),zc=w.wall!=null?(Math.max(w.cz-w.b,w.wall)+w.cz+w.b)/2:w.cz;c;const q=Math.round(c/2)*2;
  return[['fond','D’origine',d],['c360','Au centre, 360°',{...d,x:0,z:zc,r:0,tour:1,w:q,p:q}],['rond','Ronde, 360°',{...d,x:0,z:zc,r:0,tour:1,rond:1,w:q,p:q}],['cote','Côté long',{...d,w:Math.min(d.w,w.b*1.1),x:r2(-(w.a-d.p/2-1)),z:zc,r:90}],['bout','Bout opposé',{...d,z:r2(w.cz+w.b-d.p/2+(d.z-d.p/2-(w.cz-w.b))*-1),r:180}]]}

/* Scène centrale : place d'un élément vue depuis le côté qu'il sert (o.prm.sec, en degrés), ramenée au repère d'une scène frontale */
export function vuCote(o,m){const k=o.prm?.sec;if(k==null)return o.p;const a=k*rad,C=Math.cos(a),S=Math.sin(a),x=o.p[0],z=o.p[2]-m.backZ/2;return[x*C-z*S,o.p[1],x*S+z*C-(Math.abs(S)>.7?m.stageW:-m.backZ)/2]}
export function duCote(k,m,x,z){const a=(k||0)*rad,C=Math.cos(a),S=Math.sin(a),e=(Math.abs(S)>.7?m.stageW:-m.backZ)/2;return[x*C+(z+e)*S,m.backZ/2-x*S+(z+e)*C]}
