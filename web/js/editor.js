/* Meja tulis: satu bagian satu layar, pertanyaan pemancing di atas, alat khas tiap jenis di bawah. */
const Editor=(()=>{
  const $=i=>document.getElementById(i),box=$('editor'),area=$('area'),head=$('eHead'),panel=$('panel');
  let a=null,i=0,tab='bagian',grp='kertas',askN=0,save=()=>{},done=()=>{},H=[],pos=0,ht=0;
  const S=()=>a.secs[i],K=()=>KIND[a.kind];
  const asks=()=>K().ask||(K().guide.find(g=>g[0]===S().h)||K().guide[0]).slice(1);
  const nameOf=(s,n)=>a.kind==='diary'?tgl(s.d,{day:'numeric',month:'long'}):a.kind==='buku'?s.h||`Bab ${n+1}`:s.h||`Bagian ${n+1}`;

  /* ---- riwayat: ketikan yang bersambung dihitung satu langkah ---- */
  const KEYS=['paper','bf','fs'];
  const snap=()=>JSON.stringify([a.secs,KEYS.map(k=>a[k])]);
  const btn=()=>{$('eUndo').disabled=pos<1&&!ht;$('eRedo').disabled=pos>=H.length-1||!!ht};
  function commit(){clearTimeout(ht);ht=0;const j=snap();if(j!==H[pos]){H.length=pos+1;H.push(j);let besar=H.reduce((n,x)=>n+x.length,0);while(H.length>2&&(H.length>80||besar>8e6))besar-=H.shift().length;pos=H.length-1}btn()}
  const touch=go=>{save(a);if(go){clearTimeout(ht);ht=setTimeout(commit,700);btn()}else commit()};
  function step(d){if(ht)commit();const to=pos+d;if(to<0||to>=H.length)return;const was=a.secs.map(s=>JSON.stringify(s));pos=to;const[s,r]=JSON.parse(H[to]);a.secs=s;KEYS.forEach((k,n)=>a[k]=r[n]);save(a);Book.buzz(6);
    let k=s.findIndex((q,n)=>JSON.stringify(q)!==was[n]);if(k<0)k=Math.min(i,s.length-1);btn();turn(k,0)}
  $('eUndo').onclick=()=>step(-1);$('eRedo').onclick=()=>step(1);

  /* ---- halaman tulis ---- */
  function count(){area.classList.toggle('berarab',ADA.test(S().t||''));const n=words(S().t||'');$('eCount').textContent=`${n.toLocaleString('id-ID')} kata`;const b=tab==='bagian'&&panel.querySelector('.secb[aria-pressed=true] small');if(b)b.textContent=n?`${n} kata`:'Kosong'}
  let url=null;
  function load(){const s=S(),k=K(),[bg,ink]=paperOf(a),st=$('sheetp').style;st.setProperty('--pp',bg);st.setProperty('--pi',ink);area.style.font=fontCss(a.bf||'klasik',18);area.style.lineHeight='';
    const dated=a.kind==='diary',fixed=a.kind==='narasi';head.hidden=dated||fixed;head.value=s.h||'';head.placeholder=a.kind==='buku'?'Judul bab':'Judul bagian';head.setAttribute('aria-label',head.placeholder);area.value=s.t||'';area.scrollTop=0;area.placeholder=s.ref?'Misalnya: Al-Insyirah ayat 5 sampai 6':'Tulis di sini';
    $('eNum').replaceChildren(nameOf(s,i),el('small',{},`${k.unit==='hari'?'Hari':k.unit==='bab'?'Bab':'Bagian'} ${i+1} dari ${a.secs.length}`));$('ePrev').disabled=!i;$('eNext').disabled=i>=a.secs.length-1;$('ePrev').setAttribute('aria-label',`${k.unit} sebelumnya`);$('eNext').setAttribute('aria-label',`${k.unit} berikutnya`);
    $('kJeda').hidden=a.kind!=='naskah';askN=0;ask();count();photo()}
  const ask=()=>{const q=asks();$('askT').textContent=q[askN%q.length];$('ask').setAttribute('aria-label',`${q[askN%q.length]} Ketuk untuk pertanyaan lain`)};
  $('ask').onclick=()=>{const q=asks();askN++;ask();if(!calm.matches)$('askT').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});if(q.length<2)area.focus()};
  async function photo(){const f=S().foto,im=$('eFoto');if(url){URL.revokeObjectURL(url);url=null}im.hidden=!f;if(!f)return;const r=await Store.foto(f.id);if(r&&S().foto===f){url=URL.createObjectURL(r.blob);im.src=url}}
  area.oninput=()=>{S().t=area.value;count();touch(true)};head.oninput=()=>{S().h=head.value;$('eNum').firstChild.textContent=nameOf(S(),i);touch(true)};
  head.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();area.focus()}};
  function insert(b,z=''){const s=area.selectionStart,e=area.selectionEnd,v=area.value.slice(s,e);area.focus();area.setRangeText(b+v+z,s,e,'end');if(!v&&z)area.selectionStart=area.selectionEnd=s+b.length;area.dispatchEvent(new Event('input'))}
  for(const id of['kMiring','kJeda','kSisip'])$(id).onpointerdown=e=>e.preventDefault();
  // kursor di dalam blok: blok itu dibuka untuk diubah. Kalau tidak: disisipkan sebagai blok baru
  $('kSisip').onclick=()=>{const v=area.value,c=area.selectionStart,G=[...v.matchAll(/^\[(Ayat|Hadis|Kutipan)\]\s*\n[\s\S]*?^\[\/\1\]$/gmi)].find(m=>c>=m.index&&c<=m.index+m[0].length),x=i;let s=G?G.index:c,e=G?s+G[0].length:area.selectionEnd;area.blur();
    Sisip.buka(G?Sisip.baca(G[0]):e>s?{jenis:'kutipan',arab:'',arti:v.slice(s,e),sumber:'',surah:-1,ayat:'',lama:false}:null,t=>{if(!box.classList.contains('on')||i!==x)return;const a0=v.slice(0,s).replace(/[ \t]+$/,''),b0=v.slice(e),n=t?(a0&&!a0.endsWith('\n')?'\n':'')+t+(b0.startsWith('\n')?'':'\n'):'';area.value=a0+n+(t?b0:b0.replace(/^\n/,''));area.selectionStart=area.selectionEnd=Math.min(area.value.length,(a0+n).length+(t&&b0.startsWith('\n')?1:0));area.dispatchEvent(new Event('input'));commit();if(t)area.focus()})};
  $('kMiring').onclick=()=>insert('*','*');$('kJeda').onclick=()=>insert((/(^|\n)$/.test(area.value.slice(0,area.selectionStart))?'':'\n')+'//\n');
  function turn(k,dir){if(k<0||k>=a.secs.length)return;i=k;load();ui(false);if(dir&&!calm.matches)$('sheetp').animate([{transform:`translateX(${dir*46}px)`,opacity:.2},{transform:'none',opacity:1}],{duration:400,easing:'cubic-bezier(.2,.8,.2,1)'})}
  $('ePrev').onclick=()=>turn(i-1,-1);$('eNext').onclick=()=>turn(i+1,1);$('eNum').onclick=()=>{area.blur();tab='bagian';ui()};

  /* ---- panel ---- */
  const act=(t,f,d)=>el('button',{className:'act',onclick:f,disabled:!!d},t);
  const TABS=()=>({narasi:[['bagian','Bagian','bagian'],['susun','Atur','atur'],['gaya','Gaya','huruf']],naskah:[['bagian','Bagian','bagian'],['susun','Atur','atur'],['durasi','Durasi','jam'],['gaya','Gaya','huruf']],diary:[['bagian','Hari','hari'],['cuaca','Cuaca hati','cuaca'],['foto','Foto','foto'],['gaya','Gaya','huruf']],buku:[['bagian','Bab','bagian'],['susun','Atur','atur'],['rak','Dari rak','rak'],['gaya','Gaya','huruf']]})[a.kind];
  function ui(anim=true){$('tabs').replaceChildren(...TABS().map(([k,t,ic])=>{const b=el('button',{id:'tab-'+k,onclick:()=>{tab=k;ui()}});b.append(Icon(ic),t);b.setAttribute('aria-pressed',tab===k);return b}));
    if(anim){panel.classList.remove('swap');void panel.offsetWidth;panel.classList.add('swap')}panel.scrollLeft=0;UI[tab]()}
  const row=(list)=>el('div',{className:'opts'},...list);
  const opt=(id,t,on,pic,f)=>{const b=el('button',{className:'opt',id,onclick:()=>{f(b);Book.buzz(6)}},pic,el('span',{},t));b.setAttribute('aria-pressed',on);return b};
  const only=b=>b.parentNode.querySelectorAll('[aria-pressed]').forEach(o=>o.setAttribute('aria-pressed',o===b));
  const blank=(x={})=>({id:uid(),h:'',t:'',...x});
  function addDay(d){let k=a.secs.findIndex(s=>s.d===d);if(k<0){const s={id:uid(),d,m:'',t:''};a.secs.push(s);a.secs.sort((p,q)=>p.d<q.d?-1:1);k=a.secs.indexOf(s);touch()}turn(k,k>=i?1:-1)}
  function drop(){if(a.secs.length<2)return;const s=S(),had=!!((s.t||'').trim()||s.foto);a.secs.splice(i,1);touch();turn(Math.min(i,a.secs.length-1),-1);App.toast(`${{hari:'Hari',bab:'Bab',bagian:'Bagian'}[K().unit]} dihapus`,had?'Urungkan':'',()=>box.classList.contains('on')&&step(-1))}
  function shift(d){const k=i+d;if(k<0||k>=a.secs.length)return;const[s]=a.secs.splice(i,1);a.secs.splice(k,0,s);i=k;touch();load();ui(false)}
  const UI={
    bagian(){const l=a.secs.map((s,n)=>{const b=el('button',{className:'secb',onclick:()=>turn(n,Math.sign(n-i))},el('span',{},nameOf(s,n)),el('small',{},words(s.t||'')?`${words(s.t)} kata`:'Kosong'));b.setAttribute('aria-pressed',n===i);return b});
      if(a.kind==='diary'){const inp=el('input',{type:'date',id:'pilihHari',max:hari(),className:'act','aria-label':'Pilih tanggal lain',onchange:e=>{if(e.target.value&&e.target.value<=hari())addDay(e.target.value)}});panel.replaceChildren(el('div',{className:'col'},act('Hari ini',()=>addDay(hari())),inp),...l.reverse())}
      else panel.replaceChildren(...l,act(a.kind==='buku'?'Bab baru':'Tambah bagian',()=>{const r=a.secs.findIndex(s=>s.ref),k=r>=0?Math.min(i+1,r):i+1;a.secs.splice(k,0,blank(a.kind==='narasi'?{h:'Bagian tambahan'}:{}));touch();turn(k,1);if(!head.hidden)head.focus()}));
      const on=l.find(b=>b.getAttribute('aria-pressed')==='true');if(on)panel.scrollLeft=on.offsetLeft-(panel.clientWidth-on.offsetWidth)/2},
    susun(){panel.replaceChildren(act('Pindah ke depan',()=>shift(-1),!i||S().ref),act('Pindah ke belakang',()=>shift(1),i>=a.secs.length-1||S().ref||a.secs[i+1]?.ref),act('Hapus',drop,a.secs.length<2||S().ref))},
    durasi(){const o=el('p',{id:'dur',className:'note'}),q=el('input',{type:'range',id:'wpm',min:70,max:180,step:5,'aria-label':'Kecepatan bicara',oninput:()=>{Prefs.wpm=+q.value;Prefs.save();show()}});q.value=Prefs.wpm;const show=()=>o.textContent=`${Prefs.wpm} kata per menit, jadi ${lama(minutes(a,Prefs.wpm))}`;show();panel.replaceChildren(el('div',{className:'grp'},o,q))},
    cuaca(){panel.replaceChildren(...Object.entries(MOOD).map(([k,[t,d]])=>{const w=el('i',{className:'wx'});w.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;return opt('cu-'+k,t,S().m===k,w,b=>{const off=S().m===k;S().m=off?'':k;only(b);if(off)b.setAttribute('aria-pressed',false);touch()})}))},
    foto(){const f=S().foto;panel.replaceChildren(act(f?'Ganti foto':'Pilih foto',async()=>{const n=await App.pick();if(!n)return;S().foto=n;touch();photo();ui(false)}),...(f?[act('Hapus foto',()=>{S().foto=null;touch();photo();ui(false)})]:[]))},
    rak(){const l=App.list().filter(b=>b!==a&&!berkunci(b)&&b.kind!=='buku'&&b.kind!=='bacaan'&&words(b.secs.map(s=>s.t||'').join(' ')));if(!l.length){panel.replaceChildren(el('p',{className:'note'},'Belum ada tulisan lain di rak yang bisa dijadikan bab.'));return}
      panel.replaceChildren(...l.map(b=>{const c=mk(110,110*hOf(b));coverCanvas(b,110,c);c.style.height='62px';return opt('jr-'+b.id,b.title.length>14?b.title.slice(0,13)+'…':b.title,false,c,()=>{const t=b.secs.filter(s=>(s.t||'').trim()).map(s=>(b.kind==='diary'?`*${tgl(s.d)}*\n`:s.ref?'*Catatan rujukan*\n':'')+s.t).join('\n'),n=blank({h:b.title,t}),only1=a.secs.length===1&&!S().t.trim()&&!S().h;if(only1)a.secs=[n];else a.secs.splice(i+1,0,n);touch();turn(only1?0:i+1,1);App.toast(`"${b.title}" dijadikan bab`)})}))},
    gaya(){let body;const upd=()=>{touch();load()};
      if(grp==='kertas')body=row(Object.entries(PAPER).map(([k,[t,c]])=>{const d=el('i',{className:'dot'});d.style.background=c;return opt('kt-'+k,t,(a.paper||'putih')===k,d,b=>{a.paper=k;only(b);upd()})}));
      else body=row(Object.entries(grp==='huruf'?FONT:FS).map(([k,v])=>{const key=grp==='huruf'?'bf':'fs',b=el('button',{className:'fchip',id:'g-'+k,onclick:()=>{a[key]=k;only(b);upd();Book.buzz(6)}},v[0]);if(grp==='huruf')b.style.font=fontCss(k,17);b.setAttribute('aria-pressed',(a[key]||(key==='bf'?'klasik':'sedang'))===k);return b}));
      panel.replaceChildren(el('div',{className:'grp'},Seg('gaya',{kertas:'Kertas',huruf:'Huruf',ukuran:'Ukuran'},grp,v=>{grp=v;UI.gaya()}),body))}};

  // papan ketik: sembunyikan alat supaya ruang menulis tetap lapang
  let full=0,fw=0;const vv=window.visualViewport;
  function fit(){if(fw!==innerWidth){fw=innerWidth;full=0}const h=vv?vv.height:innerHeight;full=Math.max(full,h,innerHeight);const kb=h<full*.78&&!!document.activeElement?.matches('input:not([type=range]),textarea');document.documentElement.classList.toggle('kb',kb);box.style.height=kb&&vv?vv.height+'px':''}
  vv?.addEventListener('resize',fit);addEventListener('resize',fit);document.addEventListener('focusout',()=>setTimeout(fit,60));
  $('eBack').onclick=$('eDone').onclick=()=>done(i);
  addEventListener('keydown',e=>{if(box.classList.contains('on')&&(e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){e.preventDefault();step(e.key.toLowerCase()==='y'||e.shiftKey?1:-1)}});
  return{open(k,at,o){a=k;save=o.save;done=o.done;i=clamp(at|0,0,a.secs.length-1);tab='bagian';H=[snap()];pos=0;clearTimeout(ht);ht=0;btn();$('eTitle').textContent=a.title;box.classList.add('on');box.inert=false;load();ui();useFonts([a.bf||'klasik']);if(!calm.matches)$('sheetp').animate([{transform:'translateY(60px)',opacity:0},{transform:'none',opacity:1}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'})},
    close(){if(ht)commit();box.classList.remove('on');box.inert=true;document.activeElement?.blur?.();document.documentElement.classList.remove('kb');box.style.height=''},get on(){return box.classList.contains('on')},back(){done(i);return true}}
})();
