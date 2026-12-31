// Moniteur : ce que coûte vraiment la scène, mesuré en continu, et les corrections utiles.
const fr=(v,d=0)=>v==null||!isFinite(v)?'–':v.toLocaleString('fr-FR',{maximumFractionDigits:d,minimumFractionDigits:d});
const mo=v=>v==null?null:v>=1e9?fr(v/1e9,2)+' Go':fr(v/1e6)+' Mo';
export function makeMoniteur(X){const R=X.R,gl=R.getContext(),N=120,T=new Float32Array(N),F=new Float32Array(N);let der={tri:0,dessins:0},i=0,n=0,t0=0,cpuS=0,gpuS=0,nb=0,dep=performance.now(),mes={fps:0,cpu:0,gpu:null,ms:0,js:0,rep:true},gms=0,dernier=0;
  const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');let q=null;const file=[];const dbg=gl.getExtension('WEBGL_debug_renderer_info'),carte=String(gl.getParameter(dbg?dbg.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||''),logiciel=/swiftshader|llvmpipe|software|basic render/i.test(carte);
  R.info.autoReset=false;let charge={ouverture:null,scene:null};
  const vider=()=>{while(file.length){const x=file[0];if(!gl.getQueryParameter(x,gl.QUERY_RESULT_AVAILABLE))break;file.shift();if(!gl.getParameter(ext.GPU_DISJOINT_EXT)){const v=gl.getQueryParameter(x,gl.QUERY_RESULT)/1e6;if(v<4000){gms=gms?gms*.8+v*.2:v;gpuS+=v}}gl.deleteQuery(x)}};
  const A={carte,logiciel,charge,ext:!!ext,
    debut(){R.info.reset();t0=performance.now();if(ext&&X.regarde()){vider();if(!q&&file.length<6){q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,q)}}},
    fin(){const t=performance.now(),d=t-t0;if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);file.push(q);q=null}der={tri:R.info.render.triangles,dessins:R.info.render.calls};F[i]=d;T[i]=dernier&&t-dernier<250?t-dernier:0;dernier=t;i=(i+1)%N;n++;nb++;cpuS+=d},
    raz(){q=null;file.length=0;gms=0},
    /* Chiffres de la dernière demi-seconde */
    lire(){const t=performance.now(),d=t-dep;if(d>400){if(ext)vider();let a=0,b=0,c=0,e=0;for(let k=0;k<Math.min(N,n);k++){const j=(i-1-k+N)%N;if(k<30){a+=F[j];b++;if(T[j]){c+=T[j];e++}}}mes={fps:nb/d*1000,cpu:Math.min(100,cpuS/d*100),gpu:ext?Math.min(100,gpuS/d*100):null,ms:e?c/e:0,js:b?a/b:0,gms:ext?gms:null,rep:nb<3};nb=0;cpuS=gpuS=0;dep=t}const m=performance.memory,inf=X.memoire();return{...mes,ram:m?m.usedJSHeapSize:null,ramMax:m?m.jsHeapSizeLimit:null,vram:inf.total,inf,objets:X.S().objs.length,vus:X.lots.st.vus,...der,tex:R.info.memory.textures,geo:R.info.memory.geometries,prog:R.info.programs?.length||0}},
    html(){return`<div class="mon"><canvas id="mnG" width="600" height="110" aria-label="Temps des dernières images"></canvas><p class="note" id="mnT"></p><dl class="kv" id="mnL"></dl><p class="note cg">Carte détectée : ${X.esc(carte.replace(/^ANGLE \((.*)\)$/,'$1').slice(0,110)||'inconnue')}</p></div><h3>Diagnostic</h3><div id="mnD"></div>`},
    vivre(el){const L=el.querySelector('#mnL');if(!L)return;const m=A.lire(),c=el.querySelector('#mnG'),g=c.getContext('2d'),st=getComputedStyle(document.documentElement),ac=st.getPropertyValue('--ac')||'#9ccaff';g.clearRect(0,0,600,110);const mx=Math.max(40,...F);g.strokeStyle='#ffffff26';g.lineWidth=1;g.beginPath();const y16=108-16.7/mx*100;g.moveTo(0,y16);g.lineTo(600,y16);g.stroke();g.fillStyle='#a9a6a1';g.font='500 17px Figtree,sans-serif';g.fillText('16,7 ms',4,y16-5);g.fillStyle=ac;for(let k=0;k<N;k++){const v=F[(i+k)%N];if(v)g.fillRect(k*5,108-v/mx*100,4,Math.max(1,v/mx*100))}
      el.querySelector('#mnT').textContent=m.rep?'Vue au repos : aucune image à recalculer.':'Temps de calcul des dernières images.';
      const l=[['Images par seconde',m.rep?'au repos':fr(m.fps)],['Temps par image',`${fr(m.js,1)} ms`],['Processeur (vue 3D)',fr(m.cpu)+' %'],['Carte graphique',m.gpu==null||!m.gms?'non fourni par ce navigateur':`${fr(m.gpu)} % (${fr(m.gms,1)} ms par image)`],['Mémoire vive (page)',m.ram==null?'non fourni par ce navigateur':mo(m.ram)],['Mémoire graphique, estimée',mo(m.vram)],['Éléments',`${fr(m.objets)}, ${fr(m.vus)} à l’image`],['Polygones dessinés',fr(m.tri)],['Appels de dessin',fr(m.dessins)],['Textures chargées',fr(m.tex)],['Niveau d’image',X.niveau()],['Ouverture du logiciel',charge.ouverture==null?'–':fr(charge.ouverture/1000,1)+' s'],['Chargement de la scène',charge.scene==null?'–':fr(charge.scene/1000,2)+' s']];
      L.innerHTML=l.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
      const d=A.diagnostic(m),h=d.length?d.map(x=>`<div class="al ${x.g>1?'err':'warnb'}"><b>${x.t}</b><span>${x.m}</span>${x.f?`<button data-rf="${x.k}">${x.f}</button>`:''}</div>`).join('')+(d.filter(x=>x.f).length>1?'<div class="acts"><button class="pri" data-rf="tout">Tout corriger</button></div>':''):'<p class="note ok">Rien à corriger : la scène tient dans les capacités mesurées de cet appareil.</p>',z=el.querySelector('#mnD');if(z.dataset.h!==h){z.innerHTML=h;z.dataset.h=h}},
    diagnostic(m=A.lire()){const l=[],P=X.P(),q=X.qn(),cible=P.fps?1000/P.fps:16.7,a=(k,g,t,mm,f)=>l.push({k,g,t,m:mm,f});
      if(logiciel)a('soft',2,'Carte graphique non utilisée','Le navigateur calcule la 3D avec le processeur. Activez l’accélération matérielle dans ses réglages, puis redémarrez-le.');
      const lent=m.js>cible*1.15||(m.gms||0)>cible*1.05;
      if((logiciel||(m.gms||0)>cible*1.05)&&q!=='faible')a('image',2,'Image trop lourde pour cet appareil',m.gms?`La carte graphique met ${fr(m.gms,1)} ms par image, pour ${fr(cible,1)} ms visées.`:'Les reflets et ombres de contact coûtent trop cher ici.','Alléger l’image');
      if(m.js>cible*1.15&&!logiciel)a('cpu',2,'Processeur saturé',`${fr(m.js,1)} ms de préparation par image pour ${fr(m.dessins)} appels de dessin.`,P.lod?'Simplifier plus tôt':'Activer le niveau de détail');
      if(!P.lod)a('lod',1,'Niveau de détail automatique coupé','Les objets lointains et hors champ sont dessinés en entier.','Le réactiver');
      if(m.tri>4e6&&P.lod)a('tri',1,'Beaucoup de polygones',`${fr(m.tri/1e6,1)} millions à l’image.`,'Simplifier plus tôt');
      const im=X.lourds();if(im.length)a('imp',1,'Modèle importé très lourd',`${X.esc(im[0].n)} : ${fr(im[0].t/1000)} 000 triangles.`,'Alléger ce modèle');
      if(P.omb===4096&&(lent||X.mobile))a('omb',1,'Ombres très fines','Une ombre de 4096 points prend 64 Mo de mémoire graphique.','Passer en précises');
      if(X.public_()>60&&lent)a('pub',1,'Salle très remplie',`Public à ${X.public_()} %.`,'Réduire à 40 %');
      if(m.ramMax&&m.ram>m.ramMax*.6||m.vram>(X.mobile?450e6:1800e6))a('mem',2,'Mémoire bientôt pleine',`${mo(m.ram)||'–'} de mémoire vive, ${mo(m.vram)} de mémoire graphique estimée.`,'Libérer la mémoire');
      if(X.sauve()===false)a('sv',2,'Copies de sécurité impossibles','Le navigateur refuse l’espace de stockage. Exportez le projet pour en garder une copie.');
      return l},
    corriger(k){const L=k==='tout'?A.diagnostic().filter(x=>x.f).map(x=>x.k):[k];for(const x of L)X.corriger(x)}};
  return A}
