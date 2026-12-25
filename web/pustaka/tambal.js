/* Penambal untuk Android System WebView lama. pdf.js sudah membawa sebagian besar penambalnya sendiri; yang di bawah ini belum ada di dalamnya. */
const RS=globalThis.ReadableStream?.prototype;
if(RS&&!RS[Symbol.asyncIterator])Object.defineProperty(RS,Symbol.asyncIterator,{configurable:true,writable:true,value(){const r=this.getReader();return{next:()=>r.read().then(v=>{if(v.done)r.releaseLock();return v}),async return(v){await r.cancel().catch(()=>{});r.releaseLock();return{done:true,value:v}},[Symbol.asyncIterator](){return this}}}});
for(const C of[globalThis.Response,globalThis.Blob])if(C&&!C.prototype.bytes)Object.defineProperty(C.prototype,'bytes',{configurable:true,writable:true,async value(){return new Uint8Array(await this.arrayBuffer())}});
const AB=ArrayBuffer.prototype;
if(!AB.transfer){const pindah=function(n=this.byteLength){const b=structuredClone(this,{transfer:[this]});if(n===b.byteLength)return b;const c=new ArrayBuffer(n);new Uint8Array(c).set(new Uint8Array(b,0,Math.min(n,b.byteLength)));return c};
  for(const k of['transfer','transferToFixedLength'])Object.defineProperty(AB,k,{configurable:true,writable:true,value:pindah});
  if(!('detached'in AB))Object.defineProperty(AB,'detached',{configurable:true,get(){try{new Uint8Array(this);return false}catch{return true}}})}
