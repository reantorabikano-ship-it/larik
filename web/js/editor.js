/* Meja tulis: satu lembar yang mengalir. Tulisan berisi semua bagiannya, Buku satu bab, Diary satu hari. */
const Editor=(()=>{
  const $=i=>document.getElementById(i),box=$('editor'),dbox=$('babs'),gul=$('eScroll'),isi=$('eIsi');
  let a=null,i=0,cs=null,tgl0='',o={},H=[],pos=0,ht=0,st=0,fokus=null,asal='',tanyaN=0,url=null;const GB=new Map;
  const buku=()=>a.kind==='buku',diary=()=>a.kind==='diary',nama=()=>buku()?'bab':'bagian';
  const kosong=(x={})=>({id:uid(),h:'',t:'',...x}),ribu=n=>n.toLocaleString('id-ID');

  /* ---- riwayat: ketikan yang bersambung dihitung satu langkah ---- */
  const KEYS=['title','paper','bf','fs'],snap=()=>JSON.stringify([a.secs,KEYS.map(k=>a[k])]);
  const btn=()=>{$('eUndo').disabled=pos<1&&!ht;$('eRedo').hidden=pos>=H.length-1||!!ht};
  function commit(){clearTimeout(ht);ht=0;const j=snap();if(j!==H[pos]){H.length=pos+1;H.push(j);let b=H.reduce((n,x)=>n+x.length,0);while(H.length>2&&(H.length>80||b>8e6))b-=H.shift().length;pos=H.length-1}btn()}
  // hari yang belum pernah ditulis baru masuk ke diary saat benar-benar diisi
  const touch=go=>{if(diary()&&!a.secs.includes(cs)){a.secs.push(cs);a.secs.sort((p,q)=>p.d<q.d?-1:1)}o.save(a);kabar();if(go){clearTimeout(ht);ht=setTimeout(commit,700);btn()}else commit()};
  function step(d){if(ht)commit();const to=pos+d;if(to<0||to>=H.length)return;const was=new Map(a.secs.map(s=>[s.id,JSON.stringify(s)]));pos=to;const[s,r]=JSON.parse(H[to]);a.secs=s;KEYS.forEach((k,n)=>a[k]=r[n]);o.save(a);Book.buzz(6);btn();
    const k=s.findIndex(q=>JSON.stringify(q)!==was.get(q.id));if(dbox.classList.contains('on')){daftar(asal);return}if(buku()){i=clamp(k<0?i:k,0,s.length-1)}else if(diary()){if(k>=0)tgl0=s[k].d;ambilHari(tgl0)}const y=gul.scrollTop;lembar();gul.scrollTop=y}
  $('eUndo').onclick=()=>step(-1);$('eRedo').onclick=()=>step(1);

  /* ---- keterangan di atas: tersimpan, lalu jumlah kata ---- */
  const jml=()=>a.kind==='tulisan'?wordsOf(a):words(cs?.t||'');
  const hitung=()=>{const n=jml();$('eStat').textContent=n?`${ribu(n)} kata`:''};
  const kabar=()=>{hitung();clearTimeout(st);st=setTimeout(()=>{if(!on())return;$('eStat').textContent='Tersimpan';st=setTimeout(hitung,1600)},900)};

  /* ---- kolom yang memanjang mengikuti isinya ---- */
  function tumbuh(t,pendek){const y=gul.scrollTop;if(pendek||!t.style.height)t.style.height='0';const h=t.scrollHeight;if(t.clientHeight!==h)t.style.height=h+'px';t.scrollTop=0;if(pendek)gul.scrollTop=y}
  // isi disimpan sebagai teks biasa. Di lembar, blok kutipan dan gambar tampil sebagai kartu di antara kolom teks
  const KARTU=/^(?:\[(Ayat|Hadis|Kutipan)\][^\S\n]*\n[\s\S]*?^\[\/\1\]|\[\[gambar:[a-z0-9]+:[\d.]+\]\])[^\S\n]*$/gmi;
  function pecah(t){const P=[];let p=0;for(const m of t.matchAll(KARTU)){P.push({t:t.slice(p,m.index).replace(/\n$/,'')},{b:m[0].trim()});p=m.index+m[0].length;if(t[p]==='\n')p++}P.push({t:t.slice(p)});return P}
  const satukan=P=>P.reduce((o,x,k)=>x.b?o+x.b:!k?x.t&&P.length>1?x.t+'\n':x.t:k===P.length-1?x.t?o+'\n'+x.t:o:o+'\n'+(x.t?x.t+'\n':''),'');
  function kolom(s,x){const w=el('div',{className:'kol'});w.fokus=()=>w.querySelector('.ar').focus();
    // P diisi ulang setiap kali susunan kartunya berubah; f = potongan yang menerima kursor
    w.susun=(P,f=-1,c=0)=>{s.t=satukan(P);w.P=P=pecah(s.t);w.replaceChildren(...P.map((q,k)=>q.b?kartu(s,w,k):teksDi(s,x,w,k)));tataFoto(w);for(const t of w.querySelectorAll('textarea'))tumbuh(t);if(f>=0){const t=w.children[Math.min(f,P.length-1)];t.focus();if(t.matches('.ar'))t.selectionStart=t.selectionEnd=Math.min(c,t.value.length)}};
    const P=w.P=pecah(s.t||'');w.append(...P.map((q,k)=>q.b?kartu(s,w,k):teksDi(s,x,w,k)));tataFoto(w);return w}
  // foto berurutan berdampingan seperti saat dibaca. Baris kosong di antaranya disembunyikan sampai diminta
  function tataFoto(w){const P=w.P,E=w.children,foto=k=>P[k]?.b?.match(GAMBAR);for(let k=1;k<P.length;k+=2){if(!foto(k))continue;const R=[k];while(!P[k+1].t&&foto(k+2)){E[k+1].hidden=true;k+=2;R.push(k)}for(const B of jajar(R)){const r=B.map(q=>clamp(+foto(q)[2]||1,.2,5)),n=r.reduce((a,b)=>a+b,0);B.forEach((q,j)=>{const z=E[q].style;E[q].classList.toggle('duo',B.length>1);E[q].classList.toggle('kiri',B.length>1&&!j);z.aspectRatio=r[j];z.width=B.length>1?`calc((100% - 10px)*${(r[j]/n*.998).toFixed(4)})`:''})}}}
  // foto naik atau turun melewati satu paragraf, atau bertukar tempat dengan kartu di sebelahnya
  function geserFoto(w,k,d){const P=[...w.P],b=P[k],A=P[k-1].t,B=P[k+1].t;let f=k;
    if(d<0){const v=A.replace(/\s+$/,'');if(v){const n=v.lastIndexOf('\n');P.splice(k-1,3,{t:v.slice(0,Math.max(0,n))},b,{t:v.slice(n+1)+(B?'\n'+B:'')})}else if(k>2){P[k]=P[k-2];P[k-2]=b;f=k-2}else return}
    else{const v=B.replace(/^\s+/,'');if(v){let n=v.indexOf('\n');if(n<0)n=v.length;P.splice(k-1,3,{t:(A?A+'\n':'')+v.slice(0,n)},b,{t:v.slice(n+1)})}else if(P[k+2]){P[k]=P[k+2];P[k+2]=b;f=k+2}else return}
    w.susun(P);touch();Book.buzz(6);const e=w.children[f];e?.focus({preventScroll:true});e?.scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'})}
  // membuang kartu menyambung teks di atas dan di bawahnya
  function buangKartu(w,k,f){const P=[...w.P],p=P[k-1].t,q=P[k+1].t;P.splice(k-1,3,{t:p+(p&&q?'\n':'')+q});w.susun(P,f?k-1:-1,p.length);touch()}
  function kartu(s,w,k){const v=w.P[k].b,g=v.match(GAMBAR),b=el('button',{className:'kartu'});b.onkeydown=e=>{if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();hapusKartu()}};
    const hapusKartu=()=>{buangKartu(w,k,true);App.toast(g?'Foto dihapus':'Sisipan dihapus','Urungkan',()=>on()&&step(-1))};
    if(g){b.classList.add('gbr');b.setAttribute('aria-label','Foto. Pilihan');let m=GB.get(g[1]);
      // gambar yang sudah dimuat dipakai lagi, supaya tidak berkedip saat susunannya berubah
      if(!m||w.P.findIndex(q=>q.b===v)!==k){m=el('img',{alt:'',loading:'lazy',decoding:'async'});GB.set(g[1],m);const n=m;Store.foto(g[1]).then(r=>{if(!r){b.classList.add('hilang');return}const u=URL.createObjectURL(r.blob);n.onload=n.onerror=()=>URL.revokeObjectURL(u);n.src=u}).catch(()=>{})}b.append(m);
      const tukar=async j=>{const f=await j;if(!f||!w.isConnected||w.P[k]?.b!==v)return;const P=[...w.P];P[k]={b:token(f)};w.susun(P);touch()};
      b.onclick=()=>{const P=w.P,atas=P[k-1].t.trim()||k>2,bawah=P[k+1].t.trim()||P[k+2];App.pilih(b,[mi('potong','Potong',()=>tukar(Potong.buka(g[1]))),mi('foto','Ganti foto',()=>tukar(App.pick())),...(atas?[mi('naik','Naikkan',()=>geserFoto(w,k,-1))]:[]),...(bawah?[mi('turun','Turunkan',()=>geserFoto(w,k,1))]:[]),...(w.children[k+1]?.hidden?[mi('tulis','Tulis di bawahnya',()=>{const t=w.children[k+1];t.hidden=false;for(let q=1;q<P.length;q+=2){w.children[q].classList.remove('duo','kiri');w.children[q].style.width=''}tumbuh(t);t.focus();kelihatan(t)})]:[]),mi('tutup','Hapus foto',hapusKartu)])};return b}
    const o=susunan(v).find(z=>z.blok);if(!o){b.append(el('small',{},'Sisipan kosong'));b.onclick=hapusKartu;return b}
    b.classList.add(o.blok);b.setAttribute('aria-label',`Ubah ${o.blok}: ${(o.arti[0]||o.sumber||'').slice(0,60)}`);for(const l of o.urut)b.append(ARAB.test(l)?el('p',{dir:'rtl',lang:'ar'},l):el('p',{},l.replace(/\*/g,'')));if(o.sumber)b.append(el('small',{},o.sumber));
    b.onclick=()=>Sisip.buka(Sisip.baca(v),n=>{if(!w.isConnected||!w.P[k]?.b)return;if(!n)return hapusKartu();const P=[...w.P];P[k]={b:n};w.susun(P);touch()});return b}
  function teksDi(s,x,w,k){const satu=w.P.length<2,t=el('textarea',{className:'ar',spellcheck:false,autocapitalize:'sentences',rows:1,placeholder:satu?x.ph||'':'','aria-label':x.label||'Isi',value:w.P[k].t});let n=t.value.length;
    t.onkeydown=e=>{if(e.key==='Backspace'&&k&&!t.selectionStart&&!t.selectionEnd){e.preventDefault();t.previousElementSibling.focus()}};
    t.oninput=()=>{const v=t.value;w.P[k].t=v;if(v.search(KARTU)>=0)setTimeout(()=>{if(t.isConnected&&t.value.search(KARTU)>=0){w.susun([...w.P],k+2);touch()}});s.t=satukan(w.P);t.classList.toggle('berarab',ADA.test(v));tumbuh(t,v.length<n);n=v.length;if(t.selectionEnd===v.length)kelihatan(t);touch(true)};
    t.onfocus=()=>{fokus={t,s,w,k};if(a.kind==='tulisan')i=Math.max(0,a.secs.indexOf(s))};t.classList.toggle('berarab',ADA.test(t.value));t.style.font=fontCss(a.bf||'klasik',18*(FS[a.fs]||FS.sedang)[1]/46);t.style.lineHeight='';return t}
  const kelihatan=t=>{const r=t.getBoundingClientRect(),g=gul.getBoundingClientRect(),d=r.bottom-(g.bottom-28);if(d>0)gul.scrollTop+=d};
  function judul(k,v,ph,f,lanjut){const t=el('textarea',{className:k,rows:1,maxLength:k==='jd'?90:120,placeholder:ph,'aria-label':ph.split(',')[0],value:v,spellcheck:false,autocapitalize:'sentences',autocomplete:'off'});t.style.fontFamily=FONT[a.tf||'klasik'][1]+',"Larik Arab Isi",sans-serif';
    t.oninput=()=>{if(t.value.includes('\n'))t.value=t.value.replace(/\s*\n\s*/g,' ');tumbuh(t,true);f(t.value);touch(true)};t.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();lanjut?.()}};return t}
  const titik=f=>{const b=el('button',{className:'ic ttk','aria-label':'Pilihan '+nama()});b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6h.01M12 12h.01M12 18h.01" stroke-width="3.200"/></svg>';b.onclick=()=>App.pilih(b,f());return b};
  const mi=(ic,t,f)=>el('button',{role:'menuitem',className:'mi',onclick:()=>{$('menu').hidden=true;f()}},Icon(ic),t);

  /* ---- lembar ---- */
  function lembar(anim){const T=[];cs=diary()?cs:a.secs[i=clamp(i,0,a.secs.length-1)];warna();fokus=null;$('kJam').hidden=!diary();
    if(diary())T.push(kopHari());
    else if(buku()){const h=judul('jb',cs.h||'','Judul bab',v=>cs.h=v,()=>ar.fokus()),ar=kolom(cs,{ph:'Tulis di sini',label:'Isi bab'});
      T.push(el('button',{className:'peta',id:'kePeta','aria-label':`Bab ${i+1} dari ${a.secs.length}. Buka daftar bab`,onclick:()=>daftar('lembar')},`Bab ${i+1} dari ${a.secs.length}`,Icon('turun')),el('div',{className:'jrow'},h,titik(()=>[mi('daftar','Urutkan bab',()=>daftar('lembar')),...(a.secs.length>1?[mi('tutup','Hapus bab',()=>hapus(i))]:[])])),ar);
      const n=a.secs[i+1];T.push(el('button',{className:'tambah',id:'eTambah',onclick:()=>{if(!n){a.secs.push(kosong());touch()}ke(i+1)}},Icon(n?'kanan':'plus'),n?`Bab ${i+2}${n.h?`: ${n.h}`:''}`:'Bab baru'))}
    if(diary())T.push(kolom(cs,{ph:cs.d===hari()?'Bagaimana harimu?':'Apa yang terjadi hari itu?',label:'Isi catatan'}));
    if(a.kind==='tulisan'){T.push(judul('jd',a.title===NOTITLE?'':a.title,'Judul, boleh nanti',v=>a.title=v.trim()||NOTITLE,()=>isi.querySelector('.ar')?.focus()));
      a.secs.forEach((s,k)=>{const ar=kolom(s,{ph:k?'Tulis bagian ini':'Mulai dari satu kalimat',label:s.h||'Isi tulisan'});if(k||s.h)T.push(el('div',{className:'jrow bg'},judul('jb',s.h||'','Nama bagian, boleh kosong',v=>s.h=v,()=>ar.fokus()),titik(()=>[...(a.secs.length>1?[mi('daftar','Urutkan bagian',()=>daftar('lembar'))]:[]),...(k?[mi('gabung','Gabung ke atas',()=>gabung(k))]:[]),...(a.secs.length>1?[mi('tutup','Hapus bagian',()=>hapus(k))]:[mi('tutup','Hapus nama bagian',()=>{s.h='';touch();lembar()})])])));T.push(ar)});
      T.push(el('button',{className:'tambah',id:'eTambah',onclick:()=>{a.secs.push(kosong());touch();lembar();const j=[...isi.querySelectorAll('.jb')].at(-1);j.focus();j.scrollIntoView({block:'center',behavior:calm.matches?'auto':'smooth'})}},Icon('plus'),'Tambah bagian'))}
    isi.replaceChildren(...T);for(const t of isi.querySelectorAll('textarea'))tumbuh(t);if(diary())foto();hitung();btn();
    if(anim&&!calm.matches)isi.animate([{opacity:0,transform:`translateX(${anim*34}px)`},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.22,.8,.2,1)'})}
  // seluruh layar memakai warna kertasnya, dan tombolnya memakai warna sampulnya. Di mode gelap kertasnya ikut gelap
  function warna(){const[bg,ink]=paperOf(Prefs.dark()?{paper:'malam'}:a),q=tones(a)[6],L=c=>{const v=rgb3(c).map(x=>(x/=255)<=.03928?x/12.92:((x+.055)/1.055)**2.4);return.2126*v[0]+.7152*v[1]+.0722*v[2]},K=(p,q)=>{const x=L(p),y=L(q);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};let t=q,s=q;for(let n=0;n<14&&K(t,'#fdf9f0')<4.6;n++)t=blend(t,'#000000',.07);const ke=lum(bg)>.5?'#000000':'#ffffff';for(let n=0;n<16&&K(s,bg)<4.6;n++)s=blend(s,ke,.08);
    for(const b of[box,dbox]){const z=b.style;z.setProperty('--pp',bg);z.setProperty('--pi',ink);z.setProperty('--pw',blend(ink,bg,.9));z.setProperty('--ps',blend(ink,bg,.2));z.setProperty('--et',t);z.setProperty('--es',s)}}
  function ke(k,d=1){if(ht)commit();i=k;gul.scrollTop=0;lembar(d);if(!cs.h&&!cs.t&&matchMedia('(hover:hover)').matches)isi.querySelector('.jb')?.focus()}
  function hapus(k){const s=a.secs[k],ada=(s.t||'').trim()||s.h,n=nama();a.secs.splice(k,1);if(i>=a.secs.length)i=a.secs.length-1;touch();if(dbox.classList.contains('on'))daftar(asal);else lembar();App.toast(n==='bab'?'Bab dihapus':'Bagian dihapus',ada?'Urungkan':'',()=>on()&&step(-1))}
  function gabung(k){const p=a.secs[k-1],s=a.secs[k];p.t=[p.t,s.t].map(t=>(t||'').trim()).filter(Boolean).join('\n');a.secs.splice(k,1);touch();lembar();App.toast('Bagian digabung','Urungkan',()=>on()&&step(-1))}

  /* ---- diary: tanggal, cuaca hati, foto ---- */
  const ambilHari=d=>{tgl0=d;cs=a.secs.find(s=>s.d===d)||{id:uid(),d,m:'',t:''}};
  const rapikanHari=()=>{if(cs&&a.secs.includes(cs)&&!sahSec(cs)){a.secs=a.secs.filter(s=>s!==cs);o.save(a)}};
  function pindahHari(d){if(ht)commit();const m=d<tgl0?-1:1;rapikanHari();ambilHari(d);gul.scrollTop=0;lembar(m)}
  function kopHari(){const d=cs.d,[y,,q]=d.split('-'),M=MOOD[cs.m],w=el('span',{className:'ci'});w.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${(M||MOOD.berawan)[1]}"/></svg>`;
    const mood=el('button',{className:'chipb',id:'eCuaca','aria-label':M?`Cuaca hati ${M[0].toLowerCase()}. Ubah`:'Pilih cuaca hati'},w,M?`Hati: ${M[0].toLowerCase()}`:'Cuaca hati');mood.setAttribute('aria-pressed',!!M);
    mood.onclick=()=>App.pilih(mood,[...Object.entries(MOOD).map(([k,[t,p]])=>{const b=el('button',{role:'menuitemradio',className:'mi',id:'cu-'+k,onclick:()=>{$('menu').hidden=true;cs.m=cs.m===k?'':k;touch();Book.buzz(6);segarkan()}});b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;b.append(t);b.setAttribute('aria-checked',cs.m===k);return b}),...(cs.m?[mi('tutup','Kosongkan',()=>{cs.m='';touch();segarkan()})]:[])]);
    const K=d===hari()&&kenangan(a.secs,d);
    return el('div',{className:'khari'},el('button',{className:'tgl',id:'kePeta','aria-label':`${tgl(d)}. Pilih hari lain`,onclick:()=>Kalender.buka(a,d,pindahHari)},el('b',{},String(+q)),el('span',{},el('strong',{},tgl(d,{weekday:'long'})),el('small',{},tgl(d,{month:'long',year:'numeric'}))),Icon('hari')),el('div',{className:'chipr'},mood),el('div',{id:'eFoto',hidden:true}),...(K?[el('button',{className:'kenang',id:'eKenang',onclick:()=>{pindahHari(K.s.d);App.toast(K.kapan,'Kembali ke hari ini',()=>on()&&pindahHari(hari()))}},el('small',{},K.kapan),el('span',{},petik(K.s.t)||'Foto atau cuaca hati'))]:[]))}
  const segarkan=()=>{isi.querySelector('.khari').replaceWith(kopHari());foto()};
  async function foto(){const s=cs,w=$('eFoto');if(url){URL.revokeObjectURL(url);url=null}if(!s.foto||!w)return;const r=await Store.foto(s.foto.id);if(!r||s!==cs||!w.isConnected)return;url=URL.createObjectURL(r.blob);const x=el('button',{className:'ic','aria-label':'Hapus foto',onclick:()=>{cs.foto=null;touch();segarkan();App.toast('Foto dihapus','Urungkan',()=>on()&&step(-1))}},Icon('tutup')),y=el('button',{className:'ic',id:'ePotong','aria-label':'Potong foto',onclick:async()=>{const f=await Potong.buka(s.foto.id);if(!f||!on()||s!==cs)return;cs.foto=f;touch();segarkan()}},Icon('potong'));w.replaceChildren(el('img',{src:url,alt:'Foto hari itu'}),y,x);w.hidden=false}

  /* ---- daftar bab atau bagian: seret pegangannya untuk mengubah urutan ---- */
  const NOMOR=/^\s*(bab|bagian|chapter)\s+(\d+|[ivxlc]+)\s*[.:,–—-]*\s*(?=\S)/i;
  function daftar(dari){if(ht)commit();asal=dari||'';warna();document.activeElement?.blur?.();const L=$('bList');$('bTutup').hidden=asal!=='lembar';
    const j=$('bJudul');j.hidden=!buku();$('bNama').hidden=buku();j.value=a.title===NOTITLE?'':a.title;j.style.fontFamily=FONT[a.tf||'klasik'][1]+',sans-serif';j.oninput=()=>{a.title=j.value.trim()||NOTITLE;touch(true)};
    const awal=s=>{const k=(s.t||'').replace(/\[\[gambar:.*?\]\]|\[\/?(Ayat|Hadis|Kutipan)\]|[*#]/gi,'').trim().split(/\s+/).slice(0,6).join(' ');return k?k+'…':'Belum ditulis'};
    const baris=s=>{const r=el('div',{className:'bi'},el('button',{className:'bo',onclick:()=>{i=a.secs.indexOf(s);tutupDaftar();lembar();gul.scrollTop=0;if(!buku())isi.querySelectorAll('.kol')[i]?.scrollIntoView({block:'center'})}},...(buku()?[el('b',{})]:[]),el('span',{},el('strong',{},s.h||(buku()?'Tanpa judul':awal(s))),el('small',{},words(s.t||'')?`${ribu(words(s.t))} kata`:'Belum ditulis'))),el('button',{className:'ic peg'},Icon('pegang')));r._s=s;return r};
    L.replaceChildren(...a.secs.map(baris));nomori();
    const N=a.secs.filter(s=>NOMOR.test(s.h||''));$('bCatat').replaceChildren(...(buku()&&N.length?[el('p',{},'Ada judul yang memuat nomor bab. Nomor itu tidak ikut berganti saat urutannya diubah.'),el('button',{className:'txt',id:'bRapi',onclick:()=>{for(const s of N)s.h=s.h.replace(NOMOR,'');touch();daftar(asal);App.toast('Nomor di judul dirapikan','Urungkan',()=>on()&&step(-1))}},'Rapikan')]:a.secs.length>1?[el('p',{},buku()?'Seret pegangannya untuk mengubah urutan. Nomor bab ikut berganti sendiri.':'Seret pegangannya untuk mengubah urutan.')]:[]));
    $('bBaru').lastChild.textContent=buku()?'Bab baru':'Bagian baru';$('bRak').hidden=!buku();
    if(!dbox.classList.contains('on')){$('bScroll').scrollTop=0;dbox.inert=false;dbox.classList.add('on');box.inert=true}}
  const nomori=()=>[...$('bList').children].forEach((r,k)=>{const b=r.querySelector('.bo>b');if(b)b.textContent=k+1;const n=r.querySelector('strong').textContent;r.lastChild.setAttribute('aria-label',`Pindahkan ${nama()} ${k+1}, ${n}. Panah atas atau bawah`)});
  const susun=()=>{const kini=a.secs[i];a.secs=[...$('bList').children].map(r=>r._s);i=Math.max(0,a.secs.indexOf(kini));nomori();touch()};
  function tutupDaftar(){dbox.classList.remove('on');dbox.inert=true;box.inert=false}
  let sr=null;$('bList').addEventListener('pointerdown',e=>{const p=e.target.closest('.peg');if(!p||e.button||sr)return;e.preventDefault();const r=p.parentNode,g=$('bScroll');p.setPointerCapture(e.pointerId);sr={r,p,id:e.pointerId,y:e.clientY,y0:e.clientY,g0:g.scrollTop,t0:r.offsetTop,ubah:false};r.classList.add('angkat');Book.buzz(12);requestAnimationFrame(putar)});
  function gerak(){const{r,y,y0,t0,g0}=sr,g=$('bScroll'),L=$('bList'),mau=clamp(t0+y-y0+g.scrollTop-g0,-10,L.offsetHeight-r.offsetHeight+10),tg=mau+r.offsetHeight/2;
    for(let n=0;n<60;n++){const v=r.nextElementSibling,u=r.previousElementSibling;let k=null,d=0;if(v&&tg>v.offsetTop+v.offsetHeight/2){k=v;d=v.offsetTop;v.after(r)}else if(u&&tg<u.offsetTop+u.offsetHeight/2){k=u;d=u.offsetTop;u.before(r)}if(!k)break;sr.ubah=true;Book.buzz(5);nomori();if(!calm.matches)k.animate([{transform:`translateY(${d-k.offsetTop}px)`},{transform:'none'}],{duration:260,easing:'cubic-bezier(.22,.8,.2,1)'})}
    r.style.transform=`translateY(${mau-r.offsetTop}px) scale(1.02)`}
  function putar(){if(!sr)return;const g=$('bScroll'),b=g.getBoundingClientRect(),p=sr.y,v=p<b.top+70?p-b.top-70:p>b.bottom-90?p-b.bottom+90:0;if(v)g.scrollTop+=clamp(v*.18,-13,13);gerak();requestAnimationFrame(putar)}
  $('bList').addEventListener('pointermove',e=>{if(sr&&e.pointerId===sr.id){sr.y=e.clientY;gerak()}});
  const lepas=e=>{if(!sr||e.pointerId!==sr.id)return;if(e.type==='pointerup'){sr.y=e.clientY;gerak()}const{r,ubah}=sr,t=r.style.transform;sr=null;r.style.transform='';if(!calm.matches)r.animate([{transform:t},{transform:'none'}],{duration:240,easing:'cubic-bezier(.22,.8,.2,1)'}).finished.catch(()=>{}).then(()=>r.classList.remove('angkat'));else r.classList.remove('angkat');if(ubah)susun()};
  $('bList').addEventListener('pointerup',lepas);$('bList').addEventListener('pointercancel',lepas);
  $('bList').addEventListener('keydown',e=>{const p=e.target.closest('.peg'),d=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0;if(!p||!d)return;e.preventDefault();const r=p.parentNode,k=d<0?r.previousElementSibling:r.nextElementSibling;if(!k)return;d<0?k.before(r):k.after(r);susun();p.focus()});
  $('bList').addEventListener('contextmenu',e=>e.preventDefault());
  $('bBaru').onclick=()=>{a.secs.push(kosong());i=a.secs.length-1;touch();tutupDaftar();lembar(1);gul.scrollTop=buku()?0:gul.scrollHeight;[...isi.querySelectorAll('.jb')].at(-1)?.focus()};
  // tulisan lain di rak bisa dijadikan bab; aslinya tetap ada
  $('bRak').onclick=()=>App.pilihKarya('Jadikan bab',b=>b!==a&&!berkunci(b)&&b.kind!=='buku'&&b.kind!=='bacaan'&&wordsOf(b),'Belum ada tulisan lain di rak yang bisa dijadikan bab.',async b=>{const z0=a,S=b.secs.filter(s=>(s.t||'').trim()),t=await App.salinGambar(S.map((s,k)=>(b.kind==='diary'?`## ${tgl(s.d)}\n`:s.h&&S.length>1?`## ${s.h}\n`:'')+(s.foto?token(s.foto)+'\n':'')+s.t.trim()).join('\n'));if(!on()||a!==z0)return;const n=kosong({h:b.title,t}),z=a.secs;if(z.length===1&&!(z[0].t||'').trim()&&!z[0].h)a.secs=[n];else z.push(n);touch();daftar(asal);$('bList').lastChild.scrollIntoView({block:'nearest'});App.toast(`"${b.title}" dijadikan bab`,'Urungkan',()=>on()&&step(-1))});
  $('bTutup').onclick=()=>{tutupDaftar();lembar()};

  /* ---- bilah alat: pertanyaan, sisipan, huruf dan kertas ---- */
  const tanya=t=>{const q=KIND[a.kind].ask;$('askT').textContent=q[tanyaN%q.length];if(t&&!calm.matches)$('askT').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})};
  $('ask').onclick=()=>{const b=$('eTanya');if(b.hidden){b.hidden=false;tanya(true)}else{tanyaN++;tanya(true)}$('askN').textContent='Pertanyaan lain'};
  $('askX').onclick=()=>{$('eTanya').hidden=true;tanyaN++;$('askN').textContent='Beri pertanyaan'};
  const tulis=()=>fokus?.t.isConnected?fokus:(t=>({t,w:t.parentNode,k:[...t.parentNode.children].indexOf(t)}))([...isi.querySelectorAll('.ar')].at(-1));
  function sisip(b,z=''){const{t}=tulis(),s=t.selectionStart,e=t.selectionEnd,v=t.value.slice(s,e);t.focus();t.setRangeText(b+v+z,s,e,'end');if(!v&&z)t.selectionStart=t.selectionEnd=s+b.length;t.dispatchEvent(new Event('input'))}
  const token=f=>`[[gambar:${f.id}:${f.a.toFixed(3)}]]`;
  // foto masuk tepat di kursor; teks sesudah kursor pindah ke bawah foto
  $('kFoto').onclick=async()=>{const{t,w,k}=tulis(),s=t.selectionStart,e=t.selectionEnd,c=cs,F=await App.pickBanyak();if(!F.length||!on()||!t.isConnected||cs!==c&&a.kind!=='tulisan')return;const v=t.value,P=[...w.P];
    P.splice(k,1,{t:v.slice(0,s).replace(/\s+$/,'')},...F.flatMap((f,n)=>[{b:token(f)},{t:n<F.length-1?'':v.slice(e).replace(/^\s+/,'')}]));w.susun(P,k+F.length*2);touch();kelihatan(w.children[k+F.length*2])};
  function kutip(jenis){const{t,w,k}=tulis(),v=t.value,s=t.selectionStart,e=t.selectionEnd;t.blur();
    const pasang=x=>{if(!t.isConnected||!x)return;const P=[...w.P];P.splice(k,1,{t:v.slice(0,s).replace(/\s+$/,'')},{b:x},{t:v.slice(e).replace(/^\s+/,'')});w.susun(P,k+2);touch();kelihatan(w.children[k+2])},lembar=()=>Sisip.buka({jenis,arab:'',arti:v.slice(s,e),sumber:'',surah:-1,ayat:'',lama:false},pasang);
    if(jenis==='ayat'&&s===e)Quran.buka(null,r=>pasang(Sisip.blok(r)),lembar);else lembar()}
  for(const id of['kJam','kSisip','kFoto','ask','askX'])$(id).onpointerdown=e=>e.preventDefault();
  // jam di barisnya sendiri: tetap teks biasa, dan papan ketik memulai baris sesudahnya dengan huruf kapital
  $('kJam').onclick=()=>{const{t}=tulis();sisip((/(^|\n)$/.test(t.value.slice(0,t.selectionStart))?'':'\n')+new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})+'\n')};
  $('kSisip').onclick=()=>{const{t}=tulis();App.pilih($('kSisip'),[mi('petik','Kutipan',()=>kutip('kutipan')),mi('ayat','Ayat',()=>kutip('ayat')),mi('lampu','Hadis',()=>kutip('hadis')),mi('jeda3','Tanda jeda',()=>sisip((/(^|\n)$/.test(t.value.slice(0,t.selectionStart))?'':'\n')+'//\n')),mi('miring','Huruf miring',()=>sisip('*','*'))])};
  $('kGaya').onclick=()=>{document.activeElement?.blur?.();if(ht)commit();App.aturTampil(a,()=>{touch();const y=gul.scrollTop;lembar();gul.scrollTop=y})};

  // papan ketik: tinggi layar mengikuti ruang yang tersisa, bilah alat tetap di atasnya
  let full=0,fw=0;const vv=window.visualViewport;
  function fit(){if(fw!==innerWidth){fw=innerWidth;full=0;if(on())for(const t of isi.querySelectorAll('textarea'))tumbuh(t,true)}const h=vv?vv.height:innerHeight;full=Math.max(full,h,innerHeight);const kb=h<full*.78&&!!document.activeElement?.matches('input:not([type=range]),textarea');document.documentElement.classList.toggle('kb',kb);box.style.height=kb&&vv?vv.height+'px':'';if(kb&&fokus?.t===document.activeElement&&fokus.t.selectionEnd===fokus.t.value.length)kelihatan(fokus.t)}
  vv?.addEventListener('resize',fit);addEventListener('resize',fit);document.addEventListener('focusout',()=>setTimeout(fit,60));
  gul.addEventListener('click',e=>{if(e.target===gul||e.target===isi){const t=[...isi.querySelectorAll('.ar')].at(-1);t?.focus();t.selectionStart=t.selectionEnd=t.value.length}});
  const on=()=>box.classList.contains('on');
  const selesai=()=>{if(ht)commit();if(diary())rapikanHari();o.done(diary()?Math.max(0,a.secs.indexOf(cs)):i)};
  $('eBack').onclick=$('eDone').onclick=$('bDone').onclick=$('bBack').onclick=selesai;
  addEventListener('keydown',e=>{if(on()&&(e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)&&!document.querySelector('dialog[open]')){e.preventDefault();step(e.key.toLowerCase()==='y'||e.shiftKey?1:-1)}});
  return{open(k,at,x){a=k;o=x;tanyaN=Math.floor(Math.random()*KIND[a.kind].ask.length);$('eTanya').hidden=true;$('askN').textContent='Beri pertanyaan';tutupDaftar();i=typeof at==='number'?clamp(at,0,Math.max(0,a.secs.length-1)):0;if(diary())ambilHari(typeof at==='string'?at:a.secs[i]?.d||hari());H=[snap()];pos=0;clearTimeout(ht);ht=0;gul.scrollTop=0;box.classList.add('on');box.inert=false;lembar();
      if(a.kind==='tulisan'&&i>0)isi.querySelectorAll('.kol')[i]?.scrollIntoView({block:'center'});if(at==='daftar')daftar('');useFonts([a.bf||'klasik',a.tf||'klasik'],ADA.test(JSON.stringify(a.secs))).then(()=>{if(on())for(const t of isi.querySelectorAll('textarea'))tumbuh(t)});
      if(x.baru)isi.querySelector(buku()?'.jb':'.ar')?.focus({preventScroll:true});if(!calm.matches)isi.animate([{transform:'translateY(40px)',opacity:0},{transform:'none',opacity:1}],{duration:440,easing:'cubic-bezier(.2,.8,.2,1)'})},
    close(){if(ht)commit();clearTimeout(st);box.classList.remove('on');box.inert=true;dbox.classList.remove('on');dbox.inert=true;document.activeElement?.blur?.();document.documentElement.classList.remove('kb');box.style.height='';if(url){URL.revokeObjectURL(url);url=null}setTimeout(()=>{if(!on()){isi.replaceChildren();GB.clear()}},400)},
    get on(){return on()},back(){if(dbox.classList.contains('on')&&asal==='lembar'){tutupDaftar();lembar()}else if(!$('eTanya').hidden)$('askX').click();else selesai();return true}}
})();

/* Kalender diary: titik menandai hari yang berisi, isinya bisa diintip sebelum dibuka. */
const Kalender=(()=>{const $=i=>document.getElementById(i),dlg=$('kal'),B=$('kB');let a,pilih,f,y,m,tahun=false,label=null;
  const dua=n=>String(n).padStart(2,'0'),nm=(y,m)=>new Date(y,m,1).toLocaleDateString('id-ID',{month:'long',year:'numeric'});
  const isiDi=d=>a.secs.find(s=>s.d===d&&sahSec(s));
  function geser(d){if(tahun)y+=d;else{m+=d;if(m<0){m=11;y--}if(m>11){m=0;y++}}gambar(d)}
  function gambar(anim){const kini=hari(),[ky,km]=kini.split('-').map(Number);$('kJ').firstChild.textContent=tahun?String(y):nm(y,m);$('kJ').setAttribute('aria-label',tahun?`Tahun ${y}`:`${nm(y,m)}. Pilih bulan lain`);$('kMaju').disabled=tahun?y>=ky:y>ky||y===ky&&m>=km-1;
    let G;if(tahun)G=el('div',{className:'kbul'},...Array.from({length:12},(_,k)=>{const ada=a.secs.some(s=>sahSec(s)&&s.d.startsWith(`${y}-${dua(k+1)}`)),b=el('button',{className:'hr'+(ada?' ada':''),disabled:y===ky&&k>=km,onclick:()=>{m=k;tahun=false;gambar(1)}},new Date(y,k,1).toLocaleDateString('id-ID',{month:'short'}));return b}));
    else{const n=new Date(y,m+1,0).getDate(),geserAwal=(new Date(y,m,1).getDay()+6)%7;G=el('div',{className:'khr'},...['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(t=>el('small',{},t)),...Array.from({length:geserAwal},()=>el('span')),...Array.from({length:n},(_,k)=>{const d=`${y}-${dua(m+1)}-${dua(k+1)}`,ada=!!isiDi(d),b=el('button',{className:'hr'+(ada?' ada':'')+(d===kini?' kini':''),disabled:d>kini,onclick:()=>{pilih=d;gambar();Book.buzz(6)}},String(k+1));b.setAttribute('aria-label',`${tgl(d,{day:'numeric',month:'long'})}, ${ada?'ada tulisan':'kosong'}${d===kini?', hari ini':''}`);b.setAttribute('aria-pressed',d===pilih);return b}))}
    B.replaceChildren(G);if(anim&&!calm.matches)G.animate([{opacity:0,transform:`translateX(${anim*26}px)`},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.22,.8,.2,1)'});
    const s=isiDi(pilih),c=$('kIntip'),M=s&&MOOD[s.m],w=el('i');if(M)w.innerHTML=`<svg viewBox="0 0 24 24" role="img" aria-label="Cuaca hati ${M[0].toLowerCase()}"><path d="${M[1]}"/></svg>`;c.hidden=tahun;c.replaceChildren(el('div',{},el('strong',{},tgl(pilih,{weekday:'long',day:'numeric',month:'long'})),w),el('p',{},petik(s?.t)||(s?'Hanya foto atau cuaca hati.':pilih===kini?'Belum ada tulisan hari ini.':'Hari itu belum berisi tulisan.')));
    $('kBuka').textContent=label?label(pilih):pilih===kini?'Tulis hari ini':`${s?'Buka':'Isi'} ${tgl(pilih,{day:'numeric',month:'long'})}`;$('kBuka').hidden=tahun}
  $('kMundur').onclick=()=>geser(-1);$('kMaju').onclick=()=>geser(1);$('kJ').onclick=()=>{tahun=!tahun;gambar()};
  $('kBuka').onclick=()=>{const d=pilih;dlg.close();f(d)};
  return{buka(k,d,g,l){a=k;pilih=d;f=g;label=l||null;tahun=false;[y,m]=d.split('-').map(Number);m--;gambar();dlg.showModal()}}})();
