// Style « faisceaux synchronisés » : grands éventails, cage de lumière, vagues, treillis et plein feu, bleu profond, blanc et ambre.
// Chaque dessin renvoie [présence, couleur, angle latéral, angle vers le public, ouverture, gobo, strobe] ; un 8e terme donne une direction [côté, haut, public].
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),sm=x=>{x=cl(x,0,1);return x*x*(3-2*x)},mb=(a,n)=>((a%n)+n)%n;
export const PALF={cobalt:['#0a1cff','#ffffff','#f1f6ff'],aube:['#ff7a14','#fff0da','#ffffff'],minuit:['#0410c8','#6fa8ff','#ffffff']};
export const STYF={n:'électro mélodique',fixe:1,ch:{calme:['cobalt','minuit'],moyen:['cobalt','minuit'],montee:['aube'],plein:['cobalt','minuit']},
  pal:{iris:'cobalt',croisee:'aube',silhouette:'cobalt',treillis:'cobalt',pleinfeu:'cobalt',couronne:'cobalt'},
  jeu:{calme:['iris','cage','silhouette','vague'],moyen:['eclat','vague','iris','pas','cage','ailes'],montee:['croisee','pas','treillis'],plein:['horizon','ailes','couronne','eclat','iris','croisee','pas']}};
/* Temps minimal entre deux changements : ces dessins bougent déjà d'eux-mêmes */
export const PASF={iris:2,cage:2,silhouette:8,vague:4,pas:4,treillis:8,croisee:8,horizon:1,ailes:2,couronne:4};
/* Part de la lumière commandée par les coups du morceau */
export const COUPF={iris:.5,eclat:.8,ailes:.7,horizon:.55,pas:.35,cage:.3,treillis:.25,croisee:.35,couronne:.45,vague:.3,silhouette:0,pleinfeu:.2};
export const LEDF={iris:.15,eclat:.22,cage:.12,vague:.15,pas:.18,treillis:.12,silhouette:.03,ailes:.3,pleinfeu:1,horizon:.35,croisee:.18,couronne:.3};
export const SANSFOND={silhouette:1,pleinfeu:1};
/* Une lyre accrochée sous un pont ne tire pas vers le haut : elle s'arrête à l'horizontale */
const D=(g,x,y,z)=>[x,g.r==='rosace'?y:g.fl?Math.max(.06,y):Math.min(-.03,y),z],V=(p,c,d,zo=2.6,st)=>[p,c,0,0,zo,0,st,d];
const beam=g=>g.r==='haut'||g.r==='sol'||g.r==='rosace',anneau=g=>g.r==='cercle'||g.nc&&g.r==='haut';
export const TF={
  /* Éclat : tout part du centre, le front s'ouvre du milieu vers les bords */
  eclat:(g,v,b)=>{if(g.r==='lave'||g.r==='cote')return[.6,0,-g.u*30,6,44];if(!beam(g)&&g.r!=='cercle')return null;if(b*4<g.R*1.6-.25)return null;const A=v%4,k=A===1?.35:A===3?1.5:.9;if(A===2&&g.i%2)return V(.55,0,D(g,g.sa*1.2,g.ca*.5,.2),6);const y=g.r==='haut'?-.1-.55*(g.i%3)*(A===1?.4:1):g.ca*k;return V(1,g.i%4===3?0:2,D(g,g.r==='haut'?g.u*1.25:g.sa*1.15,y,A===3?.15:.5))},
  /* Iris : tout le pourtour vise le centre en bleu profond, pointes rouges sur les bords */
  iris:(g,v,b)=>{if(g.r==='lave'||g.r==='cote')return[.8,0,0,-8,46];if(g.r==='cercle')return V(.5,0,[-g.ex*.35,-1,-g.ez*.35],6);if(!beam(g))return null;const k=.55+.35*Math.sin(b*.7+v);return V(v%2===1&&g.i%2?.35:1,Math.abs(g.u)>.8&&g.i%2?'#ff3b2a':g.i%5===2?2:'#1f55ff',g.r==='haut'?D(g,-g.u*k,-1,.55-.25*(g.i%3)):g.r==='sol'?D(g,-g.u*.35,1,.35):D(g,-g.s,-g.ca*.9,.45),4)},
  /* Cage : l'anneau tombe droit, cylindre blanc autour de l'artiste, pied de scène en bleu */
  cage:(g,v,b)=>anneau(g)?(g.i<=b*g.n/2?V(1,2,[0,-1,0],2.5):null):g.r==='sol'?V(.75,0,D(g,g.u*.18,1,-.12),7):g.r==='lave'||g.r==='cote'?[.8,0,-g.u*20,0,46]:g.r==='rosace'&&v%2?V(.6,0,D(g,-g.s*1,.05+g.h*.25,-.35),4):g.r==='barre'?[.6,0]:null,
  /* Vague : jardin puis cour balaient le public en rangs serrés */
  vague:(g,v,b)=>{if(g.r==='lave'||g.r==='cote')return[.6,0,-g.u*24,4,42];if(!beam(g))return g.r==='cercle'?V(.35,0,[0,-1,0],5):null;const w=(b+v*4)*Math.PI/4,c=g.s||1,on=c>0?Math.sin(w):-Math.sin(w);return V(.3+.7*sm(.5+on),on>0?2:0,D(g,-c*.2+.95*Math.sin(w-g.p*.12),(g.fl?.55:g.r==='rosace'?.12:-.4)+.22*Math.cos(w),.95),3)},
  /* Pas à pas : une colonne après l'autre, de jardin à cour, tantôt rasante, tantôt dressée */
  pas:(g,v,b)=>{if(g.r==='lave'||g.r==='cote')return[.6,0,0,0,44];if(!beam(g))return g.r==='cercle'?(mb(Math.floor(b*2)-g.i,4)===0?V(.9,2,[0,-1,0],3):null):null;const N=6,c=Math.min(N-1,Math.floor((g.u+1)/2*N)),t=(b+v*4)*2,s=Math.floor(t),d=mb(s-(v%2?N-1-c:c),N);if(d>1)return V(.22,0,D(g,g.u*.3,g.fl?1:-1,.1),4);const bas=(s+c)%2;return V(d?.45:1,2,bas?D(g,g.u*.9,g.r==='rosace'?.05:g.fl?.12:-.15,.9):D(g,g.u*.25,g.fl?1:g.r==='rosace'?.9:-1,.2))},
  /* Treillis : les faisceaux se referment et se croisent au centre, de plus en plus serrés */
  treillis:(g,v,b)=>{const k=sm(b/7);if(g.r==='lave'||g.r==='cote')return[.5,0,g.u*30,0,40];if(g.r==='cercle')return V(.3+.7*k,2,[-g.u*.9*k,-1,.05],2.5);if(!beam(g))return g.r==='blinder'?[.25*k*k,2]:null;const s=g.i%2?1:-1;return V(.45+.55*k,2,g.r==='rosace'?D(g,-g.s,(g.h-.5)*-1.3*k+s*.35,.05):D(g,-g.u*(.25+1.1*k)+s*.22,g.fl?1:-1,.12),2.4)},
  /* Silhouette : un seul faisceau sur l'artiste, l'anneau descend marche après marche */
  silhouette:(g,v,b)=>g.solo?[1,2,0,0,5,0,0,g.solo]:g.r==='cercle'?(g.p<=Math.floor(b)-2?V(.4,0,[g.ex*(1.4-.2*Math.min(6,Math.floor(b)-2)),-1,g.ez*(1.4-.2*Math.min(6,Math.floor(b)-2))],2.5):null):null,
  /* Ailes : deux grands V blancs s'ouvrent vers le haut, cœur bleu */
  ailes:(g,v,b)=>{const o=[1,.45,1.5,.8][v%4]*sm(.25+b/1.2);if(g.r==='sol')return V(1,2,D(g,(g.s||1)*(.12+1.15*Math.abs(g.u))*o,1,.12));if(g.r==='rosace')return V(1,2,D(g,g.s*(.5+o),.35+g.h*.75,.15));if(g.r==='haut')return g.i%2?V(.7,0,D(g,-g.u*.3,-1,-.25),9):null;return g.r==='lave'||g.r==='cote'?[.85,0,0,-14,46]:g.r==='cercle'?V(.6,0,[g.ex*.7,-1,g.ez*.7],7):null},
  /* Plein feu : blinders et stroboscopes, puis retombée */
  pleinfeu:(g,v,b)=>g.r==='strobe'?(b<1?[1,2,,,,,9]:null):g.r==='blinder'?[cl(1.15-b*.4,0,1),2]:g.r==='lave'||g.r==='cote'?[1,2,-g.u*10,34,46]:g.r==='barre'?[1,2]:beam(g)?V(1,2,D(g,g.sa*.9,g.fl?.5:-.25,.9),5):g.r==='cercle'?V(1,2,[g.ex*.3,-1,g.ez*.3],5):null,
  /* Horizon : éventails blancs rasants sur un cœur bleu profond */
  horizon:(g,v,b)=>{const A=v%2;if(g.r==='lave'||g.r==='cote')return[1,0,0,-16,48];if(g.r==='cercle')return V(.7,0,[0,-1,-.1],12);if(g.r==='haut')return g.i%2===A?V(.95,2,D(g,g.u*1.5,-.32-.12*(g.i%3),.45)):V(.6,0,D(g,-g.u*.25,-1,-.45),8);if(g.r==='sol')return V(1,A&&g.i%2?0:2,D(g,g.u*(A?2.2:1.5),A?.45:.28,.4));return g.r==='rosace'?V(A===g.l%2?1:.35,A===g.l%2?2:0,D(g,g.s*(A?1.1:-.5),(g.h-.4)*.35,.75)):null},
  /* Croisée : ambre et blanc se croisent en montant ensemble */
  croisee:(g,v,b)=>{const k=sm(b/7),s=g.i%2?1:-1;if(g.r==='lave'||g.r==='cote')return[.75,0,-g.u*20,0,46];if(g.r==='cercle')return V(.8,g.i%2?0:2,[g.ex*k*1.2,-1,g.ez*k*1.2],3);if(!beam(g))return g.r==='barre'?[.6,0]:null;return V(.95,g.i%2?0:2,D(g,g.r==='rosace'?-g.s*.9:s*.75,g.r==='rosace'?-.5+1.2*k:g.fl?.25+1.1*k:-1.2+1.05*k,.35),3)},
  /* Couronne : anneau vertical, cœur bleu, éventails ambre et blancs jusqu'aux bords */
  couronne:(g,v,b)=>{if(g.r==='cercle')return V(1,2,[g.ex*.12*(v%3),-1,g.ez*.12*(v%3)],2.6);if(g.r==='lave'||g.r==='cote')return[1,0,0,-12,48];if(!beam(g))return null;const e=Math.abs(g.u),o=.7+.5*(v%2);if(g.nc&&g.r==='haut'&&e<.5)return V(1,2,[0,-1,0]);return V(1,g.r==='sol'&&e<.35?0:e>.55?'#ffab45':2,g.r==='rosace'?D(g,g.s*1,(g.h-.45)*1.5*o,.3):D(g,(g.s||1)*(.1+1.2*e)*o,g.fl?1:-.8,.3))}};
export const TOTF={iris:(q,v,b)=>q.up?[1,'#1f55ff',-q.x*(20+10*Math.sin(b*.7)),-18,4]:[.55,0,q.c*56,0,26],eclat:(q,v,b)=>q.up?[1,v%4===2?0:2,q.x*(24+16*(v%2)),0,3]:[.45,0,q.c*60,0,26],cage:(q,v,b)=>q.up?(v%2?[.8,0,0,0,3]:null):[.35,0,q.c*50,0,30],
  vague:(q,v,b)=>q.up?[.9,2,34*Math.sin((b+v*4)*Math.PI/4-q.k*.5),0,3]:[.4,0,q.c*60,0,26],pas:(q,v,b)=>mb(Math.floor((b+v*4)*2)-q.k,Math.max(4,q.K))<2?(q.up?[1,2,0,0,3]:[.9,2,q.c*62,0,20]):null,
  treillis:(q,v,b)=>q.up?[.4+.6*sm(b/7),2,-q.x*46*sm(b/7),0,3]:null,silhouette:()=>null,ailes:(q,v,b)=>q.up?[1,2,q.x*[40,18,56,34][v%4],0,3]:[.6,0,q.c*60,0,26],
  pleinfeu:(q,v,b)=>[1,2,q.up?q.c*26:q.c*66,0,q.up?5:28],horizon:(q,v,b)=>q.up?[1,v%2?0:2,q.c*62,0,3]:[.7,0,q.c*64,0,22],croisee:(q,v,b)=>q.up?[1,q.c>0?0:2,q.c*(60-45*sm(b/7)),0,3]:[.6,0,q.c*58,0,22],
  couronne:(q,v,b)=>q.up?[1,2,0,0,2.6]:[.8,q.h>.6?'#ffab45':0,q.c*62,0,20]};
