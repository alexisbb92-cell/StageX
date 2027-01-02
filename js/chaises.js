// Chaises mobiles : modèles légers, affichés par milliers en instances, avec une version simple au loin.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {CHAISES} from './trace.js';
const G={},bx=(w,h,d,x,y,z,c,rx=0)=>{const g=new T.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);g.translate(x,y,z);const n=g.attributes.position.count,a=new Float32Array(n*3).fill(0);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
const W1=[1,1,1],FR=[.16,.16,.17],ME=[.5,.5,.52];
function modele(k,fin){const c=CHAISES[k],id=k+(fin?'':'-');if(G[id])return G[id];const w=c.w,d=c.d,h=c.h,ys=.45,L=[];
  if(k==='pmr'){L.push(bx(w-.04,.012,d-.04,0,.012,0,[.15,.45,.85]),bx(.08,.014,.5,0,.014,0,W1),bx(.4,.014,.08,0,.014,.12,W1));return fige(id,L)}
  const ep=k==='fauteuil'?.14:k==='conf'?.07:.03,l=w-(k==='fauteuil'?.16:.05);L.push(bx(l,ep,d-.1,0,ys-ep/2,-.03,W1),bx(l,h-ys-.06,ep*.7,0,(h+ys)/2+.03,d/2-.07,W1,-.12));
  if(fin){if(k==='fauteuil')for(const s of[-1,1])L.push(bx(.09,.2,d-.12,s*(w/2-.05),ys+.08,-.01,W1),bx(.06,.34,d-.16,s*(w/2-.06),.17,0,FR));else for(const s of[-1,1]){const x=s*(l/2-.01),M=k==='conf'?ME:FR;L.push(bx(.024,ys-ep,.024,x,(ys-ep)/2,-d/2+.06,M),bx(.024,h-.06,.024,x,(h-.06)/2,d/2-.07,M,-.05),bx(.02,.02,d-.16,x,k==='pliante'?.2:ys-ep-.02,0,M));if(k==='coque')L.push(bx(.05,.015,.03,s*(w/2-.012),ys-.05,.02,ME))}}
  else if(k!=='fauteuil')L.push(bx(l,.02,d-.2,0,.2,0,FR));return fige(id,L)}
const fige=(id,L)=>{const g=G[id]=mergeGeometries(L);g.isShared=true;return g};
export function makeChaises(X){const M=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,clippingPlanes:X.clip}),MH=new T.MeshBasicMaterial({clippingPlanes:X.clip}),Z=new Map();let grp=null,t0=0,chaud=0;const m4=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0),p=new T.Vector3(),s=new T.Vector3(1,1,1),C=new T.Color();
  function racine(W){if(grp&&grp.parent===W.G)return grp;grp=new T.Group();grp.name='Chaises';W.G.add(grp);W.grp.Chaises=grp;for(const z of Z.values())for(const k of['hi','lo'])if(z[k])grp.add(z[k]);return grp}
  const vide=z=>{for(const k of['hi','lo'])if(z[k]){z[k].parent?.remove(z[k]);z[k].dispose();z[k]=null}};
  /* L : chaises d'une zone, avec y ; une paire de maillages par zone */
  function pose(id,t,L,sel){let z=Z.get(id);if(!z)Z.set(id,z={});racine(X.world);const col=C.set(t.col||'#2f4f8f').getHex();if(!z.hi||z.m!==t.m||z.cap<L.length){vide(z);z.m=t.m;z.cap=Math.max(16,Math.ceil(L.length*1.25));for(const k of['hi','lo']){const o=new T.InstancedMesh(modele(t.m,k==='hi'),M,z.cap);o.userData.zone=id;o.castShadow=k==='hi'&&z.cap<1500;o.receiveShadow=true;o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(z.cap*3),3);grp.add(o);z[k]=o}}
    L.forEach((c,i)=>{q.setFromAxisAngle(Y,c.ry);m4.compose(p.set(c.x,c.y,c.z),q,s);C.set(t.m==='pmr'?'#ffffff':sel===c.key?'#ffd98a':c.pb?'#ff4d3d':col);for(const k of['hi','lo']){z[k].setMatrixAt(i,m4);z[k].setColorAt(i,C)}});for(const k of['hi','lo']){z[k].count=L.length;z[k].instanceMatrix.needsUpdate=z[k].instanceColor.needsUpdate=true;z[k].computeBoundingSphere()}z.cols=z.hi.instanceColor.array.slice();z.n=L.length;vue(X.cam.position,1)}
  function retire(id){const z=Z.get(id);if(z){vide(z);Z.delete(id)}}
  /* Détail selon la distance */
  function vue(c,force){const now=performance.now();if(!force&&now-t0<200)return false;t0=now;let ch=false;const D=X.mobile?16:34;let n=0;for(const z of Z.values())n+=z.n||0;for(const z of Z.values()){if(!z.hi?.boundingSphere)continue;const d=c.distanceTo(z.hi.boundingSphere.center)-z.hi.boundingSphere.radius,on=!chaud&&(d<D||n<(X.mobile?500:1800));if(z.hi.visible!==on){z.hi.visible=on;z.lo.visible=!on;ch=true}else z.lo.visible=!on}return ch}
  /* Couleurs de mesure : son ou visibilité */
  function teinte(ids,col){chaud=1;let i=0;for(const[id,n]of ids){const z=Z.get(id);for(let k=0;k<n;k++,i++)if(z){const c=col(i);z.lo.setColorAt(k,c)}if(z){z.lo.instanceColor.needsUpdate=true;z.lo.material=MH}}vue(X.cam.position,1)}
  function normal(){if(!chaud)return;chaud=0;for(const z of Z.values()){z.lo.instanceColor.array.set(z.cols);z.lo.instanceColor.needsUpdate=true;z.lo.material=M}vue(X.cam.position,1)}
  return{pose,retire,vue,teinte,normal,racine,ids:()=>[...Z.keys()],maillages:()=>[...Z.values()].filter(z=>z.hi).map(z=>z.hi.visible?z.hi:z.lo),get chaud(){return chaud},tris(){let n=0;for(const z of Z.values()){const o=z.hi?.visible?z.hi:z.lo;if(o)n+=o.count*o.geometry.index.count/3}return n}}}
