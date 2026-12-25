/* Impor PDF, Word, dan teks: isinya dibaca di perangkat ini, lalu disusun menjadi bab. */
class Gagal extends Error{} // pesannya aman ditampilkan apa adanya

/* ---- PDF: pustaka baru dimuat saat dibutuhkan ---- */
const Pdf=(()=>{let L=null,now=null,q=Promise.resolve();const at=new URL('pustaka/',document.baseURI).href;
  const lib=()=>L??=import(at+'tambal.js').then(()=>import(at+'pdf.min.js')).then(m=>{m.GlobalWorkerOptions.workerSrc=at+'pekerja.js';return m}).catch(e=>{L=null;throw e});
  async function buka(blob){const m=await lib(),t=m.getDocument({data:new Uint8Array(await blob.arrayBuffer()),wasmUrl:at,standardFontDataUrl:at,isEvalSupported:false,enableXfa:false,verbosity:0});
    try{return await t.promise}catch(e){if(e?.name==='PasswordException')throw new Gagal('PDF itu dikunci kata sandi. Buka kuncinya dulu, lalu coba lagi.');if(e?.name==='InvalidPDFException')throw new Gagal('PDF itu rusak atau tidak lengkap.');throw e}}
  // satu dokumen saja yang dibiarkan terbuka, supaya memori HP tetap lega
  async function doc(id){if(now?.id===id)return now.p;tutup();const p=Store.get('berkas',id).then(r=>{if(!r)throw Error('berkas');return buka(r.blob)});now={id,p};p.catch(()=>{if(now?.p===p)now=null});return p}
  function tutup(){const o=now;now=null;o?.p.then(d=>d.loadingTask?.destroy?.()).catch(()=>{})}
  async function gambar(d,n,w,h){const c=mk(w,h),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);const g=await d.getPage(n),v=g.getViewport({scale:1}),k=Math.min(c.width/v.width,c.height/v.height);
    await g.render({canvas:c,canvasContext:x,viewport:g.getViewport({scale:k,offsetX:(c.width-v.width*k)/2,offsetY:(c.height-v.height*k)/2})}).promise;g.cleanup();return c}
  // halaman asli digambar bergiliran; warna kertas pilihan pembaca tetap berlaku
  function halaman(a,p,w,masih){const r=q.catch(()=>{}).then(async()=>{if(masih&&!masih())return mk(4,4);const h=Math.round(w*hOf(a));let c,tm;try{c=await Promise.race([doc(a.berkas).then(d=>gambar(d,p.asli,w,h)),new Promise((_,no)=>tm=setTimeout(()=>no(Error('terlalu lama')),2e4))])}catch(e){console.error(e);c=mk(w,h);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#667';x.font=fontCss('bersih',w*.04);x.textAlign='center';x.fillText('Halaman ini tidak bisa digambar',w/2,h/2)}finally{clearTimeout(tm)}
      const x=c.getContext('2d'),[bg]=paperOf(a);if(a.paper==='malam'){x.globalCompositeOperation='difference';x.fillStyle='#fff';x.fillRect(0,0,w,h);x.globalCompositeOperation='lighten';x.fillStyle=bg;x.fillRect(0,0,w,h)}else if(a.paper&&a.paper!=='putih'){x.globalCompositeOperation='multiply';x.fillStyle=bg;x.fillRect(0,0,w,h)}x.globalCompositeOperation='source-over';if(p.pita&&!a.bersih)pita(x,w);return c});q=r;return r}
  return{buka,gambar,halaman,tutup}})();

const Impor=(()=>{
  const esc=t=>t.replace(/\*/g,'\\*'),bersih=t=>t.replace(/[\u0000-\u0008\u000b-\u001f\u00ad\ufeff\ufffc]/g,'').replace(/[ \t\u00a0]+/g,' ').trim();
  const nama=f=>bersih((f||'').replace(/\.[a-z0-9]{2,5}$/i,'').replace(/[_]+/g,' ')).slice(0,90)||'Bacaan';
  const BAB=/^(bab|chapter|bagian|part)\s+([ivxlc]+|\d+)\b/i;

  /* balok: {t, lv?, pg?}. lv = tingkat judul, 0 atau kosong = paragraf biasa */
  function susun(B){B=B.filter(b=>b.t);if(!B.some(b=>b.lv))B.forEach((b,i)=>{if(BAB.test(b.t)&&b.t.length<70){b.lv=1;const n=B[i+1];if(n&&!n.lv&&n.t.length<90&&!/[.,;:]$/.test(n.t)&&b.t.length<14){b.t+=' '+n.t;n.t=''}}});B=B.filter(b=>b.t);
    const c=[0,0,0,0,0,0,0,0,0,0];for(const b of B)if(b.lv)c[b.lv]++;let L=[1,2,3].find(l=>c[l]>1)||[1,2,3,4,5,6].find(l=>c[l])||0;while(L>1&&c.slice(1,L+1).reduce((x,y)=>x+y)>400)L--;
    const S=[];let s=null,w=0;const baru=(h,pg)=>{s={id:uid(),h:h.slice(0,200),t:[],...(pg!==undefined?{pg,hl:[]}:{})};w=0;S.push(s)};
    for(const b of B){if(b.lv&&b.lv<=L){const h=bersih(b.t.replace(/\\?\*/g,''));if(s&&!s.t.length&&/^(bab|chapter|bagian)\b/i.test(s.h)&&s.h.length<16)s.h=`${s.h} ${h}`.slice(0,200);else baru(h,b.pg);continue}
      if(!s)baru('',b.pg);if(s.hl&&b.pg!==undefined&&(!s.hl.length||s.hl.at(-1)[1]<b.pg))s.hl.push([w,b.pg]);s.t.push(b.lv?'## '+b.t:b.t);if(!GAMBAR.test(b.t))w+=b.t.split(/\s+/).length}
    if(S.length>1&&!S[0].h)S[0].h='Awal';return S.map(s=>({...s,t:s.t.join('\n')}))}

  /* ---- PDF: potongan huruf disatukan jadi baris, baris jadi paragraf ---- */
  async function barisDari(g){const{items}=await g.getTextContent(),out=[];let l=null;for(const i of items){if(!i.str&&!i.hasEOL)continue;const[a,b,c,e,x,y]=i.transform;if(Math.abs(b)>Math.abs(a)*.2)continue;const h=Math.hypot(c,e)||i.height||10;
      if(i.str){if(l&&Math.abs(l.y-y)<l.h*.55&&x>l.x1-l.h*3){if(x-l.x1>h*.14&&!/\s$/.test(l.t)&&!/^\s/.test(i.str))l.t+=' ';l.t+=i.str;l.x1=Math.max(l.x1,x+i.width);l.x0=Math.min(l.x0,x);if(i.str.trim().length>1)l.h=Math.max(l.h,h)}else{l={t:i.str,x0:x,x1:x+i.width,y,h};out.push(l)}}}
    return out.map(l=>({...l,t:bersih(l.t)})).filter(l=>l.t)}
  const tengah=v=>{v=[...v].sort((a,b)=>a-b);return v[v.length>>1]||0};
  // judul dari daftar isi PDF dicocokkan dengan barisnya di halaman, berurutan dari atas ke bawah
  const rapat=t=>t.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  function cocok(H,O){let pg=-1,c=0;for(const o of O){if(o.pg!==pg){pg=o.pg;c=0}const L=H[pg];if(!L)continue;const k=rapat(o.h);let at=-1,n=1;for(let i=c;i<L.length&&at<0;i++){let g='';for(let j=i;j<Math.min(L.length,i+4);j++){g+=rapat(L[j].t);if(g===k||g.length>4&&k.length>g.length&&k.endsWith(g)&&/^(bab|bagian|chapter|part|\d)/.test(k)&&j===i){at=i;n=j-i+1;break}if(!k.startsWith(g))break}}
      if(at<0){const q=L[c]||L.at(-1)||{x0:0,x1:0,y:0,h:10};L.splice(c,0,{...q,t:o.h,judul:1});c++}else{L.splice(at,n,{...L[at],t:o.h,judul:1});c=at+1}}}
  function paragraf(H,O){ // H: baris tiap halaman
    const kunci=t=>t.replace(/\d+/g,'#').toLowerCase(),F=new Map;for(const p of H)for(const k of new Set([...p.slice(0,2),...p.slice(-2)].map(l=>kunci(l.t))))F.set(k,(F.get(k)||0)+1);const ulang=Math.max(3,H.length*.3);
    // kepala dan kaki halaman yang berulang serta nomor halaman dibuang
    H=H.map(p=>p.filter((l,i)=>!((i<2||i>=p.length-2)&&(F.get(kunci(l.t))>=ulang&&l.t.length<120||/^[-–—\s]*(\d{1,4}|[ivxlc]{1,6})[-–—\s]*$/i.test(l.t)))));
    if(O)cocok(H,O);const N=new Map;for(const p of H)for(const l of p){if(l.judul)continue;const h=Math.round(l.h*2)/2;N.set(h,(N.get(h)||0)+l.t.length)}const badan=[...N].sort((a,b)=>b[1]-a[1])[0]?.[0]||10;
    // huruf besar pembuka paragraf disatukan lagi dengan katanya
    H=H.map(p=>{const o=[];for(let i=0;i<p.length;i++){const l=p[i],q=p[i+1];if(/^\p{Lu}$/u.test(l.t)&&l.h>badan*1.7&&q&&/^[\p{Ll}\s]/u.test(q.t)){N.set(Math.round(l.h*2)/2,(N.get(Math.round(l.h*2)/2)||1)-1);p[i+1]={...q,t:l.t+q.t};continue}o.push(l)}return o});
    const besar=[...N.keys()].filter(h=>N.get(h)>0).filter(h=>h>=badan*1.22).sort((a,b)=>b-a),lv=l=>{if(l.judul)return 1;const h=Math.round(l.h*2)/2;if(h<badan*1.22||l.t.length>140||!/\p{L}/u.test(l.t))return 0;const k=besar.findIndex(b=>Math.abs(b-h)<=.5);return Math.min(3,1+Math.max(0,k))+(O?1:0)};
    const sela=[];for(const p of H)p.forEach((l,i)=>{const q=p[i-1];if(q&&q.y>l.y&&Math.abs(l.h-badan)<1)sela.push(q.y-l.y)});const m=tengah(sela)||badan*1.3,B=[];let cur=null,prev=null;
    H.forEach((p,pg)=>{const kiri=tengah(p.map(l=>l.x0)),kanan=Math.max(...p.map(l=>l.x1),0),lebar=Math.max(1,kanan-kiri);
      p.forEach((l,i)=>{const v=lv(l),akhir=prev&&/[.!?:;”"»)\]]$/.test(prev.t),butir=/^([•●▪◦‣–-]|\d{1,3}[.)]|[a-z][.)])\s/.test(l.t),dy=i&&prev?prev.y-l.y:0;
        let pecah=!cur||v!==(cur.lv||0)||butir||l.judul||prev?.judul;if(!pecah&&!v){pecah=i?dy>m*1.4||l.x0-prev.x0>l.h*.9&&(akhir||prev.x0<=kiri+2)||prev.x1<prev.R-prev.L*.16&&akhir:akhir&&(l.x0-kiri>l.h*.9||prev.x1<prev.R-prev.L*.16)}else if(!pecah&&v)pecah=!i||dy>l.h*2.4;
        if(pecah){cur={t:l.t,lv:v,pg};B.push(cur)}else{const u=cur.t.match(/(\p{L}+)-$/u);if(u&&/^\p{Ll}/u.test(l.t))cur.t=l.t.toLowerCase().startsWith(u[1].toLowerCase())?cur.t+l.t:cur.t.slice(0,-1)+l.t;else cur.t+=' '+l.t}
        prev={...l,R:kanan,L:lebar}})});return B}
  async function isi(d){let o;try{o=await d.getOutline()}catch{}const R=[];if(!o)return R;for(const n of o.slice(0,300)){try{let t=n.dest;if(typeof t==='string')t=await d.getDestination(t);if(!t)continue;const pg=typeof t[0]==='number'?t[0]:await d.getPageIndex(t[0]);const h=bersih(n.title||'');if(h)R.push({h,pg})}catch{}}return R.sort((a,b)=>a.pg-b.pg)}
  async function dariPdf(f,job){const d=await Pdf.buka(f);try{const n=d.numPages,H=[];let huruf=0;for(let i=1;i<=n;i++){if(job.stop)throw new Gagal('');job.step(i,n,'Membaca halaman');const g=await d.getPage(i),b=await barisDari(g);huruf+=b.reduce((s,l)=>s+l.t.length,0);H.push(b);g.cleanup()}
      const O=await isi(d),v=(await d.getPage(1)).getViewport({scale:1}),rasio=clamp(v.height/v.width,.42,1.9),teks=huruf>n*25;let secs;
      if(teks){const B=paragraf(H,O.length>1?O:null);
        for(const b of B)b.t=esc(b.t);secs=susun(B)}
      if(!secs?.length)secs=O.length?O.map(o=>({id:uid(),h:o.h,t:'',pg:o.pg,hl:[]})):[{id:uid(),h:'',t:'',pg:0,hl:[]}];
      job.step(n,n,'Membuat sampul dari halaman');const c=await Pdf.gambar(d,1,900,900*rasio),blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));let judul='';try{judul=bersih((await d.getMetadata()).info?.Title||'')}catch{}
      if(job.stop)throw new Gagal('');const foto={id:uid(),blob,w:c.width,h:c.height},berkas={id:uid(),blob:new Blob([f],{type:'application/pdf'}),n:f.name||''};await Store.put('foto',foto);await Store.put('berkas',berkas);
      return{judul:/^(untitled|microsoft word|document|dokumen)/i.test(judul)||/\.\w{3,4}$/.test(judul)?'':judul,secs,foto:foto.id,berkas:berkas.id,jml:n,rasio,teks,asli:!teks||rasio<1,nojudul:true,desain:'penuh'}}finally{d.loadingTask?.destroy?.()}}

  /* ---- Word: .docx adalah zip berisi XML ---- */
  function zip(buf){const v=new DataView(buf),n=v.byteLength,D=new TextDecoder;let e=n-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Gagal('Berkas itu rusak atau bukan dokumen Word.');const M=new Map;let p=v.getUint32(e+16,true);
    for(let i=v.getUint16(e+10,true);i>0&&p+46<=n&&v.getUint32(p,true)===0x02014b50;i--){const a=v.getUint16(p+28,true),b=v.getUint16(p+30,true),c=v.getUint16(p+32,true);M.set(D.decode(new Uint8Array(buf,p+46,a)),{m:v.getUint16(p+10,true),z:v.getUint32(p+20,true),o:v.getUint32(p+42,true)});p+=46+a+b+c}
    const raw=async k=>{const f=M.get(k);if(!f)return null;const s=f.o+30+v.getUint16(f.o+26,true)+v.getUint16(f.o+28,true),d=new Uint8Array(buf,s,f.z);if(!f.m)return d;if(typeof DecompressionStream==='undefined')throw new Gagal('Perbarui Android System WebView di Play Store untuk membuka berkas Word.');return new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())};
    return{raw,ada:k=>M.has(k),xml:async k=>{const d=await raw(k);return d&&new DOMParser().parseFromString(D.decode(d),'application/xml')}}}
  const anak=(e,n)=>e?[...e.children].filter(c=>c.localName===n):[],satu=(e,...p)=>p.reduce((x,n)=>x&&[...x.children].find(c=>c.localName===n),e),val=e=>e&&[...e.attributes].find(a=>a.localName==='val')?.value,nyala=e=>!!e&&!/^(0|false|off|none)$/.test(val(e)??'1');
  const romawi=n=>[[1000,'m'],[900,'cm'],[500,'d'],[400,'cd'],[100,'c'],[90,'xc'],[50,'l'],[40,'xl'],[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']].reduce((s,[v,r])=>{while(n>=v){s+=r;n-=v}return s},'');
  const nomor=(f,n)=>({decimal:n,decimalZero:n,lowerLetter:String.fromCharCode(96+((n-1)%26+1)),upperLetter:String.fromCharCode(64+((n-1)%26+1)),lowerRoman:romawi(n),upperRoman:romawi(n).toUpperCase()})[f];
  async function dariDocx(f,job){const Z=zip(await f.arrayBuffer());if(!Z.ada('word/document.xml'))throw new Gagal('Berkas itu bukan dokumen Word (.docx).');job.step(0,1,'Membuka dokumen');
    const[doc,sty,rel,num,kaki,inti]=await Promise.all(['word/document.xml','word/styles.xml','word/_rels/document.xml.rels','word/numbering.xml','word/footnotes.xml','docProps/core.xml'].map(k=>Z.xml(k).catch(()=>null)));
    const G=new Map;for(const s of sty?anak(sty.documentElement,'style'):[]){const id=[...s.attributes].find(a=>a.localName==='styleId')?.value,n=(val(satu(s,'name'))||'').toLowerCase(),o=val(satu(s,'pPr','outlineLvl'));G.set(id,{n,b:val(satu(s,'basedOn')),lv:+(n.match(/^heading (\d)/)?.[1]||0)||(o!==undefined&&+o<9?+o+1:0),i:nyala(satu(s,'rPr','i')),num:satu(s,'pPr','numPr')})}
    const gaya=(id,k,d=0)=>{const g=G.get(id);return!g||d>9?0:g[k]||gaya(g.b,k,d+1)};
    const T=new Map([...(rel?.documentElement.children||[])].map(r=>[r.getAttribute('Id'),r.getAttribute('Target')])),abs=new Map(num?anak(num.documentElement,'abstractNum').map(a=>[[...a.attributes].find(x=>x.localName==='abstractNumId').value,anak(a,'lvl').map(l=>[val(satu(l,'numFmt')),+(val(satu(l,'start'))||1)])]):[]),numI=new Map(num?anak(num.documentElement,'num').map(a=>[[...a.attributes].find(x=>x.localName==='numId').value,val(satu(a,'abstractNumId'))]):[]),hit=new Map;
    const B=[],simpan=[],catat=[];let judul='',gb=0;
    async function lari(e,o,mi){for(const c of e.children){const n=c.localName;if(n==='r'){const i=satu(c,'rPr','i'),it=i?nyala(i):mi;for(const t of c.children){const k=t.localName;if(k==='t')o.push({t:t.textContent,i:it});else if(k==='tab')o.push({t:' '});else if(k==='br'||k==='cr')o.push({t:/page|column/.test([...t.attributes].find(a=>a.localName==='type')?.value||'')?'':'\n'});else if(k==='noBreakHyphen')o.push({t:'-'});else if(k==='footnoteReference'){const id=[...t.attributes].find(a=>a.localName==='id')?.value;catat.push(id);o.push({t:`[${catat.length}]`})}
            else if(k==='drawing'||k==='pict'||k==='AlternateContent'||k==='object'){const s=k==='AlternateContent'?t.children[0]:t,b=s&&[...s.getElementsByTagName('*')].find(x=>x.localName==='blip'||x.localName==='imagedata'),r=b&&[...b.attributes].find(a=>/^(embed|id)$/.test(a.localName)&&a.prefix)?.value,p=r&&T.get(r);
              if(p&&gb<400&&/\.(png|jpe?g|gif|bmp|webp)$/i.test(p)){try{const d=await Z.raw(p.startsWith('/')?p.slice(1):'word/'+p),g=await Store.addPhoto(new Blob([d]));simpan.push(g.id);gb++;o.push({g:`[[gambar:${g.id}:${g.a.toFixed(3)}]]`})}catch(e){console.warn('gambar dilewati',e)}}}}}
        else if(/^(hyperlink|ins|smartTag|sdt|sdtContent|fldSimple|customXml)$/.test(n))await lari(c,o,mi)}}
    const teks=o=>{const out=[];let k=[];for(const r of o){if(r.g){out.push(k,r.g);k=[]}else if(r.t){const l=k.at(-1);l&&!!l.i===!!r.i?l.t+=r.t:k.push({...r})}}out.push(k);
      return out.flatMap(z=>typeof z==='string'?[z]:[z.map(r=>{const t=esc(r.t);if(!r.i||!t.trim())return t;return t.split('\n').map(q=>q.trim()?q.match(/^\s*/)[0]+'*'+q.trim()+'*'+q.match(/\s*$/)[0]:q).join('\n')}).join('')]).flatMap(t=>t.split('\n')).map(bersih).filter(Boolean)};
    async function par(p){const id=val(satu(p,'pPr','pStyle')),g=gaya(id,'n')||'';if(/^(toc|table of)/.test(g))return;const o=[];await lari(p,o,!!gaya(id,'i'));let t=teks(o);if(!t.length)return;const ov=val(satu(p,'pPr','outlineLvl'));let lv=ov!==undefined&&+ov<9?+ov+1:gaya(id,'lv')||0;
      if(g==='title'){if(!judul){judul=t.join(' ').replace(/\\?\*/g,'');return}lv=1}
      const np=satu(p,'pPr','numPr')||(!lv&&gaya(id,'num')),ni=np&&val(satu(np,'numId')),il=+(np&&val(satu(np,'ilvl'))||0);
      if(ni&&ni!=='0'&&!lv){const[fm,st]=abs.get(numI.get(ni))?.[il]||['bullet',1];if(fm==='none');else if(fm==='bullet')t[0]='• '+t[0];else{const k=ni+':'+il,n=hit.has(k)?hit.get(k)+1:st;hit.set(k,n);for(let d=il+1;d<9;d++)hit.delete(ni+':'+d);t[0]=`${nomor(fm,n)??n}. ${t[0]}`}}
      if(lv){const q=t.filter(x=>!GAMBAR.test(x)).join(' ').replace(/^\*(.*)\*$/,'$1');if(q)B.push({t:q,lv});for(const x of t)if(GAMBAR.test(x))B.push({t:x})}else for(const x of t)B.push({t:x})}
    async function badan(e){let i=0;const n=e.children.length;for(const c of[...e.children]){if(job.stop)throw new Gagal('');if(++i%40===0){job.step(i,n,'Menyusun paragraf');await new Promise(r=>setTimeout(r))}
        if(c.localName==='p')await par(c);else if(c.localName==='sdt')await badan(satu(c,'sdtContent')||c);else if(c.localName==='tbl')for(const r of anak(c,'tr')){const s=[];for(const k of anak(r,'tc')){const o=[];for(const p of anak(k,'p')){await lari(p,o,false);o.push({t:' '})}for(const x of teks(o))GAMBAR.test(x)?B.push({t:x}):s.push(x)}if(s.length)B.push({t:s.join(' | ')})}}}
    try{await badan(satu(doc.documentElement,'body'));
      if(catat.length&&kaki){const F=new Map(anak(kaki.documentElement,'footnote').map(n=>[[...n.attributes].find(a=>a.localName==='id')?.value,n]));B.push({t:'Catatan kaki',lv:B.some(b=>b.lv===1)?1:Math.min(...B.filter(b=>b.lv).map(b=>b.lv),1)});for(const[i,id]of[...catat].entries()){const o=[];for(const p of anak(F.get(id),'p'))await lari(p,o,false);const t=teks(o).join(' ');if(t)B.push({t:`${i+1}. ${t}`})}}
      const secs=susun(B);if(!secs.length)throw new Gagal('Dokumen itu tidak berisi tulisan.');if(!judul)judul=bersih([...(inti?.documentElement.children||[])].find(c=>c.localName==='title')?.textContent||'');return{judul,secs,teks:true}}
    catch(e){for(const id of simpan)await Store.del('foto',id).catch(()=>{});throw e}}

  async function dariTeks(f){const t=(await f.text()).replace(/\r\n?/g,'\n');if(!t.trim())throw new Gagal('Berkas itu kosong.');const P=/\n\s*\n/.test(t)?t.split(/\n\s*\n/).map(p=>p.replace(/\n/g,' ')):t.split('\n');const B=P.map(p=>{const h=p.trim().match(/^(#{1,3})\s+(.*)/);return h?{t:esc(bersih(h[2])),lv:h[1].length}:{t:esc(bersih(p))}});return{judul:'',secs:susun(B),teks:true}}
  // jenis berkas dikenali dari isinya, bukan dari namanya
  async function jenis(f){const b=new Uint8Array(await f.slice(0,1100).arrayBuffer()),s=String.fromCharCode(...b);if(s.includes('%PDF-'))return'pdf';if(s.startsWith('PK\x03\x04'))return'docx';if(b[0]===0xd0&&b[1]===0xcf)return'doc';if(/^\s*\{\s*"larik"/.test(s.replace(/^\u00ef\u00bb\u00bf/,'')))return'larik';return b.includes(0)?'':'txt'}
  async function dari(f,job){const j=await jenis(f);if(!f.size)throw new Gagal('Berkas itu kosong.');if(f.size>220e6)throw new Gagal('Berkasnya terlalu besar. Batasnya 220 MB.');if(j==='doc')throw new Gagal('Itu format Word lama (.doc). Simpan ulang sebagai .docx, lalu coba lagi.');if(!j||j==='larik')throw new Gagal('Larik bisa membuka PDF, Word (.docx), dan teks (.txt).');
    const r=await({pdf:dariPdf,docx:dariDocx,txt:dariTeks})[j](f,job);r.judul=(r.judul||nama(f.name)).slice(0,90);return r}
  return{dari,jenis}
})();
