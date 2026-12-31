// Bord de scène : la ligne vraie du nez de scène, droite ou arrondie. Barrières, subs, front fills et effets s'alignent dessus et s'orientent avec elle.
import {CAT} from './data.js';
const deg=180/Math.PI,r2=v=>+v.toFixed(2);
/* d = distance au bord, positive côté public. À d constant, on suit une ligne parallèle au bord */
export function bord(m){const R=m.apronR||0,F=m.bowl?-1e9:m.frameZ||(R?-1e9:0),hw=m.stageW/2,arc=(x,d)=>-R+Math.sqrt(Math.max(0,(R+d)**2-x*x)),
  /* Au-delà de l'avant-scène arrondie, le bord redevient le mur du cadre, tout droit */
  z=(x,d=0)=>R?Math.max(arc(x,d),F+d):d,rond=(x,d)=>!!R&&arc(x,d)>=F+d;
  return{R,hw,rond:!!R,z,ang:(x,d=0)=>rond(x,d)?+(Math.asin(Math.max(-1,Math.min(1,x/(R+d))))*deg).toFixed(1):0,
    d:(x,q)=>!R?q:Math.min(Math.hypot(x,q+R)-R,Math.max(q-F,Math.hypot(x,q+R)-R>q-F?q-F:-1e9)),
    pt(x,d){return{x:r2(x),z:r2(z(x,d)),ry:this.ang(x,d)}},
    /* Ligne parallèle au bord, découpée en tronçons d'égale longueur */
    ligne(x0,x1,d,pas){if(!R)return[[x0,d],[x1,d]];const N=240,P=[];for(let i=0;i<=N;i++){const x=x0+(x1-x0)*i/N;P.push([x,z(x,d)])}const L=[0];for(let i=1;i<=N;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const n=Math.max(1,Math.round(L[N]/pas)),Q=[];let j=0;for(let k=0;k<=n;k++){const l=L[N]*k/n;while(j<N-1&&L[j+1]<l)j++;const t=(l-L[j])/Math.max(1e-9,L[j+1]-L[j]);Q.push([P[j][0]+(P[j+1][0]-P[j][0])*t,P[j][1]+(P[j+1][1]-P[j][1])*t])}return Q}}}
/* Ce qui se pose le long du bord : subs, enceintes au sol, effets et projecteurs posés */
export const auBord=o=>{const c=CAT[o.k];return!o.parent&&!o.lock&&!o.art&&o.p[1]<3.6&&(c.t==='sub'||c.t==='spk'&&o.p[1]<1.6||c.t==='sfx'&&!c.hang||c.t==='light'&&!!o.prm.floor)};
/* Matériel déjà posé tout droit : ramené sur la courbe, à la même distance du bord, et tourné avec elle. Rend les éléments changés */
export function epouser(m,objs){const B=bord(m),ch=[];if(!B.rond)return ch;const G={};for(const o of objs)if(auBord(o)&&Math.abs(o.p[0])<B.hw+2.5)(G[o.k+'|'+o.name.replace(/[\s,]*(jardin|cour|\d+)/g,'')]??=[]).push(o);
  const ec=l=>Math.max(...l)-Math.min(...l);
  for(const L of Object.values(G)){/* rangée posée tout droit, ou déjà sur la courbe mais pas tournée : on garde la lecture la plus régulière */
    const ax=new Set(L.map(o=>Math.round(Math.abs(o.p[0])*4))),dr=L.map(o=>B.d(o.p[0],o.p[2])),dz=L.map(o=>o.p[2]),paire=ax.size<2,Z=new Set(dz.map(z=>Math.round(z*5)));
    L.forEach((o,i)=>{const a=o.r[1]||0,x=o.p[0],ici=B.ang(x,dr[i]);if(CAT[o.k].t==='spk'&&Math.abs(a)>95)return;/* retour tourné vers un artiste */if(Math.abs(ici)>.2&&[0,62,-62,180].some(b=>Math.abs(a-ici-b)<1.5))return;/* déjà aligné */
      const courbe=paire?dr[i]<=3.2&&CAT[o.k].t==='spk':L.length>1&&Z.size>1&&ec(dr)<ec(dz),d=courbe?dr[i]:dz[i];if(d<-1.6||d>3.2)return;const q=B.pt(x,d),ry=+(a+q.ry).toFixed(1);if(Math.abs(q.z-o.p[2])<.02&&Math.abs(q.ry)<.2)return;o.p=[x,o.p[1],q.z];o.r=[o.r[0]||0,ry,o.r[2]||0];ch.push(o)})}
  return ch}
