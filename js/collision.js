// Moteur central de collision : volumes orientés en 3D, hachage spatial, arbre de triangles pour l'architecture, contacts autorisés, règles P0 à P4.
// Seuls les éléments changés sont recalculés ; la détection fine n'a lieu qu'entre voisins.
import * as T from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {CAT} from './data.js';
import {tAt,toWorld,arcPos,ptOf} from './items3d.js';
import {dansP,distL} from './trace.js';
import {elements} from './acoustics.js';
const rad=Math.PI/180,CELL=3,H=Math.hypot;
export const PRIO=[['P0','Sécurité des personnes'],['P1','Architecture de la salle'],['P2','Technique'],['P3','Organisation'],['P4','Confort et optimisation']];
const ARCH=['Murs de salle','Murs de scène','Cadre','Gradins','Balcons','Sol de salle','Plafond','Plateau','Fosse'];
const NOMA={'Murs de salle':'le mur de la salle','Murs de scène':'le mur de scène','Cadre':'le cadre de scène','Gradins':'les gradins','Balcons':'le balcon','Sol de salle':'le sol','Plafond':'le plafond','Plateau':'le plateau de scène','Fosse':'la fosse','Sièges':'les fauteuils fixes'};
/* Boîtes orientées, axes séparateurs : profondeur du chevauchement, 0 si elles ne se touchent pas */
export function croise(A,B){const a=A.a,b=B.a,t=[B.c[0]-A.c[0],B.c[1]-A.c[1],B.c[2]-A.c[2]];let min=1e9;const essai=(x,y,z)=>{const l=x*x+y*y+z*z;if(l<1e-4)return true;const k=1/Math.sqrt(l);x*=k;y*=k;z*=k;let r=0;for(let i=0;i<3;i++)r+=Math.abs(a[i][0]*x+a[i][1]*y+a[i][2]*z)*A.h[i]+Math.abs(b[i][0]*x+b[i][1]*y+b[i][2]*z)*B.h[i];const d=r-Math.abs(t[0]*x+t[1]*y+t[2]*z);if(d<=0)return false;if(d<min)min=d;return true};
  for(const n of a)if(!essai(...n))return 0;for(const n of b)if(!essai(...n))return 0;for(const p of a)for(const q of b)if(!essai(p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]))return 0;return min}
const axesY=ry=>{const C=Math.cos(ry),S=Math.sin(ry);return[[C,0,-S],[0,1,0],[S,0,C]]};
export const boiteY=(x,y0,y1,z,w,d,ry=0)=>fixe({c:[x,(y0+y1)/2,z],h:[w/2,(y1-y0)/2,d/2],a:axesY(ry)});
function fixe(b){const e=[0,1,2].map(i=>b.h[0]*Math.abs(b.a[0][i])+b.h[1]*Math.abs(b.a[1][i])+b.h[2]*Math.abs(b.a[2][i]));b.min=b.c.map((v,i)=>v-e[i]);b.max=b.c.map((v,i)=>v+e[i]);return b}
/* Disque : quatre rectangles croisés, qui restent à l'intérieur du cercle */
const disque=(x,y0,y1,z,R)=>[0,1,2,3].map(i=>boiteY(x,y0,y1,z,2*R*.924,2*R*.383,i*Math.PI/4));
const coins=b=>{const o=[];for(const i of[-1,1])for(const j of[-1,1])for(const k of[-1,1])o.push([0,1,2].map(n=>b.c[n]+i*b.h[0]*b.a[0][n]+j*b.h[1]*b.a[1][n]+k*b.h[2]*b.a[2][n]));return o};
const dep=(b,d)=>({...b,c:b.c.map((v,i)=>v+d[i]),min:b.min.map((v,i)=>v+d[i]),max:b.max.map((v,i)=>v+d[i])});
/* Le rectangle au sol d'une boîte touche-t-il un polygone ? */
export function solTouche(b,P){const e=[b.a[0],b.a[2]],q=[[-1,-1],[1,-1],[1,1],[-1,1],[0,0],[0,-1],[0,1],[-1,0],[1,0]].map(([i,k])=>[b.c[0]+i*b.h[0]*e[0][0]+k*b.h[2]*e[1][0],b.c[2]+i*b.h[0]*e[0][2]+k*b.h[2]*e[1][2]]);if(q.some(p=>dansP(P,p[0],p[1])))return true;const n=Math.ceil(Math.max(b.h[0],b.h[2])*2/.5);if(n>2)for(let i=0;i<=n;i++){const u=i/n*2-1;for(const k of[-1,0,1])for(const[a,c]of[[u,k],[k,u]])if(dansP(P,b.c[0]+a*b.h[0]*e[0][0]+c*b.h[2]*e[1][0],b.c[2]+a*b.h[0]*e[0][2]+c*b.h[2]*e[1][2]))return true}
  return P.some(p=>{const x=p[0]-b.c[0],z=p[1]-b.c[2];return Math.abs(x*e[0][0]+z*e[0][2])<b.h[0]&&Math.abs(x*e[1][0]+z*e[1][2])<b.h[2]})}

export function makeMoteur(X){
  let monde=null,bvh=null,grp=null,noms=[],hauteurs=new Map();const ray=new T.Ray(),O={vols:new Map(),sig:new Map(),cel:new Map(),fix:[],conf:new Map()};
  /* ---------- Architecture ---------- */
  function salle(){const W=X.world;if(W===monde)return;monde=W;bvh=null;hauteurs=new Map();O.sig.clear();O.vols.clear();O.cel.clear();O.conf.clear();const P=[],G=[];noms=[];W.G.updateMatrixWorld(true);const v=new T.Vector3();for(const n of ARCH){const g=W.grp[n];if(!g)continue;const k=noms.push(n)-1;g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.nopick)return;const a=o.geometry.attributes.position,ix=o.geometry.index,N=ix?ix.count:a.count;if(!a||N<3)return;for(let i=0;i<N;i++){v.fromBufferAttribute(a,ix?ix.getX(i):i).applyMatrix4(o.matrixWorld);P.push(v.x,v.y,v.z);if(i%3===0)G.push(k)}})}
    if(!P.length)return;const e=new T.BufferGeometry(),n=P.length/3,I=new Uint32Array(n);for(let i=0;i<n;i++)I[i]=i;e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setIndex(new T.BufferAttribute(I,1));bvh=new MeshBVH(e,{maxLeafTris:8});grp=G;
    bvh.geo=e}
  const tir=(x,y,z,dx,dy,dz,far)=>{if(!bvh)return null;ray.origin.set(x,y,z);ray.direction.set(dx,dy,dz);const h=bvh.raycastFirst(ray,T.DoubleSide);return h&&h.distance<=far?{d:h.distance,y:h.point.y,g:noms[grp[Math.floor(h.face.a/3)]]}:null};
  /* Sols successifs sous un point : on garde celui qui laisse 2 m libres, le plus proche du niveau voulu */
  function sol(x,z,y0=X.V.fy){const k=Math.round(x*5)+'|'+Math.round(z*5);let L=hauteurs.get(k);if(!L){L=[];let y=70,up=1e9;x=Math.round(x*5)/5+.0013;z=Math.round(z*5)/5+.0017;for(let i=0;i<14;i++){const h=tir(x,y,z,0,-1,0,120);if(!h)break;if(h.g!=='Plafond'||L.length===0)L.push([h.y,up-h.y,h.g]);/* sous un gradin, personne ne circule */if(h.g==='Gradins')break;up=h.y;y=h.y-.02}L=L.filter(q=>q[2]!=='Plafond');hauteurs.set(k,L)}
    let b=null,bd=1e9;for(const[h,l]of L){if(l<1.9)continue;const d=h>y0?h-y0:(y0-h)*1.5;if(d<bd){bd=d;b=h}}return b}
  /* Une boîte traverse-t-elle l'architecture ? Rayons du centre vers ses coins et ses faces, resserrés de 5 cm */
  function traverse(b,sauf){if(!bvh)return null;const q=.05,h=b.h.map(v=>Math.max(.01,v-Math.min(q,v*.5))),P=[];for(const i of[-1,0,1])for(const j of[-1,0,1])for(const k of[-1,0,1]){const n=Math.abs(i)+Math.abs(j)+Math.abs(k);if(n!==1&&n!==3)continue;P.push([i,j,k])}
    for(const[i,j,k]of P){const d=[0,1,2].map(n=>i*h[0]*b.a[0][n]+j*h[1]*b.a[1][n]+k*h[2]*b.a[2][n]),l=H(...d);if(l<.02)continue;const r=tir(...b.c,d[0]/l,d[1]/l,d[2]/l,l);if(r&&!sauf?.includes(r.g))return{g:r.g,p:b.c.map((v,n)=>v+d[n]*r.d/l)}}
    /* longue pièce : on la parcourt d'un bout à l'autre */
    const m=b.h.indexOf(Math.max(...b.h));if(b.h[m]>1.5){const a=b.a[m],L=2*h[m],r=tir(...b.c.map((v,n)=>v-a[n]*h[m]),...a,L);if(r&&!sauf?.includes(r.g))return{g:r.g,p:b.c.map((v,n)=>v+a[n]*(r.d-h[m]))}}return null}
  const dedans=(x,y,z)=>{if(!bvh)return true;return!!tir(x,y,z,0,-1,0,120)};
  /* ---------- Volumes des objets ---------- */
  const IGN=new Set(['person']);
  function volume(o){const c=CAT[o.k],q=o.prm,ry=(o.r[1]||0)*rad,[x,y,z]=o.p;if(IGN.has(c.f)||o.k==='import'&&!X.mesh(o)||c.t==='batten')return null;if(c.f==='gen'&&(q.h<.1||['prairie','fleuri','sousbois','lierre','cailloux','guirlande'].includes(c.g)))return null;
    if(c.f==='crash'||c.f==='barr'){const C=Math.cos(ry),S=Math.sin(ry),av=c.f==='crash'?[[-.28,.62,q.h],[.5,1,.07]]:[[0,c.d||.5,.06],[0,.08,q.h]];return av.map(([v,d,h])=>boiteY(x+v*S,y+.005,y+h,z+v*C,Math.max(.1,q.w-.04),d,ry))}
    if(c.f==='riser')return c.rond?disque(x,y,y+q.h,z,q.w/2):[boiteY(x,y,y+q.h,z,q.w,q.d,ry)];
    if(c.t==='truss'&&(c.ring||c.cv)){const n=Math.max(6,Math.min(32,Math.round(q.len/1.5))),P=[];for(let i=0;i<=n;i++)P.push(toWorld(o,tAt(o,-q.len/2+q.len*i/n)));const w=(c.w||.3)*.94;return P.slice(1).map((p,i)=>{const a=P[i],d=p.map((v,j)=>v-a[j]),l=H(...d)||1,u=d.map(v=>v/l),s=Math.abs(u[1])>.9?[1,0,0]:[0,1,0],r=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]],m=H(...r);for(let j=0;j<3;j++)r[j]/=m;const t=[r[1]*u[2]-r[2]*u[1],r[2]*u[0]-r[0]*u[2],r[0]*u[1]-r[1]*u[0]];return fixe({c:p.map((v,j)=>(v+a[j])/2),h:[l/2,w/2,w/2],a:[u,t,r]})})}
    if(q.rd){const P=arcPos(o),k=Math.max(1,Math.ceil(P.length/40)),B=[];for(let i=0;i<P.length;i+=k){const S=P.slice(i,i+k),m=S[S.length>>1],v=ptOf(o,m[0],q.h/2,m[1]);B.push(boiteY(v.x,v.y-q.h/2,v.y+q.h/2,v.z,c.pw*S.length,c.d||.1,ry-m[2]))}return B}
    if(c.pn&&q.cur&&!o.r[0]){const n=Math.max(2,Math.min(24,q.cols||2)),y=q.h/2,B=[];for(let i=0;i<n;i++){const a=ptOf(o,-q.w/2+q.w*i/n,y,0),b=ptOf(o,-q.w/2+q.w*(i+1)/n,y,0);B.push(boiteY((a.x+b.x)/2,a.y-y,a.y+y,(a.z+b.z)/2,Math.hypot(b.x-a.x,b.z-a.z),c.d||.1,Math.atan2(-(b.z-a.z),b.x-a.x)))}return B}
    if(c.t==='array'){const d=c.d||.5,w=c.w||.8,h=c.h||.3;return elements(o).map(e=>fixe({c:e.p.map((v,i)=>v-e.z[i]*d/2),h:[w/2,h/2,d/2],a:[e.x,e.y,e.z]}))}
    const b=X.obb(o);if(!b)return null;return[fixe({c:b.c.toArray(),h:b.h.toArray().map(v=>Math.max(.005,v)),a:b.a.map(v=>v.toArray())})]}
  const cles=b=>{const K=[];for(let i=Math.floor(b.min[0]/CELL);i<=Math.floor(b.max[0]/CELL);i++)for(let k=Math.floor(b.min[2]/CELL);k<=Math.floor(b.max[2]/CELL);k++)K.push(i+','+k);return K};
  function retire(id){const v=O.vols.get(id);if(v){for(const k of v.K)O.cel.get(k)?.delete(id);O.vols.delete(id)}for(const[k,c]of O.conf)if(c.a===id||c.b===id)O.conf.delete(k)}
  function range(id,B){const K=new Set(B.flatMap(cles));O.vols.set(id,{B,K});for(const k of K){let s=O.cel.get(k);if(!s)O.cel.set(k,s=new Set());s.add(id)}}
  const voisins=B=>{const s=new Set();for(const b of B)for(const k of cles(b))for(const id of O.cel.get(k)||[])s.add(id);return s};
  /* ---------- Éléments fixes : scène, structure de scène, régie ---------- */
  function fixes(){const m=X.V.v.m,L=[],l=m.lift||0;if(l>.05)L.push(['$scene','La scène',m.rond?disque(0,-l,-.01,-m.apronR,m.apronR):m.apronR?[boiteY(0,-l,-.01,((m.frameZ||0)+m.backZ)/2-.0,m.stageW,(m.frameZ||0)-m.backZ,0),...nezArc(m,l)]:[boiteY(0,-l,-.01,m.backZ/2,m.stageW,-m.backZ,0)]]);
    if(m.bowl&&m.gridH<m.ceilH-6&&X.world.grp['Structure de scène']){const w=m.stageW/2+1.2;for(const s of[-1,1])for(const z of[-.8,m.backZ+.6])L.push(['$st'+s+z,'Le pied de la structure de scène',[boiteY(s*w,-l,m.gridTop||m.gridH,z,1.25,1.25)]])}
    const r=X.V.rg;if(r&&r.w)L.push(['$regie','La régie',[boiteY(r.x,r.lo,r.y+1.2,r.z,r.w,r.d)]]);return L}
  const nezArc=(m,l)=>{const R=m.apronR,F=m.bowl?-1e9:m.frameZ||0,n=10,hw=Math.min(m.stageW/2,m.frameW/2+1),o=[];for(let i=0;i<n;i++){const x=-hw+2*hw*(i+.5)/n,z=-R+Math.sqrt(Math.max(0,R*R-x*x)),z0=Math.max(m.backZ,Math.max(F,m.backZ));if(z>z0+.05)o.push(boiteY(x,-l,-.01,(z+z0)/2,2*hw/n,z-z0))}return o};
  const nomFixe=id=>O.fix.find(f=>f[0]===id)?.[1];
  /* ---------- Contacts autorisés ---------- */
  function permis(p,q,B,D){const a=CAT[p.k],b=CAT[q.k],tp=a.t,tq=b.t;if(p.parent===q.id||q.parent===p.id||p.grp&&p.grp===q.grp||p.scr&&p.scr===q.scr||p.art===q.id||q.art===p.id)return'assemblage';
    if(p.tr&&p.tr===q.tr)return'même ligne';if(a.f==='gen'&&b.f==='gen')return'décor';if(tp==='motor'&&tq==='truss'||tp==='truss'&&tq==='motor'||tp==='motor'&&tq==='motor'&&p.parent!==q.parent)return'levage';if(a.node||b.node)return'nœud';if(a.f==='drape'||b.f==='drape')return'tissu';if(a.f==='led'&&b.f==='riser'||a.f==='riser'&&b.f==='led')return'habillage';if(a.pn&&b.pn&&(!p.r[1]!==!q.r[1]||p.prm.cur||q.prm.cur))return'raccord de dalles';
    if((X.S.imp?.ok||[]).some(([x,y])=>x===p.id&&y===q.id||x===q.id&&y===p.id))return'accepté';
    /* posé dessus : le bas de l'un affleure le haut de l'autre */
    const y0=L=>Math.min(...L.map(v=>v.min[1])),y1=L=>Math.max(...L.map(v=>v.max[1]));if(Math.abs(y0(B)-y1(D))<.07||Math.abs(y0(D)-y1(B))<.07)return'posé';return''}
  /* Deux lignes de barrières qui se rejoignent par un bout : raccord, pas collision */
  const bouts=o=>{const a=(o.r[1]||0)*rad,w=o.prm.w/2;return[-1,1].map(s=>[o.p[0]+s*w*Math.cos(a),o.p[2]-s*w*Math.sin(a)])},joint=(p,q)=>{for(const[a,b]of[[p,q],[q,p]]){const[u,v]=bouts(b),dx=v[0]-u[0],dz=v[1]-u[1],l=dx*dx+dz*dz||1;for(const e of bouts(a)){const t=Math.max(0,Math.min(1,((e[0]-u[0])*dx+(e[1]-u[1])*dz)/l));if(H(e[0]-u[0]-t*dx,e[1]-u[1]-t*dz)<.45)return true}}return false};
  const famille=o=>{const c=CAT[o.k];return o.tr||c.f==='crash'||c.f==='barr'?'bar':c.t};
  function paire(p,B,id){const V=O.vols.get(id);if(!V)return 0;let d=0;for(const x of B)for(const y of V.B)if(x.min[0]<y.max[0]&&x.max[0]>y.min[0]&&x.min[1]<y.max[1]&&x.max[1]>y.min[1]&&x.min[2]<y.max[2]&&x.max[2]>y.min[2])d=Math.max(d,croise(x,y));return d}
  /* Conflit d'un objet avec ce qui l'entoure. sauf : ids qui bougent avec lui */
  function conflits(o,B,sauf){const out=[],f=famille(o),c=CAT[o.k];
    for(const id of voisins(B)){if(id===o.id||sauf?.has(id))continue;const d=paire(o,B,id);if(d<=.05)continue;if(id[0]==='$'){if(c.f==='led'&&id==='$scene')continue;/* sur la scène ou contre son bord : normal */if(f==='motor'||id.startsWith('$st')&&(c.t==='truss'||o.parent))continue;const D=O.vols.get(id).B,y0=Math.min(...B.map(v=>v.min[1]));if(id==='$scene'&&(y0>-.06||o.p[1]>-.06))continue;if(d<(id==='$scene'&&f!=='bar'?.12:.06))continue;out.push({p:f==='bar'?3:2,l:'err',a:o.id,b:id,d,r:f==='bar'?'Scène et barrières ne doivent pas se traverser':'Un équipement ne traverse pas la scène ou la régie'});continue}
      const q=X.get(id);if(!q||d<=.1&&f!=='bar'&&famille(q)!=='bar'||permis(o,q,B,O.vols.get(id).B))continue;const g=famille(q),bar=f==='bar'||g==='bar';if(f==='bar'&&g==='bar'&&joint(o,q))continue;out.push({p:bar?3:2,l:d>.15||bar?'err':'warn',a:o.id,b:id,d,r:bar?'Une barrière ne traverse aucun équipement':f==='motor'||g==='motor'?'Un moteur garde sa course libre':'Deux équipements n’occupent pas le même volume'})}
    /* fauteuils fixes des gradins : on ne pose rien par-dessus */
    if((f==='bar'||c.f==='riser')&&!o.auto&&X.fixe){const b=B[0];let hit=0;for(let u=-b.h[0]+.25;u<=b.h[0]&&!hit;u+=.5)for(let v=c.f==='riser'?-b.h[2]+.25:0;v<=(c.f==='riser'?b.h[2]:0);v+=.5){const x=b.c[0]+u*b.a[0][0]+v*b.a[2][0],z=b.c[2]+u*b.a[0][2]+v*b.a[2][2];if(X.fixe(x,z,o.p[1],.3)){hit=[x,o.p[1]+.5,z];break}}if(hit)out.push({p:1,l:'err',a:o.id,b:'#Sièges',d:0,pos:hit,r:'Un fauteuil scellé ne se retire pas : on passe à côté'})}
    /* architecture */
    if(f!=='motor'&&o.parent!=='venue'&&c.f!=='drape'&&!o.auto&&!(c.pn&&o.prm.por)){const fl=sol(o.p[0],o.p[2],o.p[1]),pose=fl!=null&&o.p[1]>fl-.07||c.t==='sfx'||c.f==='led'||o.prm.floor;let pied=null;for(const[i,b]of B.entries()){const r=traverse(b,pose?['Sol de salle','Plateau']:['Plateau']);if(r){/* seule la semelle mord sur une marche : à caler, sans bloquer */if(c.f==='crash'&&i===1&&r.g==='Gradins'){pied=r;continue}pied=null;out.push({p:1,l:'err',a:o.id,b:'#'+r.g,d:0,pos:r.p,r:'Rien ne traverse les murs, les sols, les gradins ni les plafonds'});break}}if(pied)out.push({p:1,l:'warn',pied:1,a:o.id,b:'#Gradins',d:0,pos:pied.p,r:'La semelle d’une crash barrière repose à plat, sous les pieds du public'});
      if(!out.some(q=>q.p===1)&&!B.some(b=>dedans(...b.c)))out.push({p:1,l:'err',a:o.id,b:'#hors',d:0,r:'Tout élément reste dans la salle'})}
    /* dégagements et issues */
    const y0=Math.min(...B.map(b=>b.min[1]));for(const z of X.zones()){if(z.t!=='deg'&&z.t!=='iss')continue;const s=X.V.fy;if(y0>s+2.2)continue;if(B.some(b=>b.min[1]<s+2.2&&b.min[0]<z.bb[1]&&b.max[0]>z.bb[0]&&b.min[2]<z.bb[3]&&b.max[2]>z.bb[2]&&solTouche(b,z.P)))out.push({p:0,l:'err',a:o.id,b:'@'+z.id,d:0,r:z.t==='iss'?'Une issue de secours et ses abords restent libres':'Un dégagement reste libre sur toute sa largeur'})}
    return out}
  const sigDe=o=>{const q=o.prm;return o.k+o.p.join()+'/'+o.r.join()+'/'+[q.w,q.h,q.d,q.len,q.n,q.cols,q.rows,q.cur,q.dia,q.arc,q.R,q.ang,q.sens,q.pan,o.parent,o.grp,q.ech].join()};
  /* Met à jour ce qui a changé ; rend le nombre d'objets recalculés */
  let zk='',okk='',ver=0,nb=0;function maj(tout){salle();const Z=X.zones().filter(z=>z.t==='deg'||z.t==='iss').map(z=>z.id+z.P.length+z.bb.join()).join('|'),ok=JSON.stringify(X.S.imp?.ok||0),F=fixes(),fk=JSON.stringify(F.map(f=>[f[0],f[2].map(b=>b.c)]));if(tout||Z!==zk||ok!==okk||fk!==O.fk){O.sig.clear();zk=Z;okk=ok;if(fk!==O.fk){for(const f of O.fix)retire(f[0]);O.fix=F;O.fk=fk;for(const f of F)range(f[0],f[2])}}
    const vu=new Set(),ch=[];for(const o of X.S.objs){vu.add(o.id);const s=sigDe(o);if(O.sig.get(o.id)!==s){O.sig.set(o.id,s);ch.push(o)}}for(const id of[...O.sig.keys()])if(!vu.has(id)){O.sig.delete(id);retire(id)}
    for(const o of ch)retire(o.id);const B=new Map();for(const o of ch){const v=volume(o);if(v){B.set(o.id,v);range(o.id,v)}}
    for(const o of ch){const v=B.get(o.id);if(v)for(const c of conflits(o,v)){const k=[c.a,c.b].sort().join('|')+c.p;if(!O.conf.has(k))O.conf.set(k,c)}}if(ch.length||vu.size!==nb)ver++;nb=vu.size;return ch.length}
  /* Position libre la plus proche pour un groupe qui se déplace ensemble */
  const grave=c=>c.l==='err';
  function essai(ids,d,strict){const s=new Set(ids);for(const id of ids){const o=X.get(id),v=O.vols.get(id);if(!o||!v)continue;if(conflits(o,v.B.map(b=>dep(b,d)),s).some(strict?()=>true:grave))return false}return true}
  function libre(ids,max=8,strict){const t0=performance.now();for(let r=.1;r<=max;r=r<1?r+.15:r+.4){const n=r<1?12:24;if(performance.now()-t0>700)return null;for(let i=0;i<n;i++){const a=i/n*2*Math.PI,d=[r*Math.sin(a),0,r*Math.cos(a)];if(essai(ids,d,strict))return d.map(v=>+v.toFixed(3))}}return null}
  /* Une chaise à cet endroit : raison du refus, ou rien */
  function place(x,z,ry,w,d,h=.9){const y=sol(x,z);if(y==null)return'#hors';const C=Math.cos(ry),S=Math.sin(ry);for(const[u,v]of[[-.45,-.45],[.45,-.45],[.45,.45],[-.45,.45]]){const q=sol(x+u*w*C+v*d*S,z-u*w*S+v*d*C,y);if(q==null)return'#Murs de salle';if(Math.abs(q-y)>.06)return'#Gradins'}
    for(const s of[-1,1]){const l=H(w,d)-.04,dx=(w*C+s*d*S)/H(w,d),dz=(-w*S+s*d*C)/H(w,d),r=tir(x-dx*l/2,y+.45,z-dz*l/2,dx,0,dz,l);if(r)return'#'+r.g}
    const b=boiteY(x,y+.04,y+h,z,w-.02,d-.02,ry);for(const q of X.zones())if((q.t==='deg'||q.t==='iss'||q.t==='int')&&b.min[0]<q.bb[1]&&b.max[0]>q.bb[0]&&b.min[2]<q.bb[3]&&b.max[2]>q.bb[2]&&solTouche(b,q.P))return'@'+q.id;
    for(const id of voisins([b])){const V=O.vols.get(id);for(const e of V.B)if(b.min[0]<e.max[0]&&b.max[0]>e.min[0]&&b.min[1]<e.max[1]&&b.max[1]>e.min[1]&&b.min[2]<e.max[2]&&b.max[2]>e.min[2]&&croise(b,e)>.02)return id}return''}
  /* Place occupée par un équipement, sans regarder l'architecture */
  function occ(x,y,z,ry=0,w=.45,d=.45){const b=boiteY(x,y+.15,y+1.1,z,w,d,ry);for(const id of voisins([b]))for(const e of O.vols.get(id).B)if(b.min[0]<e.max[0]&&b.max[0]>e.min[0]&&b.min[1]<e.max[1]&&b.max[1]>e.min[1]&&b.min[2]<e.max[2]&&b.max[2]>e.min[2]&&croise(b,e)>.03)return id;return''}
  /* Essai en direct : conflits d'éléments en cours de déplacement */
  function vif(ids){const s=new Set(ids),R=[];for(const id of ids){const o=X.get(id),B=o&&volume(o);if(B)R.push({id,B,c:conflits(o,B,s)})}return R}
  /* Ce qui occupe un rectangle au sol : sert à savoir si une zone doit être recalculée */
  const empreinte=bb=>{const s=new Set();for(let i=Math.floor(bb[0]/CELL);i<=Math.floor(bb[1]/CELL);i++)for(let k=Math.floor(bb[2]/CELL);k<=Math.floor(bb[3]/CELL);k++)for(const id of O.cel.get(i+','+k)||[])s.add(id);return[...s].sort().map(id=>id+(O.sig.get(id)||'')).join('~')};
  /* Point du sol non couvert par la scène ni la régie */const occF=(x,z)=>!O.fix.some(f=>f[2].some(b=>{const dx=x-b.c[0],dz=z-b.c[2];return b.min[1]<X.V.fy+2&&Math.abs(dx*b.a[0][0]+dz*b.a[0][2])<b.h[0]&&Math.abs(dx*b.a[2][0]+dz*b.a[2][2])<b.h[2]}));
  return{maj,occ,occF,vif,empreinte,get ver(){return ver},conf:O.conf,vols:O.vols,fixes:()=>O.fix,nomFixe,nomArch:g=>g==='hors'?'l’extérieur de la salle':NOMA[g]||g,sol,place,libre,essai,tir,dedans,grave,traverse,get bvh(){return bvh},salle}}
