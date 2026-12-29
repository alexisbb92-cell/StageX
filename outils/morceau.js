// Morceau d'essai original, composé et synthétisé dans l'appareil : électro mélodique à 122 BPM, avec montées, coupures et reprises.
const BPM=122,BT=60/BPM,SR=44100;
export const NOM='Faisceaux, morceau d’essai';
/* Structure en mesures : [mesures, basse, grosse caisse, charleston, arpège, nappe, voix, montée] */
const P=[[4,0,0,0,.35,.8,0,0],[8,.7,.75,.35,.6,.6,.5,0],[8,0,.35,.5,.9,.8,.9,1],[16,1,1,1,1,.8,1,0],[8,0,0,0,.25,1,1,0],[8,0,.4,.5,.9,.8,.9,1],[16,1,1,1,1,1,1,0],[4,0,0,0,.2,.9,0,0]];
const AC=[[45,[57,60,64,67]],[41,[57,60,65,69]],[48,[55,60,64,67]],[43,[55,59,62,67]]],f=n=>440*2**((n-69)/12);
export async function composer(){
  const bars=P.reduce((a,p)=>a+p[0],0),T=bars*4*BT+2,C=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,Math.ceil(T*SR),SR);
  let sd=11;const R=()=>(sd=sd*16807%2147483647)/2147483647,nz=C.createBuffer(1,SR*2,SR),nd=nz.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=R()*2-1;
  const gain=(v,d)=>{const g=C.createGain();g.gain.value=v;g.connect(d);return g},mst=C.createDynamicsCompressor();mst.threshold.value=-10;mst.ratio.value=5;mst.attack.value=.004;mst.release.value=.12;const out=gain(.92,C.destination);mst.connect(out);
  /* Réverbération courte, faite d'un bruit qui s'éteint */
  const ir=C.createBuffer(2,SR*1.8,SR);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(R()*2-1)*Math.exp(-i/SR*3.6)}const rv=C.createConvolver();rv.buffer=ir;rv.connect(gain(.32,mst));
  const pmp=gain(1,mst),wet=gain(.55,rv);pmp.connect(wet);/* musique : baisse à chaque coup de grosse caisse */
  const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+a+d)};
  const osc=(ty,fq,t,d,dst,det=0)=>{const o=C.createOscillator();o.type=ty;o.frequency.value=fq;o.detune.value=det;o.connect(dst);o.start(t);o.stop(t+d);return o};
  const bruit=(t,d,ty,fq,q,p,dst)=>{const s=C.createBufferSource(),b=C.createBiquadFilter(),g=gain(0,dst);s.buffer=nz;s.loop=true;b.type=ty;b.frequency.value=fq;b.Q.value=q;s.connect(b);b.connect(g);env(g,t,.001,p,d);s.start(t,(t*7)%1.5);s.stop(t+d+.05);return b};
  const kick=(t,v)=>{const g=gain(0,mst),o=osc('sine',150,t,.4,g);o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(47,t+.09);env(g,t,.002,.95*v,.32);bruit(t,.02,'highpass',2500,.5,.22*v,mst);if(v>.5){pmp.gain.setValueAtTime(.34,t);pmp.gain.linearRampToValueAtTime(1,t+BT*.72)}};
  const nappe=(t,d,N,v)=>{const lp=C.createBiquadFilter(),g=gain(0,pmp);lp.type='lowpass';lp.Q.value=.6;lp.frequency.setValueAtTime(500+500*v,t);lp.frequency.linearRampToValueAtTime(900+1500*v,t+d*.8);lp.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05*v,t+.12);g.gain.setValueAtTime(.05*v,t+d-.1);g.gain.linearRampToValueAtTime(0,t+d+.15);for(const n of N)for(const k of[-9,8])osc('sawtooth',f(n),t,d+.2,lp,k)};
  const arp=(t,n,v)=>{const lp=C.createBiquadFilter(),g=gain(0,pmp);lp.type='lowpass';lp.frequency.setValueAtTime(900+3600*v,t);lp.frequency.exponentialRampToValueAtTime(500,t+.22);lp.connect(g);env(g,t,.003,.13*v,.26);osc('sawtooth',f(n),t,.34,lp);osc('square',f(n+12),t,.34,lp,6)};
  /* Voix de synthèse : une voyelle chantée, sans paroles */
  const voix=(t,n,d,v)=>{const g=gain(0,pmp);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.42*v,t+.05);g.gain.setValueAtTime(.42*v,t+d*.7);g.gain.linearRampToValueAtTime(0,t+d);for(const[q,a,w]of[[640,1,8],[1150,.55,10],[2600,.22,12]]){const b=C.createBiquadFilter();b.type='bandpass';b.frequency.value=q;b.Q.value=w;const h=gain(a,g);b.connect(h);const o=osc('sawtooth',f(n),t,d,b),l=C.createOscillator(),lg=C.createGain();l.frequency.value=5.4;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(14,t+.3);l.connect(lg);lg.connect(o.detune);l.start(t);l.stop(t+d)}};
  const MEL=[[0,76,.9],[1,74,.45],[1.5,72,.9],[2.75,74,1.1]],MEL2=[[0,79,1.3],[1.5,76,.45],[2,74,.9],[3,72,.9]];
  let b0=0,bi=0;for(const[n,ba,ki,ch,ar,na,vo,mo]of P){for(let m=0;m<n;m++,bi++){const t0=(b0+m*4)*BT,[r,N]=AC[m%4],fin=mo&&m===n-1;
      if(na&&!(fin))nappe(t0,4*BT,N,na);
      for(let q=0;q<16;q++){const t=t0+q*BT/4,u=(m*16+q)/(n*16);
        if(ki&&q%4===0&&!(fin&&q>7)){if(!mo||m<n-2)kick(t,ki)}
        if(mo&&m>=n-3&&!(fin&&q>11)){const st=m===n-3?4:m===n-2?2:1;if(q%st===0)bruit(t,.09,'bandpass',1500+1800*u,.8,.1+.32*u,mst)}
        if(ki>.6&&q%8===4){bruit(t,.16,'bandpass',1700,.7,.42*ki,mst);bruit(t+.012,.12,'highpass',2400,.5,.16*ki,wet)}
        if(ch&&q%4===2)bruit(t,.1,'highpass',7800,.6,.2*ch,mst);if(ch>.6&&q%2===1)bruit(t,.03,'highpass',9500,.6,.09*ch,mst);
        if(ba&&q%4!==0){const lp=C.createBiquadFilter(),g=gain(0,pmp);lp.type='lowpass';lp.frequency.value=420;lp.Q.value=4;lp.connect(g);env(g,t,.004,.5*ba,.16);osc('sawtooth',f(r-12),t,.24,lp);osc('sine',f(r-12),t,.24,g)}
        if(ar&&!(fin&&q>11)&&[1,0,1,1,0,1,1,0,1,0,1,1,0,1,0,1][q])arp(t,N[(q*3+m)%4]+12*(q%5===0?1:0)+(q%7===3?12:0),ar*(mo?.4+.6*u:1))}
      if(vo&&!(fin))for(const[a,no,d]of m%2?MEL2:MEL)if(m%4!==3||a<2)voix(t0+a*BT,no-(m%4===1?0:m%4===3?2:0),d*BT,vo*.5);
      if(mo&&m===0){const d=(n*4-1)*BT,s=C.createBufferSource(),b=C.createBiquadFilter(),g=gain(0,mst);s.buffer=nz;s.loop=true;b.type='bandpass';b.Q.value=1.4;b.frequency.setValueAtTime(300,t0);b.frequency.exponentialRampToValueAtTime(8500,t0+d);s.connect(b);b.connect(g);g.gain.setValueAtTime(.001,t0);g.gain.exponentialRampToValueAtTime(.34,t0+d);g.gain.linearRampToValueAtTime(0,t0+d+.02);s.start(t0);s.stop(t0+d+.05)}
      if(m===0&&ki===1){bruit(t0,1.9,'highpass',3200,.4,.42,mst);const g=gain(0,mst),o=osc('sine',62,t0,1.6,g);o.frequency.exponentialRampToValueAtTime(30,t0+1.4);env(g,t0,.004,.75,1.4)}}
    b0+=n*4}
  const ab=await C.startRendering(),L=ab.getChannelData(0),Rr=ab.getChannelData(1),n=L.length;let pk=.01;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(Rr[i]));
  const k=.94*32767/pk,B=new ArrayBuffer(44+n*4),D=new DataView(B),W=(o,s)=>{for(let i=0;i<s.length;i++)D.setUint8(o+i,s.charCodeAt(i))};W(0,'RIFF');D.setUint32(4,36+n*4,true);W(8,'WAVEfmt ');D.setUint32(16,16,true);D.setUint16(20,1,true);D.setUint16(22,2,true);D.setUint32(24,SR,true);D.setUint32(28,SR*4,true);D.setUint16(32,4,true);D.setUint16(34,16,true);W(36,'data');D.setUint32(40,n*4,true);const O=new Int16Array(B,44);for(let i=0;i<n;i++){O[2*i]=L[i]*k;O[2*i+1]=Rr[i]*k}
  return new File([B],NOM+'.wav',{type:'audio/wav'})}
