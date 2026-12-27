/* Penyimpanan lokal di IndexedDB, dengan cadangan memori bila diblokir. */
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const Store=(()=>{
  let db=null;const mem={karya:new Map,foto:new Map,sampul:new Map,berkas:new Map,ide:new Map};
  const ready=new Promise(res=>{try{const q=indexedDB.open('larik',4);
    q.onupgradeneeded=()=>{for(const n of['karya','foto','sampul','berkas','ide'])if(!q.result.objectStoreNames.contains(n))q.result.createObjectStore(n,{keyPath:'id'})};
    q.onsuccess=()=>{db=q.result;db.onversionchange=()=>db.close();res()};q.onerror=q.onblocked=()=>res()}catch{res()}});
  const run=(s,mode,f)=>ready.then(()=>new Promise((ok,no)=>{const t=db.transaction(s,mode),r=f(t.objectStore(s));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)}));
  const all=async s=>{await ready;return db?run(s,'readonly',o=>o.getAll()):[...mem[s].values()]};
  const get=async(s,k)=>{await ready;return db?run(s,'readonly',o=>o.get(k)):mem[s].get(k)};
  const put=async(s,v)=>{await ready;return db?run(s,'readwrite',o=>o.put(v)):void mem[s].set(v.id,v)};
  const del=async(s,k)=>{await ready;return db?run(s,'readwrite',o=>o.delete(k)):void mem[s].delete(k)};
  const keys=async s=>{await ready;return db?run(s,'readonly',o=>o.getAllKeys()):[...mem[s].keys()]};
  // foto diary yang terkunci hanya terbaca selama diarynya terbuka
  // penuh: berikut sumber aslinya, bila ada
  const foto=async(id,penuh)=>{const r=await get('foto',id);return r?.iv?Kunci.foto(r,penuh):r};
  const bmp=new Map;
  function bitmap(id){if(!id)return Promise.resolve(null);if(bmp.has(id))return bmp.get(id);const p=foto(id).then(r=>r?createImageBitmap(r.blob):null).catch(()=>null);bmp.set(id,p);p.then(b=>b||bmp.delete(id));if(bmp.size>16)bmp.delete(bmp.keys().next().value);return p}
  /* Satu foto: blob untuk layar, paling panjang 1600 piksel. asli: sumbernya yang utuh, hanya bila HD atau dipotong.
     p: potongannya {x,y,w,h,r}, pecahan 0 sampai 1 dari sumber yang sudah diputar r kali 90 derajat. */
  const LAYAR=1600,baca=f=>createImageBitmap(f,{imageOrientation:'from-image'}),jpeg=(c,q)=>new Promise((r,x)=>c.toBlob(b=>b?r(b):x(Error('foto')),'image/jpeg',q));
  function olah(b,p,maks){const{x,y,w,h,r}=p||{x:0,y:0,w:1,h:1,r:0},W=r%2?b.height:b.width,H=r%2?b.width:b.height,k=Math.min(1,maks/Math.max(w*W,h*H)),c=mk(Math.max(1,w*W*k),Math.max(1,h*H*k)),t=c.getContext('2d');t.fillStyle='#fff';t.fillRect(0,0,c.width,c.height);t.imageSmoothingQuality='high';t.scale(k,k);t.translate(W/2-x*W,H/2-y*H);t.rotate(r*Math.PI/2);t.drawImage(b,-b.width/2,-b.height/2);return c}
  async function simpanFoto(b,asli,p){const c=olah(b,p,LAYAR),v={id:uid(),blob:await jpeg(c,.86),w:c.width,h:c.height,...(asli?{asli}:{}),...(p?{p}:{})};await put('foto',v);return{id:v.id,a:v.w/v.h}}
  const besar=b=>Math.max(b.width,b.height)>LAYAR;
  // i: urutannya di pemilih foto Android, bila berasal dari sana
  async function addPhoto(f,i=-1){const b=await baca(f).catch(async e=>{if(i<0||!Host.android)throw e;f=await Host.foto(i);return baca(f)});
    try{return await simpanFoto(b,Prefs.foto==='hd'&&besar(b)?await tanpaJejak(f).catch(()=>null)||await jpeg(olah(b,null,1/0),.95):null)}finally{b.close()}}
  // potongan baru selalu jadi foto baru, supaya Urungkan tetap punya yang lama
  const potong=(b,sumber,p)=>simpanFoto(b,p||besar(b)?sumber:null,p);
  // untuk cetak: digambar dari sumber aslinya
  async function bitmapHd(id){try{const r=await foto(id,true);if(r?.asli){const b=await baca(r.asli),c=olah(b,r.p,2600);b.close();return c}}catch(e){console.warn('foto HD tidak terbaca',e)}return bitmap(id)}
  // foto yang tidak dipakai karya mana pun dibuang saat aplikasi dibuka. Yang baru masuk sejak itu dibiarkan, siapa tahu masih dalam perjalanan ke tulisannya
  const awal=Date.now();async function sweep(list){const used=new Set;for(const a of list){fotoDi(a).forEach(i=>used.add(i));if(a.berkas)used.add(a.berkas)}for(const n of['foto','berkas'])for(const k of await keys(n))if(!used.has(k)&&!(parseInt(k.slice(0,8),36)>=awal))await del(n,k);for(const c of await all('sampul'))if(!list.some(a=>a.id===c.id))await del('sampul',c.id)}
  return{all,get,put,del,foto,lupa:()=>bmp.clear(),bitmap,bitmapHd,baca,olah,potong,addPhoto,sweep}
})();
/* JPEG yang sama persis gambarnya, tanpa lokasi, data kamera, dan video yang menempel. Hanya arah putarnya yang ditinggal. null bila susunannya tidak dikenal. */
async function tanpaJejak(f){const u=new Uint8Array(await f.arrayBuffer()),v=new DataView(u.buffer),o=[u.subarray(0,2)],nama=(i,s)=>[...s].every((c,k)=>u[i+k]===c.charCodeAt(0));if(u[0]!==255||u[1]!==0xD8)return null;
  let i=2,arah=1;for(;;){if(i+2>u.length||u[i]!==255)return null;const m=u[i+1];if(m===255){i++;continue}if(m===0xD9){o.push(u.subarray(i,i+2));break}
    if(i+4>u.length)return null;const e=i+2+v.getUint16(i+2);
    if(m===0xE1&&nama(i+4,'Exif'))try{const t=i+10,le=u[t]===0x49,d=t+v.getUint32(t+4,le);for(let k=v.getUint16(d,le);k--;)if(v.getUint16(d+2+k*12,le)===0x112)arah=v.getUint16(d+10+k*12,le)}catch{}
    // yang dibuang: APP1 sampai APP15 dan komentar, kecuali profil warna dan penanda Adobe
    if(!(m>=0xE1&&m<=0xEF||m===0xFE)||m===0xEE||m===0xE2&&nama(i+4,'ICC_PROFILE'))o.push(u.subarray(i,e));i=e;
    if(m===0xDA){let j=i;while(j<u.length-1&&(u[j]!==255||u[j+1]===0||u[j+1]>=0xD0&&u[j+1]<=0xD7))j++;o.push(u.subarray(i,j));i=j}}
  if(arah>1&&arah<9)o.splice(1,0,new Uint8Array([255,0xE1,0,34,69,120,105,102,0,0,77,77,0,42,0,0,0,8,0,1,1,18,0,3,0,0,0,1,0,arah,0,0,0,0,0,0]));return new Blob(o,{type:'image/jpeg'})}
