// Sécurité du travail : brouillon écrit en continu sur l'appareil, copies tournantes, reprise après un arrêt brutal.
const NOM='stagex-securite',MAX=12,ECART=4*60e3;
export function makeSauve(X){
  let d0=null,tm=0,der='',derAt=0,copAt=0,noteAt=-1e9,suite=Promise.resolve(),dispo=true;
  const base=()=>d0||(d0=new Promise((ok,no)=>{const q=indexedDB.open(NOM,1);q.onupgradeneeded=()=>{q.result.createObjectStore('c',{keyPath:'k'})};q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}).catch(e=>{d0=null;dispo=false;throw e}));
  /* Une transaction par écriture : soit la copie est entière, soit l'ancienne reste */
  const tx=(m,f)=>base().then(d=>new Promise((ok,no)=>{const t=d.transaction('c',m),q=f(t.objectStore('c'));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error)}));
  const fiche=(k,b)=>{const S=X.S();return{k,id:S.id,name:S.name||'Projet sans nom',venue:S.venue,n:S.objs.length,at:Date.now(),body:b}};
  const marque=v=>X.LS.set('plateau.session',v);
  const session=()=>{const s=X.LS.get('plateau.session')||{};return s};
  async function ecrire(){tm=0;if(X.RO())return;const b=X.corps();if(b===der)return;const f=fiche('brouillon',b);try{await tx('readwrite',s=>s.put(f));der=b;derAt=f.at;if(f.at-copAt>ECART&&f.n){copAt=f.at;await copie(f)}}catch(e){dispo=false;/* Stockage refusé : dernier recours, le petit espace synchrone */X.LS.set('plateau.brouillon',b)}}
  async function copie(f){await tx('readwrite',s=>s.put({...f,k:'c'+f.at}));const l=(await liste()).filter(x=>x.k!=='brouillon');for(const x of l.slice(MAX))await tx('readwrite',s=>s.delete(x.k))}
  const liste=()=>tx('readonly',s=>s.getAll()).then(l=>l.sort((a,b)=>b.at-a.at)).catch(()=>[]);
  const A={get dispo(){return dispo},get at(){return derAt},
    note(){const p=()=>{noteAt=performance.now();suite=suite.then(ecrire,ecrire)};clearTimeout(tm);/* Première modification écrite sans attendre, les suivantes regroupées */if(performance.now()-noteAt>600)p();else tm=setTimeout(p,350);marque({...session(),propre:0,at:Date.now()})},
    tout(){clearTimeout(tm);suite=suite.then(ecrire,ecrire);return suite},
    async copier(){const S=X.S();await copie(fiche('x',X.corps()));copAt=Date.now()},
    garder:f=>copie(f).catch(()=>{}),liste,lire:k=>tx('readonly',s=>s.get(k)),
    /* Ouverture : dit si la session précédente s'est arrêtée brutalement, et combien de fois de suite */
    async debut(){const s=session(),brut=s.propre===0,suite=brut&&s.at&&s.n!=null?s.n+1:brut?1:0;marque({propre:0,at:Date.now(),n:suite});setTimeout(()=>marque({...session(),n:0}),45e3);const b=await tx('readonly',q=>q.get('brouillon')).catch(()=>null);if(b)copAt=(await liste()).find(x=>x.k!=='brouillon')?.at||0;return{brut,suite,b}},
    propre(v=1){marque({...session(),propre:v})}};
  /* Onglet fermé ou mis de côté : tout part avant la coupure */
  const partir=()=>{if(X.RO())return;A.tout();X.finir();A.propre(1)};
  addEventListener('pagehide',partir);document.addEventListener('visibilitychange',()=>{if(document.hidden)partir();else A.propre(0)});
  return A}
