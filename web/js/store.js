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
  const foto=async id=>{const r=await get('foto',id);return r?.iv?Kunci.foto(r):r};
  const bmp=new Map;
  function bitmap(id){if(!id)return Promise.resolve(null);if(bmp.has(id))return bmp.get(id);const p=foto(id).then(r=>r?createImageBitmap(r.blob):null).catch(()=>null);bmp.set(id,p);p.then(b=>b||bmp.delete(id));if(bmp.size>16)bmp.delete(bmp.keys().next().value);return p}
  // foto dikecilkan dulu supaya penyimpanan HP tidak cepat penuh
  async function addPhoto(f){// foto dari pemilih Android kadang belum siap dibaca sesaat setelah pemilihnya ditutup, jadi dicoba sekali lagi
    const baca=()=>createImageBitmap(f,{imageOrientation:'from-image'}),b=await baca().catch(()=>new Promise(r=>setTimeout(r,400)).then(baca)),k=Math.min(1,1600/Math.max(b.width,b.height)),c=mk(b.width*k,b.height*k),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);b.close();
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.86)),v={id:uid(),blob,w:c.width,h:c.height};await put('foto',v);return{id:v.id,a:v.w/v.h}}
  // foto yang tidak dipakai karya mana pun dibuang saat aplikasi dibuka
  async function sweep(list){const used=new Set;for(const a of list){fotoDi(a).forEach(i=>used.add(i));if(a.berkas)used.add(a.berkas)}for(const n of['foto','berkas'])for(const k of await keys(n))if(!used.has(k))await del(n,k);for(const c of await all('sampul'))if(!list.some(a=>a.id===c.id))await del('sampul',c.id)}
  return{all,get,put,del,foto,lupa:()=>bmp.clear(),bitmap,addPhoto,sweep}
})();
