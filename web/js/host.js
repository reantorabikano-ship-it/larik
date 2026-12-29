/* Jembatan ke perangkat: pembungkus Android bila ada, kalau tidak lewat peramban. */
const Host=(()=>{const H=window.LarikHost;let answer=null;
  const b64=b=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=no;r.readAsDataURL(b)});
  H?.rahasia(false); // halaman yang dimuat ulang selalu mulai dalam keadaan terkunci
  window.larikSaved=(ok,where)=>{answer?.([ok,where]);answer=null};
  return{android:!!H,
    // hasil: {where, share} bila tersimpan
    async save(name,blob){
      if(!H){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);return{}}
      if(!H.fileBegin(name,blob.type))throw Error('berkas');const N=786432; // kelipatan 3, supaya potongan base64 bisa disambung
      for(let i=0;i<blob.size;i+=N)if(!H.fileChunk(await b64(blob.slice(i,i+N))))throw Error('penuh');if(!H.fileClose())throw Error('berkas');
      const got=new Promise(r=>answer=r);H.fileDo('save');const[ok,where]=await got;if(!ok)throw Error('berkas');return{where,share:where?()=>H.fileDo('share'):null}},
    async copy(t){if(H)return H.copy(t);await navigator.clipboard.writeText(t)},
    awake(on){H?.awake(on)},
    // isi layar disembunyikan dari daftar aplikasi terbaru dan tangkapan layar
    rahasia(on){H?.rahasia(on)},
    bar(light,color){H?.bar(light,color)},
    // foto ke-i yang baru dipilih, dibaca langsung oleh Android. Dipakai bila WebView menolak membacanya
    async foto(i){if(!H)throw Error('foto');const r=await fetch(`masuk/foto?i=${i}&t=${Date.now()}`);if(!r.ok)throw Error('foto');return r.blob()},
    // teks yang dibagikan dari aplikasi lain. Kosong berarti pintasan Catat ide; null berarti tidak ada
    teks(){const t=H?.incomingText?.();return typeof t==='string'?t:null},
    incoming(){return H?.incoming()?fetch('masuk/berkas?'+Date.now()).then(r=>{if(!r.ok)throw Error('bukan');return r.blob()}).then(b=>new File([b],H.incomingName?.()||'')):null}}})();
if(!window.LarikHost&&'serviceWorker'in navigator&&isSecureContext)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
