/* Cara membaca lain: menggulir dan mimbar. */
function prose(host,a,o={}){const em=(p,t)=>{const e=t.replace(/\\\*/g,'\uE000'),q=e.split('*'),z=s=>s.replace(/\uE000/g,'*');if(q.length%2===0){p.textContent=z(e);return p}q.forEach((s,i)=>s&&p.append(i%2?el('em',{},z(s)):z(s)));return p},out=[],peta=[];
  const foto=(id,alt)=>{const im=el('img',{alt,loading:'lazy'});Store.foto(id).then(r=>{if(r)im.src=URL.createObjectURL(r.blob)});out.push(im)};
  a.secs.forEach((s,i)=>{if(!(s.t||'').trim()&&!s.foto||o.noref&&s.ref)return;const h=a.kind==='diary'?tgl(s.d):a.kind==='buku'?s.h||`Bab ${i+1}`:s.ref?'Catatan rujukan':a.kind==='naskah'||a.kind==='bacaan'?s.h:'';if(h)out.push(el('h3',{},h));if(s.foto)foto(s.foto.id,'Foto '+h);let w=0;
    for(const t of susunan(s.t)){if(t.blok){const b=el('figure',{className:'dalil '+t.blok});peta.push([b,s.id,w]);for(const l of t.urut){b.append(em(el('p',ARAB.test(l)?{dir:'rtl',lang:'ar'}:{}),l));w+=jumlah(l)}if(t.sumber){b.append(el('figcaption',{},t.sumber));w+=jumlah(t.sumber)}out.push(b);continue}const g=t.match(GAMBAR);if(g){foto(g[1],'Gambar');continue}if(t==='//'){out.push(el('p',{className:'jd','aria-label':'Jeda'},'•••'));continue}const sub=t.startsWith('## '),e=em(el(sub?'h4':'p',ARAB.test(t)?{dir:'rtl',lang:'ar'}:{}),sub?t.slice(3):t);peta.push([e,s.id,w]);w+=jumlah(t);out.push(e)}});
  if(!out.length)out.push(el('p',{},'Belum ada tulisan.'));host.replaceChildren(...out);return peta}

const Gulir=(()=>{const $=i=>document.getElementById(i),box=$('scroll'),b=$('sBody');let peta=[],usai=null;
  // tempat baca ikut berpindah: dari halaman buku ke gulungan, dan sebaliknya
  const shut=()=>{const y=b.getBoundingClientRect().top+20,k=peta.find(([e])=>e.getBoundingClientRect().bottom>y),f=usai;usai=null;box.classList.remove('on');box.inert=true;b.querySelectorAll('img').forEach(i=>URL.revokeObjectURL(i.src));if(k&&f)f({s:k[1],w:k[2]});setTimeout(()=>{if(!box.classList.contains('on')){b.replaceChildren();peta=[]}},400)};$('sBack').onclick=shut;
  return{open(a,t,f){usai=f||null;$('sTitle').textContent=a.title;peta=prose(b,a);b.prepend(el('h2',{style:`font-family:${FONT[a.tf||'klasik'][1]}`},a.title));b.style.fontFamily=FONT[a.bf||'klasik'][1]+',"Larik Arab Isi",sans-serif';b.scrollTop=0;box.inert=false;box.classList.add('on');b.focus({preventScroll:true});if(t?.s&&(t.w||peta[0]?.[1]!==t.s)){let k=null;for(const q of peta)if(q[1]===t.s&&q[2]<=t.w)k=q;(k||peta[0])?.[0].scrollIntoView({block:'start'})}},shut,get on(){return box.classList.contains('on')}}})();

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

