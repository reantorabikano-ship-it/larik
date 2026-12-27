/* Memotong dan memutar foto. Sumber aslinya tetap disimpan, jadi potongannya bisa diubah lagi kapan saja. */
const Potong=(()=>{const $=i=>document.getElementById(i),dlg=$('potong'),A=$('poA'),K=$('poK'),F=$('poF'),R=$('poR'),PENUH={x:0,y:0,w:1,h:1};
  let b=null,r=0,q=null,rasio=0,c=null,bentuk='';// q: bingkai dalam pecahan 0 sampai 1; rasio: lebar banding tinggi, 0 berarti bebas
  const f=()=>rasio&&rasio*c.height/c.width,jepit=(v,a,z)=>Math.min(z,Math.max(a,v));
  const taruh=()=>{for(const[k,v]of[['left',q.x],['top',q.y],['width',q.w],['height',q.h]])F.style[k]=v*100+'%'};
  function ukur(){const k=Math.min(A.clientWidth/c.width,Math.max(150,Math.min(innerHeight*.5,innerHeight-250))/c.height);K.style.width=c.width*k+'px';K.style.height=c.height*k+'px'}
  function gambar(){c?.remove();c=Store.olah(b,{...PENUH,r},1100);K.prepend(c);ukur()}
  // bingkai terbesar yang muat untuk bentuk itu, tetap di sekitar titik tengah yang lama
  function pas(){if(!rasio)return;const z=f(),w=Math.min(1,z),h=w/z,x=q.x+q.w/2,y=q.y+q.h/2;q={w,h,x:jepit(x-w/2,0,1-w),y:jepit(y-h/2,0,1-h)}}
  // sudut yang berseberangan diam di (ax,ay); sx dan sy: arah sudut yang ditarik
  function tarik(ax,ay,sx,sy,w,h){const mw=sx>0?1-ax:ax,mh=sy>0?1-ay:ay,kw=Math.min(mw,56/K.clientWidth),kh=Math.min(mh,56/K.clientHeight);w=jepit(w,kw,mw);h=jepit(h,kh,mh);if(rasio){w=Math.min(Math.max(w,h*f()),mw,mh*f());h=w/f()}q={w,h,x:sx>0?ax:ax-w,y:sy>0?ay:ay-h};taruh()}
  const geser=(x,y)=>{q={...q,x:jepit(x,0,1-q.w),y:jepit(y,0,1-q.h)};taruh()};
  F.onpointerdown=e=>{e.preventDefault();F.focus({preventScroll:true});const k=K.getBoundingClientRect(),X=v=>(v.clientX-k.left)/k.width,Y=v=>(v.clientY-k.top)/k.height,x0=X(e),y0=Y(e),a={...q},dekat=(d,p)=>Math.abs(d)*p<Math.min(36,p*.34);
    const kiri=dekat(x0-a.x,k.width)&&Math.abs(x0-a.x)<a.w/2,kanan=!kiri&&dekat(x0-a.x-a.w,k.width),atas=dekat(y0-a.y,k.height)&&Math.abs(y0-a.y)<a.h/2,bawah=!atas&&dekat(y0-a.y-a.h,k.height),sudut=(kiri||kanan)&&(atas||bawah),ax=kiri?a.x+a.w:a.x,ay=atas?a.y+a.h:a.y,gx=(kiri?a.x:a.x+a.w)-x0,gy=(atas?a.y:a.y+a.h)-y0;
    F.setPointerCapture(e.pointerId);F.onpointermove=v=>{if(v.pointerId!==e.pointerId)return;if(sudut)tarik(ax,ay,kiri?-1:1,atas?-1:1,kiri?ax-X(v)-gx:X(v)+gx-ax,atas?ay-Y(v)-gy:Y(v)+gy-ay);else geser(a.x+X(v)-x0,a.y+Y(v)-y0)};F.onpointerup=F.onpointercancel=()=>F.onpointermove=null};
  F.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;e.preventDefault();const[x,y]=[d[0]*.02,d[1]*.02];if(e.shiftKey)tarik(q.x,q.y,1,1,q.w+x+(rasio?y:0),rasio?0:q.h+y);else geser(q.x+x,q.y+y)};
  $('poPutar').onclick=()=>{r=(r+1)%4;q={x:1-q.y-q.h,y:q.x,w:q.h,h:q.w};gambar();pas();taruh()};
  addEventListener('resize',()=>dlg.open&&ukur());
  // sampul: lebar banding tinggi sampulnya, ditawarkan sebagai bentuk pertama. Hasil: {id,a}, atau null bila batal
  async function buka(id,sampul){let s;try{s=await Store.foto(id,true);b=await Store.baca(s.asli||s.blob)}catch(e){console.error(e);App.toast('Foto itu tidak bisa dibuka');return null}
    const lama=s.p||null,sumber=s.asli||s.blob,N={bebas:0,kotak:1,datar:4/3,tegak:3/4,sampul};r=lama?.r||0;q={...(lama||PENUH)};bentuk=sampul&&!lama?'sampul':'bebas';rasio=N[bentuk];
    const pilihan=()=>R.replaceChildren(Seg('poS',{...(sampul?{sampul:'Sampul'}:{}),bebas:'Bebas',kotak:'1 : 1',datar:'4 : 3',tegak:'3 : 4'},bentuk,v=>{bentuk=v;rasio=N[v];pas();taruh()}));
    pilihan();dlg.showModal();gambar();pas();taruh();$('poOk').disabled=false;F.focus({preventScroll:true,focusVisible:false});
    return new Promise(ok=>{let hasil=null;$('poUtuh').onclick=()=>{r=0;q={...PENUH};bentuk='bebas';rasio=0;pilihan();gambar();taruh()};
      $('poOk').onclick=async()=>{const t=$('poOk');if(t.disabled)return;t.disabled=true;const p=r||q.w<.999||q.h<.999?{...q,r}:null;try{if(JSON.stringify(p)!==JSON.stringify(lama))hasil=await Store.potong(b,sumber,p);dlg.close()}catch(e){console.error(e);t.disabled=false;App.toast(e?.name==='QuotaExceededError'?'Penyimpanan HP penuh, jadi potongannya belum tersimpan.':'Potongannya belum bisa disimpan. Coba lagi.')}};
      dlg.addEventListener('close',()=>{b.close();c.remove();c=null;ok(hasil)},{once:true})})}
  return{buka}})();
