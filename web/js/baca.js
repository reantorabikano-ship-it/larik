/* Cara membaca lain: menggulir, mimbar, dan membagikan. */
function prose(host,a,o={}){const em=(p,t)=>{const n=(t.match(/\*/g)||[]).length;if(n%2){p.textContent=t;return p}t.split('*').forEach((s,i)=>s&&p.append(i%2?el('em',{},s):s));return p},out=[];
  a.secs.forEach((s,i)=>{if(!(s.t||'').trim()&&!s.foto||o.noref&&s.ref)return;const h=a.kind==='diary'?tgl(s.d):a.kind==='buku'?s.h||`Bab ${i+1}`:s.ref?'Catatan rujukan':a.kind==='naskah'?s.h:'';if(h)out.push(el('h3',{},h));
    if(s.foto){const im=el('img',{alt:'Foto '+h});Store.get('foto',s.foto.id).then(r=>{if(r)im.src=URL.createObjectURL(r.blob)});out.push(im)}
    for(const t of paras(s.t))out.push(t==='//'?el('p',{className:'jd','aria-label':'Jeda'},'•••'):em(el('p',ARAB.test(t)?{dir:'rtl'}:{}),t))});
  if(!out.length)out.push(el('p',{},'Belum ada tulisan.'));host.replaceChildren(...out)}

const Gulir=(()=>{const $=i=>document.getElementById(i),box=$('scroll');const shut=()=>{box.classList.remove('on');box.inert=true;$('sBody').querySelectorAll('img').forEach(i=>URL.revokeObjectURL(i.src))};$('sBack').onclick=shut;
  return{open(a){$('sTitle').textContent=a.title;prose($('sBody'),a);$('sBody').prepend(el('h2',{style:`font-family:${FONT[a.tf||'klasik'][1]}`},a.title));$('sBody').style.fontFamily=FONT[a.bf||'klasik'][1];$('sBody').scrollTop=0;box.inert=false;box.classList.add('on');$('sBody').focus({preventScroll:true})},shut,get on(){return box.classList.contains('on')}}})();

const Mimbar=(()=>{const $=i=>document.getElementById(i),box=$('mimbar'),b=$('mBody');let a,run=false,raf=0,t0=0,used=0,y=0,wake=null;
  const mm=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
  const total=()=>Math.max(5,minutes(a,Prefs.wpm)*60),span=()=>Math.max(1,b.scrollHeight-b.clientHeight);
  function info(){$('mTime').textContent=`${mm(used)}, sisa ${mm(total()*(1-Math.min(1,b.scrollTop/span())))}`;$('mOut').textContent=`${Prefs.wpm} kata`}
  function tick(t){if(!run)return;const dt=Math.min(.1,(t-t0)/1000);t0=t;used+=dt;if(Math.abs(b.scrollTop-y)>2)y=b.scrollTop;y+=span()/total()*dt;b.scrollTop=y;info();if(y>=span()-1){play(false);return}raf=requestAnimationFrame(tick)}
  function play(v){run=v;$('mPlay').replaceChildren(Icon(v?'jeda':'main'));$('mPlay').setAttribute('aria-label',v?'Jeda':'Jalankan teks');cancelAnimationFrame(raf);if(v){if(b.scrollTop>=span()-2){b.scrollTop=0;used=0}y=b.scrollTop;t0=performance.now();raf=requestAnimationFrame(tick);Host.awake(true);navigator.wakeLock?.request('screen').then(w=>{if(run)wake=w;else w.release()}).catch(()=>{})}else{Host.awake(false);wake?.release().catch(()=>{});wake=null}}
  const size=d=>{const k=b.scrollTop/span();Prefs.mbesar=clamp(Prefs.mbesar+d,20,64);Prefs.save();b.style.fontSize=Prefs.mbesar+'px';b.scrollTop=y=k*span()};
  $('mPlay').onclick=()=>play(!run);b.onclick=()=>play(!run);$('mSmall').onclick=()=>size(-4);$('mBig').onclick=()=>size(4);$('mSpeed').oninput=e=>{Prefs.wpm=+e.target.value;Prefs.save();info()};b.onscroll=()=>{if(!run)info()};
  const shut=()=>{play(false);box.classList.remove('on');box.inert=true};$('mBack').onclick=shut;
  return{open(k){a=k;used=0;prose(b,a,{noref:1});b.style.fontSize=Prefs.mbesar+'px';$('mSpeed').value=Prefs.wpm;box.inert=false;box.classList.add('on');b.scrollTop=0;play(false);info();$('mPlay').focus({preventScroll:true})},shut,get on(){return box.classList.contains('on')}}})();

const Share=(()=>{const $=i=>document.getElementById(i),dlg=$('out');
  const safe=t=>(t||'Larik').replace(/[^\p{L}\p{N} ._-]+/gu,' ').replace(/\s+/g,' ').trim().slice(0,60)||'Larik';
  const plain=a=>[a.title,a.sub,'',...a.secs.flatMap((s,i)=>(s.t||'').trim()?[...(a.kind==='diary'?[tgl(s.d)]:a.kind==='buku'?[`Bab ${i+1}. ${s.h}`]:s.ref?['Catatan rujukan']:a.kind==='naskah'&&s.h?[s.h]:[]),paras(s.t).filter(t=>t!=='//').join('\n\n').replace(/\*/g,''),'']:[])].filter((t,i)=>i>1||t).join('\n').trim()+'\n';
  const jpg=c=>new Promise(r=>c.toBlob(async b=>r(new Uint8Array(await b.arrayBuffer())),'image/jpeg',.9));
  // PDF ringkas: tiap halaman satu gambar tajam
  async function pdf(a,step){const v=await Tata.view(a),W=1400,H=Math.round(W*hOf(a)),[w,h]=KIND[a.kind].size.map(c=>(c*28.3465).toFixed(2)),list=['c',...v.pages,'k'],enc=new TextEncoder,out=[],off=[];let n=0;const put=x=>{const b=typeof x==='string'?enc.encode(x):x;out.push(b);n+=b.length},obj=(i,...x)=>{off[i]=n;put(`${i} 0 obj\n`);x.forEach(put);put('\nendobj\n')};
    put('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${list.length}/Kids[${list.map((_,i)=>`${3+i*3} 0 R`).join(' ')}]>>`);
    for(const[i,p]of list.entries()){step(i+1,list.length);let c;if(p==='c')c=await coverCanvas(a,W);else if(p==='k'){c=mk(W,H);drawBack(c.getContext('2d'),W,a)}else c=await pageCanvas(p,v,W);const d=await jpg(c),k=3+i*3,s=`q ${w} 0 0 ${h} 0 0 cm /I Do Q`;obj(k,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Contents ${k+1} 0 R/Resources<</XObject<</I ${k+2} 0 R>>>>>>`);obj(k+1,`<</Length ${s.length}>>stream\n${s}\nendstream`);obj(k+2,`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${d.length}>>stream\n`,d,'\nendstream')}
    const x=n;put(`xref\n0 ${off.length}\n0000000000 65535 f \n${off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer<</Size ${off.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(out,{type:'application/pdf'})}
  const b64=b=>new Promise(r=>{const f=new FileReader;f.onload=()=>r(f.result);f.readAsDataURL(b)});
  async function pack(list,kind){const foto={};for(const a of list)for(const id of[a.foto,...a.secs.map(s=>s.foto?.id)].filter(Boolean)){const r=await Store.get('foto',id);if(r)foto[id]={w:r.w,h:r.h,d:await b64(r.blob)}}return new Blob([JSON.stringify({larik:1,jenis:kind,waktu:new Date().toISOString(),karya:list,foto})],{type:'application/json'})}
  async function send(name,blob,msg){try{const r=await Host.save(name,blob);if(!r)App.toast('Berkas tidak disimpan');else App.toast(r.where?`${msg} di ${r.where}`:msg,r.share?'Kirim':'',r.share)}catch(e){console.error(e);App.toast('Berkas belum bisa disimpan di perangkat ini')}}
  const ROW=(ic,t,s,f)=>{const n=el('small',{},s),b=el('button',{className:'row'},Icon(ic),el('span',{},el('b',{},t),n));b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await f(x=>n.textContent=x)}catch(e){console.error(e);App.toast('Belum berhasil. Coba lagi.')}n.textContent=s;b.disabled=false};return b};
  return{pack,plain,pdf,send,
    open(a){const nm=safe(a.title);$('oT').textContent=`Bagikan ${KIND[a.kind].n.toLowerCase()}`;$('oB').replaceChildren(
      ROW('salin','Salin teks','Tempel di WhatsApp, catatan, atau mana saja',async()=>{try{await Host.copy(plain(a));App.toast('Teks disalin')}catch{App.toast('Perangkat ini tidak mengizinkan salin')}}),
      ROW('pdf','PDF siap cetak',`Ukuran ${KIND[a.kind].size.map(v=>String(v).replace('.',',')).join(' × ')} cm, lengkap dengan sampul`,async say=>send(nm+'.pdf',await pdf(a,(i,n)=>say(`Menyiapkan halaman ${i} dari ${n}`)),'PDF disimpan')),
      ROW('foto','Gambar sampul','Untuk status atau unggahan',async()=>{const c=await coverCanvas(a,1200);await send(nm+'.png',await new Promise(r=>c.toBlob(r,'image/png')),'Gambar sampul disimpan')}),
      ROW('arsip','Berkas Larik','Bisa dibuka dan disunting di Larik orang lain',async()=>{const k=JSON.parse(JSON.stringify(a));delete k.pin;await send(nm+'.larik',await pack([k],'karya'),'Berkas disimpan')}));dlg.showModal()},
    async read(f){let o;try{o=JSON.parse(await f.text())}catch{throw Error('bukan')}if(o?.larik!==1||!Array.isArray(o.karya))throw Error('bukan');return o}}
})();
