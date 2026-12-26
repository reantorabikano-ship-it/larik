/* Bunyi kertas, dibuat langsung dari derau tanpa berkas suara. Desirnya mengikuti kecepatan lembar, jadi selalu seiring dan tidak pernah sama persis. */
const Bunyi=(()=>{let c=null,derau,src,lp,g,pan,istirahat=0,nada=0;const NADA=[293.7,329.6,370,440,493.9],acak=(a,b)=>a+Math.random()*(b-a);
  function siap(){if(!c){const A=window.AudioContext;if(!A)return false;c=new A({latencyHint:'interactive'});
      // serat kertas: derau lembut yang tebal tipisnya berubah tiap beberapa milidetik
      const n=c.sampleRate*4,b=derau=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let l=0,e=0,t=0,sisa=0;for(let i=0;i<n;i++){if(sisa--<=0){t=.25+Math.random()**3;sisa=c.sampleRate*acak(.006,.03)}e+=(t-e)*.004;l+=(Math.random()*2-1-l)*.45;d[i]=l*e}
      const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=420;lp=c.createBiquadFilter();lp.type='lowpass';lp.Q.value=.2;g=c.createGain();g.gain.value=0;pan=c.createStereoPanner();hp.connect(lp).connect(g).connect(pan).connect(c.destination);
      src=c.createBufferSource();src.buffer=derau;src.loop=true;src.connect(hp);src.start(0,acak(0,3))}
    if(c.state!=='running')c.resume();clearTimeout(istirahat);istirahat=setTimeout(()=>c.suspend(),6000);return true}
  return{
    // v: lebar halaman per detik, x: letak tepinya dari -1 (kiri) sampai 1 (kanan)
    desir(v,x){if(!Prefs.bunyi||!siap())return;const t=c.currentTime,k=Math.min(1,v/2.4);g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(.34*k**1.3,t,.022);g.gain.setTargetAtTime(0,t+.05,.05);lp.frequency.setTargetAtTime(900+2300*k,t,.03);pan.pan.setTargetAtTime(x*.3,t,.04)},
    // lembar mendarat: empuk seperti kain, dengan gaung kayu yang tipis. Nadanya tidak pernah berulang berurutan
    jatuh(kuat,x){if(!Prefs.bunyi||!siap())return;const t=c.currentTime,p=c.createStereoPanner(),s=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain(),o=c.createOscillator(),q=c.createGain();p.pan.value=x*.3;p.connect(c.destination);
      s.buffer=derau;f.type='lowpass';f.frequency.value=acak(620,1050);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.42*kuat*acak(.8,1),t+.008);a.gain.setTargetAtTime(0,t+.01,acak(.028,.045));s.connect(f).connect(a).connect(p);s.start(t,acak(0,3),.4);
      nada=(nada+1+Math.floor(Math.random()*4))%5;o.frequency.value=NADA[nada]*acak(.995,1.005);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(.022*kuat,t+.012);q.gain.setTargetAtTime(0,t+.014,.07);o.connect(q).connect(p);o.start(t);o.stop(t+.6);
      src.playbackRate.setTargetAtTime(acak(.82,1.12),t+.3,.01)},
    // jeda antara perintah dan bunyi yang terdengar, supaya pendaratan dimulai sedikit lebih awal
    get jeda(){return c?Math.min(.12,c.outputLatency||c.baseLatency||0):0}}
})();
