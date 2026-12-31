/* Couche autonome de Plateau 3D : remplace les services de Claude par ceux de l'appareil.
   Projets, versions et salles : IndexedDB. Fichiers : partage du téléphone ou téléchargement. */
(()=>{
const EXE=location.hostname==='127.0.0.1',VERSION='2026.12.31.1';
const open=new Promise((r,j)=>{const q=indexedDB.open('plateau-docs',1);q.onupgradeneeded=()=>q.result.createObjectStore('d');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const tx=async(m,f)=>{const d=await open;return new Promise((r,j)=>{const t=d.transaction('d',m),q=f(t.objectStore('d'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>j(t.error)})};
const clean=x=>JSON.parse(JSON.stringify(x));
const all=async()=>{const[k,v]=await Promise.all([tx('readonly',s=>s.getAllKeys()),tx('readonly',s=>s.getAll())]);return k.map((p,i)=>[p,v[i]])};
const DB={doc:p=>({set:v=>tx('readwrite',s=>s.put(clean(v),p)),get:async()=>{const v=await tx('readonly',s=>s.get(p));return{id:p.split('/').pop(),exists:v!==undefined,data:()=>v}},delete:()=>tx('readwrite',s=>s.delete(p))}),
 collection:c=>({get:async()=>({docs:(await all()).filter(([p])=>p.startsWith(c+'/')&&!p.slice(c.length+1).includes('/')).map(([p,v])=>({id:p.slice(c.length+1),data:()=>v}))})})};
const TY={pdf:'application/pdf',zip:'application/zip',csv:'text/csv',json:'application/json',jpg:'image/jpeg',png:'image/png',mp4:'video/mp4',webm:'video/webm'};
async function saveFile(name,data){const b=data instanceof Blob?data:new Blob([data],{type:TY[name.split('.').pop().toLowerCase()]||'application/octet-stream'});
 if(!EXE&&matchMedia('(pointer:coarse)').matches&&navigator.canShare){const f=new File([b],name,{type:b.type||TY[name.split('.').pop()]||''});if(navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});return{status:'saved'}}catch(e){if(e.name==='AbortError')throw{code:'declined'}}}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return{status:'saved'}}
window.__auto=1;window.claude={use:async n=>n==='db'?open.then(()=>DB,()=>null):n==='downloads'?{save:({filename,data})=>saveFile(filename,data)}:null};
try{navigator.storage?.persist?.()}catch{}

/* ---- Sauvegarde complète : passe les projets d'un appareil à l'autre ---- */
async function backup(){const docs={};for(const[p,v]of await all())docs[p]=v;return JSON.stringify({plateau3d:'sauvegarde',version:1,le:new Date().toISOString(),docs})}
async function restore(o){let n=0;for(const[p,v]of Object.entries(o.docs||{})){if(!/^(projects|venues)\/[\w-]+(\/versions\/[\w-]+)?$/.test(p)||!v||typeof v!=='object'||typeof v.body!=='string')continue;try{JSON.parse(v.body)}catch{continue}
 const c=await tx('readonly',s=>s.get(p));if(c&&(c.updated||0)>=(v.updated||0))continue;await tx('readwrite',s=>s.put(clean(v),p));if(/^projects\/[^/]+$/.test(p))n++}return n}
const hint=t=>{const h=document.getElementById('hint');if(!h)return;h.textContent=t;h.hidden=false;clearTimeout(hint.t);hint.t=setTimeout(()=>h.hidden=true,6000)};
addEventListener('DOMContentLoaded',()=>{
 document.querySelectorAll('claude-share').forEach(e=>e.remove());
 const f=document.getElementById('fJson');let pass=false;
 f.addEventListener('change',async e=>{if(pass){pass=false;return}const x=f.files[0];if(!x)return;e.stopImmediatePropagation();let o=null;try{o=JSON.parse(await x.text())}catch{}
  if(o?.plateau3d==='sauvegarde'){f.value='';const n=await restore(o);document.getElementById('dlg').close?.();hint(n?n+' projet'+(n>1?'s':'')+' ajouté'+(n>1?'s':'')+'. Réouverture…':'Tous ces projets sont déjà sur cet appareil.');if(n)setTimeout(()=>location.reload(),1500);return}
  pass=true;f.dispatchEvent(new Event('change',{bubbles:true}))},true);
 /* Trois lignes de plus dans la fenêtre d'export */
 const box=document.getElementById('db');new MutationObserver(()=>{const l=box.querySelector('.ex');if(!l||l.dataset.au)return;l.dataset.au=1;
  const add=(t,d,k,fn)=>{const b=document.createElement('button');b.type='button';for(const[g,s]of[['b',t],['small',d],['i',k]]){const e=document.createElement(g);e.textContent=s;b.append(e)}b.onclick=e=>{e.stopPropagation();fn(b)};l.append(b)};
  add('Sauvegarder tous mes projets','Un seul fichier, à rouvrir sur un autre appareil','JSON',async()=>{try{await saveFile('Sauvegarde Plateau 3D.json',await backup())}catch{}});
  add('Restaurer une sauvegarde','Ajoute les projets sans effacer les vôtres','JSON',()=>f.click());
  add('Rechercher les mises à jour','Version '+VERSION,'',()=>{document.getElementById('dlg').close();maj()})}).observe(box,{childList:true,subtree:true})});

/* ---- Mises à jour ---- */
let ouvert=0,reg=null;
/* Bouton « Rechercher les mises à jour » : cherche tout de suite, dit ce qu'il trouve, puis propose l'installation */
async function maj(){if(ouvert)return;ouvert=1;const d=document.createElement('dialog');d.className='auto';d.innerHTML='<div class="dh"><h2>Mises à jour</h2><button type="button">Fermer</button></div><div style="padding:14px 18px 22px"><p>Version installée : '+VERSION+'</p><p id="mj2" role="status"></p><div class="acts"><button type="button" class="pri" id="mjb"></button></div></div>';document.body.append(d);
 const q=d.querySelector('#mj2'),b=d.querySelector('#mjb');let pret=null,occ=0;d.querySelector('.dh button').onclick=()=>d.close();d.onclose=()=>{ouvert=0;d.remove();if(pret)bandeau('Une nouvelle version est prête.',pret)};d.showModal();
 const dit=(t,l,f)=>{q.textContent=t;b.textContent=l||'Rechercher à nouveau';b.disabled=!f;b.onclick=f},fini=(v,act)=>{pret=act;dit('La version '+v+' est prête.','Installer maintenant',()=>{pret=null;b.disabled=true;q.textContent='Installation…';setTimeout(act,1600)})},rate=t=>dit(t,'',chercher);
 async function chercher(){if(occ)return;occ=1;dit('Recherche en cours…','Rechercher à nouveau',null);try{await(EXE?exe():site())}catch{rate('Impossible de vérifier : pas de connexion, ou le site ne répond pas.')}occ=0}
 async function exe(){let s=await(await fetch('/__etat')).json();if(!s.pret){if(!s.adresse)return rate('Aucune adresse de mise à jour enregistrée. Indiquez-la dans Réglages avancés.');s=await poster(s.adresse)}suite(s)}
 const poster=async a=>(await fetch('/__maj',{method:'POST',headers:{'X-Plateau':'1','Content-Type':'application/json'},body:JSON.stringify({adresse:a})})).json(),suite=s=>s.pret?fini(s.pret,installerExe):s.version!==VERSION?fini(s.version,()=>location.reload()):rate(s.etat);
 async function site(){const v=(await(await fetch('version.json?t='+Date.now(),{cache:'no-store'})).json()).version;if(v===VERSION)return rate('Vous avez la dernière version.');const go=()=>location.reload();
  if(!reg)return fini(v,go);dit('Téléchargement de la version '+v+'…','Rechercher à nouveau',null);await reg.update();const w=reg.installing||reg.waiting;
  if(w&&w.state!=='activated'&&!await new Promise(r=>{const f=()=>{if(w.state==='activated')r(1);if(w.state==='redundant')r(0)};w.addEventListener('statechange',f);f();setTimeout(()=>r(0),180000)}))return rate('Le téléchargement n’a pas abouti. Réessayez dans un instant.');fini(v,go)}
 if(EXE){const s=await(await fetch('/__etat')).json().catch(()=>({})),w=document.createElement('details');w.style.marginTop='16px';w.innerHTML='<summary>Réglages avancés</summary><form><label for="mja">Adresse du site des mises à jour<small style="display:block;color:var(--dim)">Laissez vide pour ne plus rien chercher.</small></label><input id="mja" type="url" placeholder="https://" style="width:100%;margin:8px 0"><div class="acts"><button>Enregistrer et chercher</button></div></form>';d.lastChild.append(w);const i=w.querySelector('input');i.value=s.adresse||'';w.querySelector('form').onsubmit=async e=>{e.preventDefault();dit('Recherche en cours…','',null);try{suite(await poster(i.value.trim()))}catch{rate('Impossible de vérifier maintenant.')}}}
 chercher()}
window.__plateauMaj=maj;
const installerExe=async()=>{await fetch('/__installer',{method:'POST',headers:{'X-Plateau':'1'}});location.reload()};
/* Programme Windows : propose la nouvelle version dès qu'elle est arrivée */
/* La nouvelle version s'affiche seule tant qu'on n'a rien touché ; sinon un bouton la propose, sans couper le travail en cours */
let touche=false;for(const e of['pointerdown','keydown'])addEventListener(e,()=>touche=true,{capture:true,once:true});
const bandeau=(t,act)=>{document.querySelector('.majb')?.remove();const b=document.createElement('div');b.className='majb';b.setAttribute('role','status');b.innerHTML='<span></span><button type="button" class="pri">Installer maintenant</button><button type="button">Plus tard</button>';b.firstChild.textContent=t;const[i,p]=b.querySelectorAll('button');p.onclick=()=>b.remove();i.onclick=()=>{i.disabled=true;setTimeout(act,1600)};b.style.cssText='position:fixed;left:50%;bottom:calc(92px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:60;display:flex;flex-wrap:wrap;justify-content:center;gap:10px;align-items:center;width:max-content;max-width:calc(100vw - 24px);box-sizing:border-box;padding:10px 14px;border-radius:24px;background:#24262b;color:#fff;box-shadow:0 10px 40px #000a';document.body.append(b)};
if(EXE){let vue='';const act=installerExe;const voir=async()=>{if(ouvert)return;try{const s=await(await fetch('/__etat')).json();if(s.pret&&s.pret!==vue){vue=s.pret;touche?bandeau('La version '+s.pret+' est prête.',act):act()}}catch{}};setTimeout(voir,1500);setInterval(voir,5000)}
if(!EXE&&'serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){const sw=navigator.serviceWorker,had=!!sw.controller;let vue=0;
 sw.addEventListener('message',e=>{if(e.data==='maj?')e.ports[0]?.postMessage('oui')});sw.startMessages?.();
 sw.addEventListener('controllerchange',()=>{if(!had||vue++||ouvert)return;touche?bandeau('Une nouvelle version est prête.',()=>location.reload()):location.reload()});
 sw.register('sw.js',{updateViaCache:'none'}).then(r=>{reg=r;r.update().catch(()=>{})}).catch(()=>{});
 /* L'appli reste souvent ouverte en arrière-plan : on revérifie à chaque retour, et toutes les dix minutes */
 const revoir=()=>{if(!document.hidden)reg?.update().catch(()=>{})};document.addEventListener('visibilitychange',revoir);setInterval(revoir,600000)}
})();
