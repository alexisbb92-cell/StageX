// Show à l'américaine en scène centrale : quatre côtés identiques, chacun tourné vers son public, autour d'un écran LED cylindrique.
import {CAT} from './data.js';
import {analyse} from './rigging.js';
import {arcDe} from './items3d.js';
import {rappelsAir,totemsRappel,viser} from './kitson.js';
import {anneau,autour} from './barriere.js';
import {places,totems} from './usa.js';
const rad=Math.PI/180,r2=v=>+v.toFixed(2),r3=v=>+v.toFixed(3);
export function americain360({V,mk,hangAt,evenU,motTop,base,arcPont}){
  const m=V.v.m,w=m.stageW,dp=-m.backZ,zc=m.backZ/2,R0=Math.min(w,dp)/2,rond=!!m.rond,air=!!m.open,H=Math.min(15,m.gridH-1.5),out=[],cnt={},nm=b=>b+' '+(cnt[b]=(cnt[b]||0)+1),P0=Math.min(4,r2(R0*.5)),ph=.8,uid=()=>'t36'+Math.random().toString(36).slice(2,9),M=(k,p,q={},x={})=>{const o=mk(k,p.map(r3),q,x);out.push(o);return o};
  /* Un côté : repère local, z = 0 au bord de scène, z positif vers son public */
  const cote=k=>{const a=k*90,t=a*rad,C=Math.round(Math.cos(t)),S=Math.round(Math.sin(t)),e=(k%2?w:dp)/2,h=(k%2?dp:w)/2,vers=(x,z)=>[x*C+(z+e)*S,zc-x*S+(z+e)*C],de=(X,Z)=>{const b=Z-zc;return[X*C-b*S,X*S+b*C-e]},X=[m.xA??-m.hallW/2,m.xB??m.hallW/2],Z=[m.zMin??m.backZ,m.hallBack],L=X.flatMap(x=>Z.map(z=>de(x,z))),seats=[];
    V.seats.forEach(s=>{const[x,z]=de(s.x,s.z);if(z>0&&Math.abs(x)/h<(z+e)/e+.02)seats.push({...s,x,z})});
    const loc={...V,seats,v:{...V.v,m:{...m,stageW:2*h,frameW:2*h,backZ:-2*e,hallW:2*Math.max(...L.map(q=>Math.abs(q[0]))),hallBack:Math.max(...L.map(q=>q[1])),zE:0}},rg:k?{x:0,z:-999,w:0,d:0,y:0}:V.rg,sol:(x,z,y)=>V.sol(...vers(x,z),y),haut:(x,y,z)=>{const q=vers(x,z);return V.haut(q[0],y,q[1])},loin:(p,d,f)=>{const q=vers(p[0],p[2]);return V.loin([q[0],p[1],q[1]],[d[0]*C+d[2]*S,d[1],-d[0]*S+d[2]*C],f)}};
    return{k,a,e,h,V:loc,g:[],fin(){for(const o of this.g){const[x,z]=vers(o.p[0],o.p[2]);o.p=[r3(x),o.p[1],r3(z)];o.r=[o.r[0]||0,+((((o.r[1]||0)+a+540)%360)-180).toFixed(1),o.r[2]||0];if(CAT[o.k].t==='light')o.prm.sec=a;out.push(o)}}}};
  /* Centre : estrade à quatre escaliers, chanteuse, écran cylindrique au-dessus */
  M('estrade',[0,0,zc],{w:P0,h:ph,d:P0},{name:'Estrade centrale'});
  const dm=rond?R0*.66:R0-1.4,D=2*Math.max(1.6,Math.min(6,dm-2)),yb=Math.min(6,Math.max(4.2,H*.42)),he=Math.max(1.5,Math.min(5,Math.floor((H-1.7-yb)*2)/2));
  {const o=M('g500',[0,yb,zc],{rd:1,dia:D,arc:360,sens:1,rep:4,rows:Math.round(he/.5),cols:1,pose:'susp'},{name:'Écran 360°',grp:uid()}),A=arcDe(CAT.g500,D,360);o.prm.cols=A.n;o.prm.h=he;out.push(...arcPont(o))}
  /* Cercle de faisceaux, au-dessus de l'écran */
  {const y=Math.min(H+.9,m.gridH-.9),dia=Math.max(4,Math.min(12,2*Math.floor(dm-1.2))),c=M('ring40',[0,y,zc],{dia,len:Math.PI*dia},{name:'Cercle 40'});for(const u of evenU(c,dia>8?8:6)){const q=mk('cm500',[0,0,0],{},{name:nm('Moteur')});hangAt(q,c,u);q.prm.top=motTop(q.p);out.push(q)}const n=Math.round(dia/2)*4;for(let i=0;i<n;i++){const o=mk(i%2?'ledbeam150':air?'ipointe':'pointe',[0,0,0],{},{name:nm(i%2?'Wash cercle':'Beam cercle')});hangAt(o,c,-c.prm.len/2+c.prm.len*(i+.5)/n);out.push(o)}}
  /* Bord de scène rond : une seule couronne LED */
  const nr=Math.floor((m.lift-.05)/.5);if(nr>0&&rond){const o=M('g500',[0,-m.lift+(m.lift-nr*.5)/2,zc],{rd:1,dia:w+.3,arc:360,sens:1,rep:Math.max(4,Math.min(48,4*Math.round(Math.PI*w/(nr*.5)/1.78/4))),rows:nr,cols:1,pose:'sol'},{name:'Bord de scène LED'});o.prm.cols=arcDe(CAT.g500,w+.3,360).n;o.prm.h=nr*.5}
  const ar0=base.find(o=>CAT[o.k].t==='array'),F4=[0,1,2,3].map(cote),N=V.seats.length;
  for(const c of F4){const{V:W,h,e,g,k}=c,A=(q,p,prm={},x={})=>{const o=mk(q,p.map(r3),prm,x);g.push(o);return o},two=f=>{for(const s of[-1,1])f(s,s<0?'gauche':'droite')},hx=rond?R0*.66:h-.9,n4=' '+(k+1),
      bd=(x,d)=>{if(!rond)return{x,z:d,ry:0};const R=R0+d;return{x,z:Math.sqrt(Math.max(0,R*R-x*x))-R0,ry:Math.asin(Math.max(-1,Math.min(1,x/R)))/rad}},nez=(q,x,d,prm={},y={})=>{const b=bd(x,d);return A(q,[b.x,0,b.z],prm,{...y,ry:+((y.ry||0)+b.ry).toFixed(1)})};
    A('escalier',[0,0,P0/2+.6-e],{w:Math.min(1.8,P0*.6),h:ph,d:1.2},{name:'Escalier'+n4});
    /* Allée LED au sol, du centre vers le public */
    {const z1=-1.9,l=Math.floor((e+z1-P0/2-1.35)/.5);if(l>1){const o=A('gsol',[0,.01,z1],{cols:4,rows:l},{name:'Allée LED'+n4});o.r=[-90,0,0]}}
    if(nr>0&&!rond){const q=Math.floor((2*h-.6)/.5);A('g500',[0,-m.lift+(m.lift-nr*.5)/2,.08],{cols:q,rows:nr},{name:'Bord de scène LED'+n4})}
    /* Pont du côté : le nombre de moteurs monte tant que la travée sort de la table */
    {const z=rond?-(R0-dm):-1.4,tot=2*((rond?dm:h-1.4)-.55),ns=Math.ceil(tot/20.4),sl=Math.max(4,Math.floor((tot-(ns-1)*.6)/ns*2)/2),mix=[[air?'perseobeam':'megapointe',5,'Beam pont','haut'],['spiider',4,'Wash pont','lave'],['jdc1',2,'Strobe'],['blind4',2,'Blinder'],['esprite',2,'Spot face','face']];
      for(let i=0;i<ns;i++){let best=null;for(let q=sl>10?3:2;q<9;q++){const L=[],t=mk('h40v',[r2((i-(ns-1)/2)*(sl+.6)),r2(H),r2(z)],{len:sl},{name:'Pont côté'+n4+(ns>1?', '+(i+1):'')}),B=mix.map(([x,y,l,rl])=>({x,l,rl,c:Math.max(1,Math.round(y*Math.min(1.25,sl/12))),d:0})),nn=B.reduce((s,b)=>s+b.c,0);L.push(t);for(const u of evenU(t,q)){const b=mk('mv500',[0,0,0],{},{name:'Moteur asservi'});hangAt(b,t,u);b.prm.top=motTop(b.p);L.push(b)}
          for(let j=0;j<nn;j++){const b=B.reduce((x,y)=>(y.d+.5)/y.c<(x.d+.5)/x.c?y:x);b.d++;const o=mk(b.x,[0,0,0],b.rl?{rl:b.rl}:{},{name:b.l});hangAt(o,t,-sl/2+.7+(sl-1.4)*(nn>1?j/(nn-1):.5));L.push(o)}best=L;const al=analyse(L,V.v);if(!al.al.some(e=>e.l==='err')&&!(al.R[t.id]?.spans||[]).some(s=>s.st!=='ok'))break}best.forEach(o=>{if(CAT[o.k].t!=='truss')o.name=nm(o.name)});g.push(...best)}}
    /* Diffusion : deux lignes par côté, ouvertes vers les angles, subs au pied de la scène */
    if(ar0)two((s,n)=>{const x=hx*(rond?.62:.6),b=bd(x*s,1.3),y=Math.min(ar0.p[1],m.gridH-1.2),q=A(ar0.k,[b.x,r2(y),b.z],{...ar0.prm},{ry:+(b.ry+s*(rond?0:16)).toFixed(1),name:`Façade côté${n4} ${n}`});const t=(q.r[1])*rad,ct=Math.cos(t),st=Math.sin(t);viser({...W,seats:W.seats.map(u=>({...u,x:q.p[0]+(u.x-q.p[0])*ct-(u.z-q.p[2])*st,z:q.p[2]+(u.x-q.p[0])*st+(u.z-q.p[2])*ct}))},q);const o=A(CAT[ar0.k].kg*q.prm.n>420?'cm1000':'cm500',[q.p[0],q.p[1]+.02,q.p[2]],{},{parent:q.id,name:nm('Moteur façade')});o.prm.top=m.gridH});
    const ns=R0>9?2:1;two((s,n)=>{for(let i=0;i<ns;i++){const b=bd(s*(hx*.24+i*1.5),.85);A('ks21',[b.x,-m.lift,b.z],{gain:-22},{ry:+b.ry.toFixed(1),name:`Sub côté${n4} ${n} ${i+1}`})}});
    two((s,n)=>{const b=bd(s*hx*.45,-.5);A('x12',[b.x,.02,b.z],{gain:-30,tilt:-2},{ry:+b.ry.toFixed(1),name:'Front fill'})});
    /* Lumière au sol, lasers vers le ciel */
    const nf=R0>9?6:4;for(let i=0;i<nf;i++)nez(air?'ipointe':'megapointe',(i/(nf-1)*2-1)*hx*.92,-1.55,{floor:1,tilt:20,zoom:4},{name:nm('Beam sol')});
    const nz=Math.max(2,2*Math.round(hx/5));for(let i=0;i<nz;i++)nez(i%2?'sunstrip':'barled',((i+.5)/nz*2-1)*hx*.8,-1.02,{floor:1,tilt:12},{name:nm('Rampe de nez')});
    if(R0>6)two(s=>nez('laser',s*hx*.7,-2.4,{floor:1,tilt:35},{name:nm('Laser')}));
    /* Effets : les mêmes de chaque côté */
    const sp=R0>9?[.12,.38,.62,.86]:[.3,.8];for(const u of sp)two(s=>nez('sparkular',s*u*hx,-.4,{H:4},{name:nm('Sparkular')}));
    two(s=>nez('co2jet',s*hx*.5,-.78,{H:Math.min(6,Math.floor(H)-1)},{name:nm('CO₂')}));
    if(m.gridH>=9.5&&R0>7)two(s=>nez('stageflame',s*hx*.74,-.75,{H:m.gridH>12?4:3},{name:nm('Flamme')}));
    two(s=>nez('blaster',s*hx*.97,-.75,{tilt:24,H:12},{ry:-s*30,name:nm('Confettis')}));
    A('viper',[hx*.55,0,-e*.45],{},{name:nm('Brouillard')});
    /* Public : rappels en l'air, totems et ponts au-dessus des places de ce côté */
    const fond=W.v.m.hallBack,EV=[];if(air){const q=totemsRappel(W,mk,hangAt,uid,Math.max(6,h*.9),Math.min(fond*.5,38),['côté'+n4+' gauche','côté'+n4+' droite'],EV);if(q){g.push(...q.o);EV.push([q.x,q.y,q.z,2.8,1.6])}}
    else if(fond>45)g.push(...rappelsAir(W,mk,uid,{}).o.map(o=>{o.name=o.name.replace(/^(Rappel|Moteur rappel)/,'$1 côté'+n4);return o}));
    let Hs=99;if(!air){const z=8.5;for(const x of[-8,0,8])Hs=Math.min(Hs,Math.max(0,H-1.5+W.haut(x,H-1.5,z)-1.4));Hs=r2(Math.min(Hs,H+2));const sol=[-8,0,8].every(x=>W.loin([x,Hs,z],[0,-1,0],80)>7);if(Hs>7&&sol){const t=mk('h40v',[0,Hs,z],{len:16,tot:1},{name:'Pont public'+n4}),L=[t];for(const u of evenU(t,4)){const b=mk('cm500',[0,0,0],{},{name:nm('Moteur')});hangAt(b,t,u);b.prm.top=motTop(b.p);L.push(b)}['perseo','spiider','blind8','jdc1','perseo','jdc1','blind8','spiider','perseo'].forEach((x,i,T)=>{const o=mk(x,[0,0,0],{},{name:nm({perseo:'Spot salle',spiider:'Wash salle',blind8:'Blinder',jdc1:'Strobe'}[x])});hangAt(o,t,-7.3+14.6*i/(T.length-1));L.push(o)});g.push(...L)}}
    const nt=N>14000?4:2,PT=places(W,nt,0,Math.min(50,fond-3),EV);totems({A,nm,r2,air,xl:1,N,tk:'tour52',hx:air?16:Math.min(14,(Hs<99?Hs:H)-V.fy-1.6),PT,n0:k*nt});PT.forEach((p,i)=>g.push(...anneau(mk,W,p.x,p.y,p.z,1.25,1.25,'totem '+(k*nt+i+1),'')));
    c.fin()}
  out.push(...autour(mk,V,uid,out));
  /* Équipe : chacun regarde un côté différent, deux retours devant chaque musicien */
  const P=(q,l,x,y,z,ry,ret)=>{const o=M('artiste',[x,y,z],{who:q},{name:nm(l).replace(/ 1$/,''),ry:+((ry+540)%360-180).toFixed(1)});if(ret)for(const s of[-1,1]){const a=ry*rad,f=M('x12',[x+s*.55*Math.cos(a)+1.05*Math.sin(a),y,z-s*.55*Math.sin(a)+1.05*Math.cos(a)],{tilt:-35,gain:-32},{ry:+((ry+180+s*18+540)%360-180).toFixed(1),name:`Retour ${o.name}, ${s<0?'jardin':'cour'}`});f.art=o.id}return o},au=(a,r)=>[r*Math.sin(a*rad),0,zc+r*Math.cos(a*rad)];
  P('chanteuse','Chanteuse',0,ph,zc,0,1);const nd=R0>9?8:4,rd=Math.max(P0*.72+1,R0*.5);for(let i=0;i<nd;i++){const a=i*360/nd+(nd>4?22.5:45);P('danseuse','Danseuse',...au(a,rd),a)}
  const rm=Math.max(P0*.72+.7,R0*.36);if(R0>6){P('guitariste','Guitariste',...au(135,rm),135,1);P('musicien','Musicien',...au(315,rm),315,1)}
  /* Ce qui est au centre se partage entre les quatre côtés */
  for(const o of out)if(CAT[o.k].t==='light'&&o.prm.sec==null)o.prm.sec=((Math.round(Math.atan2(o.p[0],o.p[2]-zc)/rad/90)%4)+4)%4*90;
  return out}
