// Tracés au sol : lignes, angles, arcs, courbes libres et formes fermées. Géométrie pure, en mètres, dans le repère de la scène.
// Un point = [x, z, b] ; b = courbure du segment qui part de ce point (tangente du quart de l'angle, 0 = droit). ls = courbe lissée, f = forme fermée.
const H=Math.hypot,TAU=Math.PI*2;
export const r3=v=>+v.toFixed(3);
export const nbSeg=t=>Math.max(0,t.pts.length-(t.f?0:1));
export const bout=(t,i)=>[t.pts[i],t.pts[(i+1)%t.pts.length]];
/* Arc d'un segment courbé : centre, rayon, angle de départ et ouverture signée */
export function arc(a,b,k){const L=H(b[0]-a[0],b[1]-a[1]);if(!k||L<1e-6)return null;const th=4*Math.atan(k),R=L/2/Math.sin(Math.abs(th)/2),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,d=R*Math.cos(Math.abs(th)/2)*Math.sign(k),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,c=[mx+nx*d,mz+nz*d],a0=Math.atan2(a[1]-c[1],a[0]-c[0]);return{c,R,a0,th}}
/* Milieu d'un segment, sur la courbe s'il y en a une */
export function milieu(a,b,k){const A=arc(a,b,k);if(!A)return[(a[0]+b[0])/2,(a[1]+b[1])/2];const t=A.a0+A.th/2;return[A.c[0]+A.R*Math.cos(t),A.c[1]+A.R*Math.sin(t)]}
/* Courbure pour que le segment passe par le point m (projeté sur la médiatrice) */
export function courbePar(a,b,m){const L=H(b[0]-a[0],b[1]-a[1]);if(L<1e-6)return 0;const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,s=(m[0]-(a[0]+b[0])/2)*nx+(m[1]-(a[1]+b[1])/2)*nz,k=-s/(L/2);return Math.abs(s)<.06?0:+Math.max(-4,Math.min(4,k)).toFixed(4)}
/* Ligne dépliée, avec l'indice du segment d'origine */
export function deplie(t,pas=.25){const n=nbSeg(t),P=[];if(!t.pts.length)return P;if(t.ls&&t.pts.length>2){const Q=t.pts,N=Q.length,g=i=>t.f?Q[(i+N)%N]:Q[Math.max(0,Math.min(N-1,i))];for(let i=0;i<n;i++){const[p0,p1,p2,p3]=[g(i-1),g(i),g(i+1),g(i+2)],m=Math.max(2,Math.min(60,Math.ceil(H(p2[0]-p1[0],p2[1]-p1[1])/pas)));
      /* Catmull-Rom centripète : pas de boucle dans les virages serrés */const d=(a,b)=>Math.max(1e-4,Math.sqrt(H(a[0]-b[0],a[1]-b[1]))),t0=0,t1=d(p0,p1),t2=t1+d(p1,p2),t3=t2+d(p2,p3);for(let j=0;j<m;j++){const u=t1+(t2-t1)*j/m,L=(a,b,x,y)=>[0,1].map(k=>a[k]*(y-u)/(y-x)+b[k]*(u-x)/(y-x)),A1=L(p0,p1,t0,t1),A2=L(p1,p2,t1,t2),A3=L(p2,p3,t2,t3),B1=L(A1,A2,t0,t2),B2=L(A2,A3,t1,t3),C=L(B1,B2,t1,t2);P.push([C[0],C[1],i])}}}
  else for(let i=0;i<n;i++){const[a,b]=bout(t,i),A=arc(a,b,a[2]);if(!A){P.push([a[0],a[1],i]);continue}const m=Math.max(2,Math.ceil(Math.abs(A.th)*A.R/pas),Math.ceil(Math.abs(A.th)/.2));for(let j=0;j<m;j++){const q=A.a0+A.th*j/m;P.push([A.c[0]+A.R*Math.cos(q),A.c[1]+A.R*Math.sin(q),i])}}
  const e=t.f?t.pts[0]:t.pts.at(-1);P.push([e[0],e[1],Math.max(0,n-1)]);return P}
export const longueur=P=>{let l=0;for(let i=1;i<P.length;i++)l+=H(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return l};
export const aire=P=>{let s=0;for(let i=0,n=P.length;i<n;i++){const a=P[i],b=P[(i+1)%n];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s)/2};
export const dansP=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
export const distSeg=(a,b,x,z)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l)):0;return H(x-a[0]-t*dx,z-a[1]-t*dz)};
export const distL=(P,x,z)=>{let d=1e9,k=0;for(let i=1;i<P.length;i++){const q=distSeg(P[i-1],P[i],x,z);if(q<d){d=q;k=P[i-1][2]??i-1}}return{d,i:k}};
export const centre=P=>{const X=P.map(p=>p[0]),Z=P.map(p=>p[1]);return[(Math.min(...X)+Math.max(...X))/2,(Math.min(...Z)+Math.max(...Z))/2]};
export const boite=P=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}return[a,b,c,d]};
/* Dessin à main levée : on ne garde que les points utiles */
export function simplifie(P,e=.15){if(P.length<3)return P;const K=new Uint8Array(P.length);K[0]=K[P.length-1]=1;const S=[[0,P.length-1]];while(S.length){const[a,b]=S.pop();let m=0,k=0;for(let i=a+1;i<b;i++){const d=distSeg(P[a],P[b],P[i][0],P[i][1]);if(d>m){m=d;k=i}}if(m>e){K[k]=1;S.push([a,k],[k,b])}}return P.filter((_,i)=>K[i])}
export const bouge=(t,dx,dz)=>{for(const p of t.pts){p[0]=r3(p[0]+dx);p[1]=r3(p[1]+dz)}if(t.fo)t.fo=[r3(t.fo[0]+dx),r3(t.fo[1]+dz)]};
/* Rotation de a radians autour de c, même sens que les objets 3D */
export const tourne=(t,c,a)=>{const C=Math.cos(a),S=Math.sin(a),f=p=>{const x=p[0]-c[0],z=p[1]-c[1];p[0]=r3(c[0]+x*C+z*S);p[1]=r3(c[1]-x*S+z*C)};t.pts.forEach(f);if(t.fo)f(t.fo)};
export const echelle=(t,c,k,kz=k,a=0)=>{const C=Math.cos(a),S=Math.sin(a);for(const p of t.pts){const x=p[0]-c[0],z=p[1]-c[1],u=(x*C-z*S)*k,v=(x*S+z*C)*kz;p[0]=r3(c[0]+u*C+v*S);p[1]=r3(c[1]-u*S+v*C)}};
export const rect=(x,z,w,d,ry=0)=>{const C=Math.cos(ry),S=Math.sin(ry);return[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>[r3(x+u*C+v*S),r3(z-u*S+v*C)])};
/* La forme se croise-t-elle elle-même ? */
export function croisee(P){const n=P.length-1,o=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(n>400)return false;for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(!i&&j===n-1)continue;const[a,b,c,d]=[P[i],P[i+1],P[j],P[j+1]];if(o(a,b,c)*o(a,b,d)<-1e-9&&o(c,d,a)*o(c,d,b)<-1e-9)return true}return false}

/* ---------- Barrières ---------- */
/* Modèles : longueur d'une section, hauteur, profondeur des pieds. Cotes courantes du marché, à vérifier sur la fiche du loueur */
export const BARR={crash:{n:'Crash barrière de concert',l:1,h:1.2,d:1.15,ang:45},vauban:{n:'Barrière de police (Vauban)',l:2.5,h:1.1,d:.5,ang:180},heras:{n:'Clôture de chantier grillagée',l:3.5,h:2,d:.6,ang:180}};
/* Découpe un tracé en sections posées bout à bout. Rend les pièces, le nombre d'angles et ce qui manque */
export function sections(t){const M=BARR[t.m]||BARR.crash,l=M.l,P=deplie(t,.1),O=[],I={n:0,rac:0,ang:0,L:0,jeu:0,pince:0};I.L=longueur(P);if(P.length<2)return{O,I};
  const pose=(a,b,n,rac)=>{if(O.length>=4000)return;const w=H(b[0]-a[0],b[1]-a[1]);O.push({a,b,n,rac,w,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ry:Math.atan2(-(b[1]-a[1]),b[0]-a[0])+(t.inv?Math.PI:0)});rac?I.rac++:I.n+=n},
    droit=(a,b)=>{const L=H(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;let n=Math.floor(L/l+.06);const r=L-n*l,at=d=>[a[0]+ux*d,a[1]+uz*d];if(!n){if(L>=.25)pose(a,b,0,1);else I.jeu+=L;return}const tir=Math.abs(r)<=.06*l+1e-6||r<.2,s=tir?L/n:l;if(r>0&&tir)I.jeu+=r;/* objets de quelques sections : ils suivent le sol et se testent localement */const par=Math.max(1,Math.floor(6/l));for(let i=0;i<n;i+=par){const m=Math.min(par,n-i);pose(at(i*s),at((i+m)*s),m,0)}if(!tir)pose(at(n*l),b,0,1)},
    courbe=Q=>{let i=0,a=Q[0],fin=0;while(!fin){let b=null;for(;i<Q.length-1;i++){const q=Q[i+1];if(H(q[0]-a[0],q[1]-a[1])>=l-1e-6){/* point à distance exacte l sur ce morceau */const p=Q[i],dx=q[0]-p[0],dz=q[1]-p[1],fx=p[0]-a[0],fz=p[1]-a[1],A=dx*dx+dz*dz,B=2*(fx*dx+fz*dz),C=fx*fx+fz*fz-l*l,D=Math.sqrt(Math.max(0,B*B-4*A*C)),u=A?Math.max(0,Math.min(1,(-B+D)/(2*A))):1;b=[p[0]+dx*u,p[1]+dz*u];break}}if(!b){const e=Q.at(-1),r=H(e[0]-a[0],e[1]-a[1]);if(r>.9*l)pose(a,e,1,0);else if(r>=.25)pose(a,e,0,1);else I.jeu+=r;fin=1}else{pose(a,b,1,0);a=b}}};
  if(t.ls&&t.pts.length>2)courbe(P);else{let i=0;while(i<nbSeg(t)){const[a,b]=bout(t,i);if(H(b[0]-a[0],b[1]-a[1])<.02&&!a[2]){i++;continue}if(!a[2])droit(a,b);else courbe([...P.filter(p=>p[2]===i),b]);i++}}
  for(let i=t.f?0:1;i<O.length;i++){const p=O[(i-1+O.length)%O.length],q=O[i];if(p===q)break;let d=Math.abs(((q.ry-p.ry)*180/Math.PI+540)%360-180);if(d>3){I.ang++;if(d>M.ang+.5&&M.ang<180)I.pince++}}
  return{O,I}}

/* ---------- Chaises ---------- */
export const CHAISES={coque:{n:'Chaise coque accrochable',w:.5,d:.52,h:.82},pliante:{n:'Chaise pliante',w:.45,d:.47,h:.8},conf:{n:'Chaise de conférence',w:.54,d:.58,h:.88},fauteuil:{n:'Fauteuil',w:.62,d:.68,h:.95},pmr:{n:'Emplacement fauteuil roulant',w:.9,d:1.4,h:.02}};
export const chDef=()=>({m:'coque',e:.52,r:.95,a:null,dec:0,q:0,arc:0,al:0,la:1.4,lat:0,nr:0,nc:0,reg:1,ev:1,mg:.1,col:'#2f4f8f'});
/* Direction par défaut : dos au fond, face à la cible. ry = direction opposée à la scène, comme les sièges de la salle */
export const versCible=(c,F)=>Math.atan2(c[0]-F[0],c[1]-F[1]);
/* Remplit une zone sans jamais dépasser de son contour. bloque(x,z,ry,w,d) rend une raison, ou rien */
export function remplir(t,F,bloque){const M=CHAISES[t.m]||CHAISES.coque,P0=deplie({...t,f:1},.3),P=P0.slice(0,-1),w=M.w,d=M.d,e=Math.max(w,t.e||.52),r=Math.max(d+.05,t.r||.95),L=[],B=[];let refus=0;const why={};if(P.length<3)return{L,B,refus,why,S:0};const c=centre(P),mg=t.mg||0,hw=w/2+mg,hd=d/2+mg,bb=boite(P);
  const dedans=(x,z,C,S)=>{for(const[u,v]of[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd],[0,-hd],[0,hd]])if(!dansP(P,x+u*C+v*S,z-u*S+v*C))return false;/* un angle rentrant peut pointer entre les coins */for(const p of P){const dx=p[0]-x,dz=p[1]-z,u=dx*C-dz*S,v=dx*S+dz*C;if(Math.abs(u)<hw-.005&&Math.abs(v)<hd-.005)return false}return true};
  let es=0;const met=(x,z,ry,key)=>{/* garde-fou : zone démesurée */if(++es>160000||L.length>=20000)return 0;const X=t.ex?.[key];if(X===0)return 0;if(X){x+=X[0];z+=X[1];ry+=X[2]*Math.PI/180}const C=Math.cos(ry),S=Math.sin(ry);if(!X&&!dedans(x,z,C,S))return 0;const q=bloque?.(x,z,ry,w,d);if(q&&!X){refus++;why[q]=(why[q]||0)+1;return-1}L.push({x:r3(x),z:r3(z),ry,key,...(X?{x1:1}:{}),...(q&&X?{pb:q}:{})});return 1};
  const la=Math.max(.6,t.la||1.4),run=(f,n,j,b)=>{/* une rangée d'un bloc : on note les suites de chaises sans trou */let s=0,deb=null;const fin=k=>{if(s)B.push({n:s,j,b,a:deb,z:L.at(-1)});s=0;deb=null};for(let k=0;k<n;k++){const q=f(k);if(q===1){s++;deb=deb||L.at(-1)}else if(q<0||q===0)fin(k)}fin()};
  if(t.arc){const fo=t.fo||F,pol=P.map(p=>[H(p[0]-fo[0],p[1]-fo[1]),Math.atan2(p[0]-fo[0],p[1]-fo[1])]),am=Math.atan2(c[0]-fo[0],c[1]-fo[1]),rel=a=>((a-am+Math.PI)%TAU+TAU)%TAU-Math.PI,inF=dansP(P,fo[0],fo[1]),A=pol.map(p=>rel(p[1])),a0=inF?-Math.PI:Math.min(...A),a1=inF?Math.PI:Math.max(...A),R1=Math.max(...pol.map(p=>p[0]));let R0=inF?1.2:1e9;if(!inF)for(let i=0,n=P.length;i<n;i++)R0=Math.min(R0,distSeg(P[i],P[(i+1)%n],fo[0],fo[1]));
      let na=Math.round(t.al||0);if(t.reg)na=Math.max(na,Math.ceil(R1*(a1-a0)/(16*e+la))-1);const nb=na+1,N=t.nr||1e9;let j=0;for(let R=R0+hd;R<=R1&&j<N;R+=r,j++){for(let b=0;b<nb;b++){const s=a0+(a1-a0)*b/nb,f=a0+(a1-a0)*(b+1)/nb,ma=la/2/R,ga=(b?ma:(t.lat||0)/R),gb=(b<nb-1?ma:(t.lat||0)/R),W=(f-s-ga-gb)*R;let n=Math.floor((W+e-w)/e);if(t.nc)n=Math.min(n,Math.floor(t.nc/nb)+(b<t.nc%nb?1:0));if(n<1)continue;const m=(s+ga+f-gb)/2,dq=(j%2?t.q||0:0)*e/2;run(k=>{const g=am+m+((k-(n-1)/2)*e+dq+(t.dec||0)*j)/R;return met(fo[0]+R*Math.sin(g),fo[1]+R*Math.cos(g),g,j+':'+b+':'+k)},n,j,b)}}}
  else{const ry=t.a!=null?t.a*Math.PI/180:versCible(c,F),C=Math.cos(ry),S=Math.sin(ry),U=P.map(p=>(p[0]-c[0])*C-(p[1]-c[1])*S),Vv=P.map(p=>(p[0]-c[0])*S+(p[1]-c[1])*C),u0=Math.min(...U)+(t.lat||0),u1=Math.max(...U)-(t.lat||0),v0=Math.min(...Vv),v1=Math.max(...Vv),W=u1-u0;
      let na=Math.round(t.al||0);if(t.reg)while((W-na*la)/(na+1)>16*e+2*mg+.02&&na<60)na++;const nb=na+1,bw=(W-na*la)/nb,N=t.nr||1e9;let j=0;for(let v=v0+hd+.006;v<=v1-hd+1e-6&&j<N;v+=r,j++)for(let b=0;b<nb;b++){let n=Math.floor((bw-2*mg+e-w+1e-6)/e);if(t.nc)n=Math.min(n,Math.floor(t.nc/nb)+(b<t.nc%nb?1:0));if(n<1)continue;const m=u0+b*(bw+la)+bw/2,dq=(j%2?t.q||0:0)*e/2;run(k=>{const u=m+(k-(n-1)/2)*e+dq+(t.dec||0)*j;return met(c[0]+u*C+v*S,c[1]-u*S+v*C,ry,j+':'+b+':'+k)},n,j,b)}}
  return{L,B,refus,why,S:aire(P)}}
/* Rectangle exact pour n rangs de m chaises */
export function blocNombre(t,nr,nc,x,z,F){const M=CHAISES[t.m],e=Math.max(M.w,t.e),mg=t.mg||0;let na=t.al||0;if(t.reg)na=Math.max(na,Math.ceil(nc/16)-1);const par=Math.ceil(nc/(na+1)),W=(na+1)*((par-1)*e+M.w+2*mg)+na*(t.la||1.4)+2*(t.lat||0)+(t.q?e/2:0)*2+.02,D=(nr-1)*t.r+M.d+2*mg+.02,ry=t.a!=null?t.a*Math.PI/180:versCible([x,z],F);return rect(x,z,W,D,ry)}

/* ---------- Découpe, symétrie, contours ---------- */
const lgSeg=(t,i)=>{const[a,b]=bout(t,i),A=arc(a,b,a[2]);return A?Math.abs(A.th)*A.R:H(b[0]-a[0],b[1]-a[1])};
export const lgT=t=>{if(t.ls&&t.pts.length>2)return longueur(deplie(t,.1));let l=0;for(let i=0;i<nbSeg(t);i++)l+=lgSeg(t,i);return l};
/* Abscisse, le long du tracé, du point le plus proche de (x, z) */
export function abscisse(t,x,z){const P=deplie(t,.1);let d=1e9,s=0,l=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=H(b[0]-a[0],b[1]-a[1]),u=L?Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/L/L)):0,q=H(x-a[0]-u*(b[0]-a[0]),z-a[1]-u*(b[1]-a[1]));if(q<d){d=q;s=l+u*L}l+=L}return{s,d}}
/* Abscisses de début et de fin du segment i */
export function bornes(t,i){if(t.ls&&t.pts.length>2){const P=deplie(t,.1);let l=0,a=null,b=0;for(let k=1;k<P.length;k++){const q=P[k-1],r=P[k],d=H(r[0]-q[0],r[1]-q[1]);if(q[2]===i){a??=l;b=l+d}l+=d}return[a||0,b]}let l=0;for(let k=0;k<i;k++)l+=lgSeg(t,k);return[l,l+lgSeg(t,i)]}
/* Points du tracé entre deux abscisses, arcs compris */
export function morceau(t,s0,s1){if(t.ls&&t.pts.length>2){const P=deplie(t,.1),O=[];let l=0;const at=(a,b,u)=>[r3(a[0]+(b[0]-a[0])*u),r3(a[1]+(b[1]-a[1])*u)];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=H(b[0]-a[0],b[1]-a[1]);if(d&&l+d>=s0&&l<=s1){const u=Math.max(0,(s0-l)/d),v=Math.min(1,(s1-l)/d);if(!O.length)O.push(at(a,b,u));O.push(at(a,b,v))}l+=d}return simplifie(O,.03)}
  const O=[];let l=0;for(let i=0;i<nbSeg(t);i++){const[a,b]=bout(t,i),A=arc(a,b,a[2]),d=lgSeg(t,i);if(d>1e-6&&l+d>s0+1e-4&&l<s1-1e-4){const u=Math.max(0,(s0-l)/d),v=Math.min(1,(s1-l)/d),at=w=>A?[r3(A.c[0]+A.R*Math.cos(A.a0+A.th*w)),r3(A.c[1]+A.R*Math.sin(A.a0+A.th*w))]:[r3(a[0]+(b[0]-a[0])*w),r3(a[1]+(b[1]-a[1])*w)],p=at(u);if(A)p[2]=+Math.tan(A.th*(v-u)/4).toFixed(5);if(O.length)O[O.length-1]=p;else O.push(p);O.push(at(v))}l+=d}return O}
/* Retire la partie [s0, s1] : rend les listes de points qui restent */
export function coupe(t,s0,s1){const L=lgT(t);s0=Math.max(0,s0);s1=Math.min(L,s1);if(!t.f)return[[0,s0],[s1,L]].filter(([a,b])=>b-a>.2).map(([a,b])=>morceau(t,a,b));const A=L-s1>.02?morceau(t,s1,L):[],B=s0>.02?morceau(t,0,s0):[];if(A.length&&B.length)A.pop();const R=[...A,...B];return R.length>1?[R]:[]}
export const miroir=t=>{for(const p of t.pts){p[0]=r3(-p[0]);if(p[2])p[2]=-p[2]}if(t.fo)t.fo[0]=-t.fo[0];if(t.a!=null)t.a=-t.a;if(t.t==='bar')t.inv=t.inv?0:1;if(t.ex)for(const k in t.ex)if(t.ex[k])t.ex[k]=[-t.ex[k][0],t.ex[k][1],-t.ex[k][2]]};
/* Bande de largeur l autour d'une ligne : contour fermé */
export function bande(P,l){const Q=P.filter((p,i)=>!i||H(p[0]-P[i-1][0],p[1]-P[i-1][1])>1e-4),n=Q.length;if(n<2)return[];const N=[];for(let i=1;i<n;i++){const d=H(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);N.push([-(Q[i][1]-Q[i-1][1])/d,(Q[i][0]-Q[i-1][0])/d])}const A=[],B=[];for(let i=0;i<n;i++){const a=N[Math.max(0,i-1)],b=N[Math.min(n-2,i)],x=a[0]+b[0],z=a[1]+b[1],m=H(x,z)||1,k=Math.min(2.5,1/Math.max(.2,(x*a[0]+z*a[1])/m))*l/2;A.push([Q[i][0]+x/m*k,Q[i][1]+z/m*k]);B.push([Q[i][0]-x/m*k,Q[i][1]-z/m*k])}return[...A,...B.reverse()]}
/* Cercle en quatre arcs */
export const cercle=(x,z,R)=>{const k=-Math.tan(Math.PI/8);return[[0,1],[1,0],[0,-1],[-1,0]].map(([a,b])=>[r3(x+a*R),r3(z+b*R),+k.toFixed(6)])};
