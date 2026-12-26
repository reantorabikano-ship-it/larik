/* Bunyi kertas katun tebal di ruang baca kecil, dibuat dari derau tanpa berkas suara. Desirnya mengikuti kecepatan lembar, jadi selalu seiring dan tidak pernah sama persis.
   Tenaganya sengaja berpusat di 250 sampai 1200 Hz: di atasnya terdengar seperti plastik, di bawahnya hilang di pengeras suara HP. */
const Bunyi=(()=>{let c=null,derau,src,l1,l2,g,pan,ruang,istirahat=0,warna=0;const acak=(a,b)=>a+Math.random()*(b-a),saring=(type,f,Q=.5)=>new BiquadFilterNode(c,{type,frequency:f,Q});
  function siap(){if(!c){if(!window.AudioContext)return false;c=new AudioContext({latencyHint:'interactive'});const sr=c.sampleRate,n=sr*5,d=(derau=c.createBuffer(1,n,sr)).getChannelData(0);
      // derau gelap yang mengombak pelan. Ombak yang lebih rapat dari 90 milidetik terdengar seperti kantong plastik
      let l=0,a=1,b=1,i=0,p=1,k=0;for(;i<n;i++,k++){if(k>=p){a=b;b=acak(.65,1);p=sr*acak(.09,.26);k=0}l+=(Math.random()*2-1-l)*.12;d[i]=l*(a+(b-a)*(.5-.5*Math.cos(Math.PI*k/p)))}
      // ruang kecil yang redup: melebur semua tepi suara
      ruang=c.createConvolver();const m=sr*.42|0,r=c.createBuffer(2,m,sr);for(let s=0;s<2;s++){const q=r.getChannelData(s);let z=0;for(let j=0;j<m;j++){z+=(Math.random()*2-1-z)*.16;q[j]=z*Math.min(1,j/(sr*.012))*Math.exp(-j/(sr*.085))}}ruang.buffer=r;ruang.connect(new GainNode(c,{gain:.55})).connect(c.destination);
      l1=saring('lowpass',600);l2=saring('lowpass',600);g=new GainNode(c,{gain:0});pan=c.createStereoPanner();pan.connect(c.destination);pan.connect(ruang);
      src=new AudioBufferSourceNode(c,{buffer:derau,loop:true});src.connect(saring('highpass',230)).connect(l1).connect(l2).connect(g).connect(pan);
      // bisik serat yang sangat tipis, tanpa ini yang terdengar angin, bukan kertas
      src.connect(saring('bandpass',2300,.6)).connect(new GainNode(c,{gain:.22})).connect(g);src.start(0,acak(0,4))}
    if(c.state!=='running')c.resume();clearTimeout(istirahat);istirahat=setTimeout(()=>c.suspend(),6000);return true}
  return{
    // v: lebar halaman per detik, x: letak tepinya dari -1 (kiri) sampai 1 (kanan). Datang dan perginya landai, dan gerak cepat tidak dibuat jauh lebih keras
    desir(v,x){if(!Prefs.bunyi||!siap())return;const t=c.currentTime,k=v/(v+1.1),f=(520+780*k)*(1+warna);g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(.62*k*k,t,.055);g.gain.setTargetAtTime(0,t+.06,.11);l1.frequency.setTargetAtTime(f,t,.07);l2.frequency.setTargetAtTime(f*1.25,t,.07);pan.pan.setTargetAtTime(x*.25,t,.08)},
    // lembar rebah di tumpukannya: tepukan telapak tangan di sampul kain, tanpa ketukan
    jatuh(kuat,x){if(!Prefs.bunyi||!siap())return;const t=c.currentTime,s=new AudioBufferSourceNode(c,{buffer:derau,playbackRate:acak(.8,1.1)}),a=new GainNode(c,{gain:0}),p=new StereoPannerNode(c,{pan:x*.25});
      a.gain.setTargetAtTime(kuat*acak(.52,.68),t,.014);a.gain.setTargetAtTime(0,t+.035,acak(.045,.07));s.connect(saring('bandpass',acak(290,400),.9)).connect(saring('lowpass',750)).connect(a).connect(p);p.connect(c.destination);p.connect(ruang);s.start(t,acak(0,4),.7);
      warna=acak(-.14,.14);src.playbackRate.setTargetAtTime(acak(.8,1.1),t+.5,.05)},
    // jeda antara perintah dan bunyi yang terdengar, supaya pendaratan dimulai sedikit lebih awal
    get jeda(){return c?Math.min(.12,c.outputLatency||c.baseLatency||0):0}}
})();
