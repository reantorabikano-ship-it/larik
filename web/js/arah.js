/* Penunjuk arah di dalam buku: ke halaman, ke bab, pita penanda, dan cari di isi. */
const Arah=(()=>{const $=i=>document.getElementById(i),dlg=$('arah'),box=$('aB'),num=$('aN');let v=null,at=0,go=null,sini=null,ubah=null,tab='bab',kata='',tm=0;
  const lipat=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[“”]/g,'"').replace(/[‘’]/g,"'");
  // isi tiap bagian dijadikan satu teks ringkas; jumlah spasinya sama dengan urutan kata di penata halaman
  const simpan=new WeakMap,isi=s=>{const c=simpan.get(s);if(c&&c.t===s.t)return c;const k=paras(s.t).flatMap(kataDi),r={t:s.t,k,n:lipat(k.join(' '))};simpan.set(s,r);return r};
  function cari(a,q,max=200){const out=[];q=lipat(q.trim().replace(/\s+/g,' '));if(q.length<2)return out;for(const[i,s]of a.secs.entries()){const c=isi(s);let p=-1,w=0,l=0;while((p=c.n.indexOf(q,p+1))>=0){for(;l<p;l++)if(c.n[l]===' ')w++;const n=q.split(' ').length;out.push({i,s:s.id,w,n,k:c.k});if(out.length>=max)return out;p+=q.length-1}}return out}
  const rapi=()=>v.pages.length,kunci=()=>JSON.stringify(v.last??0);
  const baris=(i,t,k,o={})=>{const b=el('button',{className:'br',onclick:()=>{const s=o.sorot||null;dlg.close();go(i,s)}},el('span',{className:'bt'},t,...(k?[el('small',{},k)]:[])),el('span',{className:'bn'},String(i+1)));b.setAttribute('aria-label',`${t}, halaman ${i+1}`);if(o.kini){b.classList.add('kini');b.setAttribute('aria-current','true')}return b};
  const kosong=t=>el('p',{className:'void'},t);
  const cuplik=t=>{const i=v.secs.findIndex(s=>s.id===t.s);return i<0?'':isi(v.secs[i]).k.slice(t.w,t.w+9).join(' ')};
  const ISI={
    bab(){const kini=Tata.bagian(v,at),l=v.secs.map((s,i)=>v.mulai[i]===undefined?null:baris(v.mulai[i],namaSec(v,i),'',{kini:i===kini})).filter(Boolean);return l.length?l:[kosong('Belum ada bagian yang berisi tulisan.')]},
    pita(){const T=(v.tanda||[]).map(t=>[t,Tata.tempat(v,t)]).filter(([,i])=>i>=0).sort((a,b)=>a[1]-b[1]),ada=sini(),b=el('button',{className:'cta alt',id:'aPita',onclick:()=>{ubah('sini');isiTab()}},Icon('pita'),ada?`Lepas pita di halaman ${at+1}`:`Pasang pita di halaman ${at+1}`);
      return[b,...T.map(([t,i])=>el('div',{className:'bw'},baris(i,namaSec(v,Math.max(0,Tata.bagian(v,i))),cuplik(t)||(t.at?new Date(t.at).toLocaleDateString('id-ID',{day:'numeric',month:'long'}):''),{kini:i===at}),el('button',{className:'ic','aria-label':`Lepas pita halaman ${i+1}`,onclick:()=>{ubah(t.id);isiTab()}},Icon('tutup')))),...(T.length?[]:[kosong('Pasang pita di halaman yang ingin kamu datangi lagi. Tempat terakhir membaca selalu diingat sendiri, tanpa pita.')])]},
    cari(){const i=el('input',{id:'aQ',type:'text',inputMode:'search',enterKeyHint:'search',autocomplete:'off',className:'field',placeholder:'Cari kata atau kalimat','aria-label':'Cari di dalam tulisan',value:kata,oninput:()=>{kata=i.value;clearTimeout(tm);tm=setTimeout(hasil,140)},onkeydown:e=>{if(e.key==='Enter')i.blur()}}),h=el('div',{id:'aH'}),hasil=()=>{const R=cari(v,kata);
          h.replaceChildren(...(kata.trim().length<2?[kosong('Tulis minimal dua huruf.')]:!R.length?[kosong(`"${kata.trim()}" tidak ada di tulisan ini.`)]:[el('p',{className:'note',role:'status'},R.length>=200?'200 hasil pertama':`${R.length} hasil`),...R.map(r=>{const hal=Tata.tempat(v,{s:r.s,w:r.w}),b=baris(hal,namaSec(v,r.i),'',{sorot:{i:r.i,w:r.w,n:r.n}}),a=Math.max(0,r.w-5);b.querySelector('.bt').replaceChildren(el('span',{className:'cp'},(a?'… ':'')+r.k.slice(a,r.w).join(' ')+' ',el('mark',{},r.k.slice(r.w,r.w+r.n).join(' ')),' '+r.k.slice(r.w+r.n,r.w+r.n+9).join(' ')),el('small',{},namaSec(v,r.i)));return b})]))};hasil();return[i,h]}};
  function isiTab(){const teks=!v.asli||v.teks,T={bab:v.kind==='diary'?'Hari':v.kind==='buku'||v.kind==='bacaan'?'Bab':'Bagian',pita:'Penanda',...(teks?{cari:'Cari'}:{})};if(!T[tab])tab='bab';$('aT').replaceChildren(Seg('arah',T,tab,k=>{tab=k;isiTab();if(k==='cari')$('aQ').focus()}));box.replaceChildren(...ISI[tab]());box.scrollTop=0;const k=tab==='bab'&&box.querySelector('.kini');if(k)box.scrollTop=k.offsetTop-box.offsetTop-box.clientHeight/2+30}
  const lompat=()=>{const n=parseInt(num.value);if(!(n>0)){num.focus();return}dlg.close();go(clamp(n,1,rapi())-1)};
  $('aGo').onclick=lompat;num.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();lompat()}};num.onfocus=()=>num.select();
  return{cari,open(a,i,t,o){v=a;at=i;go=o.go;sini=o.sini;ubah=o.ubah;if(t)tab=t;if(tab==='cari'&&t!=='cari')tab='bab';num.value=i+1;$('aM').textContent=`dari ${rapi().toLocaleString('id-ID')}`;dlg.showModal();isiTab();if(tab==='cari')$('aQ').focus();else dlg.focus()}}
})();

/* Info: hal yang perlu diketahui tentang satu tulisan. */
const Info=(()=>{const $=i=>document.getElementById(i);
  const kapan=t=>{if(!t)return'';const d=new Date(t),a=hari(d),k=new Date;k.setDate(k.getDate()-1);const j=d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}).replace(':','.');return a===hari()?`Hari ini, ${j}`:a===hari(k)?`Kemarin, ${j}`:`${d.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}, ${j}`};
  const besar=b=>b<1e6?`${Math.max(1,Math.round(b/1e3))} KB`:`${(b/1e6).toFixed(1).replace('.',',')} MB`,ribu=n=>n.toLocaleString('id-ID');
  async function data(a,v){const n=wordsOf(a),U={hari:'hari',bab:'bab',bagian:'bagian'}[KIND[a.kind].unit],isi=a.secs.filter(s=>wordsS(s)||s.foto).length,imp=a.kind==='bacaan',gb=new Set(a.secs.flatMap(s=>fotoDi({secs:[s]}))).size,hal=(v||await Tata.view(a)).pages.length;let bk='';if(a.berkas||a.asal){const r=a.berkas&&await Store.get('berkas',a.berkas);bk=[r?.n||a.asal,r&&besar(r.blob.size)].filter(Boolean).join(', ')}
    const baca=n/200,pin=berkunci(a),m=a.maju;
    return[['Jenis',KIND[a.kind].n+(pin?', disandikan':'')],[imp?'Masuk ke rak':'Dibuat',kapan(a.made)],!imp&&['Terakhir diedit',a.at-a.made>1500?kapan(a.at):'Belum pernah diubah'],
      ['Isi',[a.kind==='tulisan'&&isi<2?'':`${ribu(a.kind==='diary'?isi:a.secs.length)} ${U}`,n?`${ribu(n)} kata`:imp?'tanpa teks yang bisa dicari':'belum ada kata',gb?`${gb} gambar`:''].filter(Boolean).join(', ')],
      ['Tebal',`${ribu(hal)} halaman`],n&&['Lama membaca',`Sekitar ${baca>=90?`${(baca/60).toFixed(1).replace('.0','').replace('.',',')} jam`:lama(Math.max(1,baca))}`],n&&a.kind==='tulisan'&&['Bila dibacakan',(m=>m<1?'Kurang dari 1 menit':`Sekitar ${lama(m)}`)(minutes(a,Prefs.wpm))],
      ['Terakhir dibaca',a.baca?`${kapan(a.baca)}${m?`, halaman ${ribu(m.i+1)} dari ${ribu(m.n)}`:''}`:'Belum pernah dibuka'],a.tanda?.length&&['Pita penanda',String(a.tanda.length)],bk&&['Berkas asal',bk]].filter(Boolean)}
  return{data,async open(a,v){const d=await data(a,v);$('infT').textContent=a.title;$('infB').replaceChildren(...d.flatMap(([k,t])=>[el('dt',{},k),el('dd',{},t)]));$('info').showModal()}}
})();
