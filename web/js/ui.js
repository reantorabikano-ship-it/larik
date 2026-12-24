/* Komponen bersama: pilihan bersegmen, gerak pindah tempat, dan tahan-lalu-seret. */
function Seg(id,opts,val,on){const n=Object.keys(opts),g=document.createElement('div');g.className='seg';g.setAttribute('role','group');g.append(document.createElement('i'));
  g.style.setProperty('--n',n.length);g.style.setProperty('--i',n.indexOf(val));
  for(const v of n){const b=document.createElement('button');b.type='button';b.id=`set-${id}-${v}`;b.textContent=opts[v];b.setAttribute('aria-pressed',v===val);
    b.onclick=()=>{g.style.setProperty('--i',n.indexOf(v));for(const z of g.querySelectorAll('button'))z.setAttribute('aria-pressed',z===b);setTimeout(()=>{on(v);document.getElementById(b.id)?.focus({preventScroll:true})},calm.matches?0:220)};g.append(b)}
  return g}

// ubah susunan, lalu gerakkan tiap bagian dari tempat lamanya ke tempat baru
function flip(els,part,change,ms=440){const was=new Map(els.map(e=>[e,part(e).getBoundingClientRect()]));for(const e of els)part(e).getAnimations().forEach(a=>a.id==='flip'&&a.cancel());change();if(calm.matches)return;
  for(const[e,o]of was){const p=part(e),r=p.getBoundingClientRect();if(!r.width||!o.width)continue;const dx=o.left-r.left,dy=o.top-r.top,k=o.width/r.width;if(Math.abs(dx)+Math.abs(dy)<1&&Math.abs(k-1)<.01)continue;
    const a=p.animate([{transformOrigin:'0 0',transform:`translate(${dx}px,${dy}px) scale(${k})`},{transformOrigin:'0 0',transform:'none'}],{duration:ms,easing:'cubic-bezier(.22,.8,.2,1)'});a.id='flip'}}

/* o: items(), part(el), swap(el,target), hold(el) bila dilepas tanpa digeser, scroll, axis, skip, can() */
function Reorder(root,o){let s=null,t=0,mute=0;
  const drop=()=>{clearTimeout(t);s=null};
  root.addEventListener('pointerdown',e=>{if(e.button||s||o.can&&!o.can()||o.skip&&e.target.closest(o.skip))return;const el=o.items().find(i=>i.contains(e.target));if(!el)return;
    s={el,id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,on:false,at:0};t=setTimeout(lift,360)});
  function lift(){const p=o.part(s.el),r=p.getBoundingClientRect(),c=p.querySelector('img,canvas'),g=document.createElement('div'),v=mk(c.naturalWidth||c.width,c.naturalHeight||c.height);v.getContext('2d').drawImage(c,0,0);
    g.className='ghost';g.style.width=r.width+'px';g.append(v);document.body.append(g);Object.assign(s,{on:true,g,gx:s.x-r.left,gy:s.y-r.top,w:r.width});s.el.classList.add('lifted');document.body.classList.add('drag');Book.buzz(16);
    v.animate([{transform:'none'},{transform:'scale(1.07)'}],{duration:260,easing:'cubic-bezier(.3,1.35,.5,1)',fill:'forwards'});place();requestAnimationFrame(loop)}
  const place=()=>s.g.style.transform=`translate(${s.x-s.gx}px,${s.y-s.gy}px)`;
  function loop(){if(!s?.on)return;const b=o.scroll.getBoundingClientRect(),x=o.axis==='x',p=x?s.x:s.y,a=x?b.left:Math.max(0,b.top),z=x?b.right:Math.min(innerHeight,b.bottom),e=x?46:110;
    const v=s.mv?(p<a+e?-(a+e-p):p>z-e?p-(z-e):0)*.16:0;if(v){o.scroll[x?'scrollLeft':'scrollTop']+=clamp(v,-14,14);over()}requestAnimationFrame(loop)}
  function over(){const n=performance.now();if(n-s.at<230)return;const q=o.items().find(i=>{if(i===s.el)return false;const r=i.getBoundingClientRect();return s.x>r.left&&s.x<r.right&&s.y>r.top&&s.y<r.bottom});if(!q)return;
    s.at=n;Book.buzz(6);const el=s.el;flip(o.items(),o.part,()=>{o.swap(el,q);el.classList.add('lifted')})}
  addEventListener('pointermove',e=>{if(!s||e.pointerId!==s.id)return;s.x=e.clientX;s.y=e.clientY;const m=Math.hypot(s.x-s.x0,s.y-s.y0);if(!s.on){if(m>9)drop();return}if(m>9)s.mv=true;place();if(s.mv)over()});
  const end=e=>{if(!s||e.pointerId!==s.id)return;const q=s;if(!q.on){drop();return}clearTimeout(t);s=null;mute=performance.now();document.body.classList.remove('drag');
    const r=o.part(q.el).getBoundingClientRect(),fin=()=>{q.el.classList.remove('lifted');q.g.remove()};
    if(calm.matches)fin();else{const now=q.g.style.transform;q.g.firstChild.animate([{transform:'scale(1.07)'},{transform:'none'}],{duration:300,fill:'forwards',easing:'ease-out'});q.g.animate([{transform:now},{transform:`translate(${r.left}px,${r.top}px) `}],{duration:300,easing:'cubic-bezier(.22,.8,.2,1)',fill:'forwards'}).finished.then(fin,fin)}
    if(!q.mv&&e.type==='pointerup')o.hold?.(q.el)};
  addEventListener('pointerup',end);addEventListener('pointercancel',end);
  root.addEventListener('touchmove',e=>{if(s?.on)e.preventDefault()},{passive:false});
  root.addEventListener('contextmenu',e=>e.preventDefault());
  // sesudah menyeret, ketukan yang tersisa tidak boleh membuka tulisan; hold() memanggil click sendiri (isTrusted false)
  root.addEventListener('click',e=>{if(e.isTrusted&&performance.now()-mute<350){e.preventDefault();e.stopPropagation()}},true)}

/* Pemilih warna sendiri: bidang jenuh-terang dan pita warna. */
const Pick=(()=>{const $=i=>document.getElementById(i),box=$('pick');let H=0,S=0,V=1,A=1,o=null,from=null;
  const hex2=v=>Math.round(clamp(v)*255).toString(16).padStart(2,'0');
  const rgb=()=>{const f=n=>{const k=(n+H/60)%6;return V-V*S*Math.max(0,Math.min(k,4-k,1))};return[f(5),f(3),f(1)]};
  const value=()=>'#'+rgb().map(hex2).join('')+(o?.alpha&&A<.995?hex2(A):'');
  function take(c){if(!/^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(c))return false;const[r,g,b]=rgb3(c).map(v=>v/255),x=Math.max(r,g,b),d=x-Math.min(r,g,b);V=x;S=x?d/x:0;if(d)H=60*(x===r?((g-b)/d+6)%6:x===g?(b-r)/d+2:(r-g)/d+4);A=o.alpha&&c.length>7?parseInt(c.slice(7),16)/255:1;return true}
  function show(typing){const base='#'+rgb().map(hex2).join('');box.style.setProperty('--h',`hsl(${H} 100% 50%)`);box.style.setProperty('--c',base);$('sv').firstChild.style.cssText=`left:${S*100}%;top:${(1-V)*100}%;background:${base}`;$('hue').firstChild.style.left=H/3.6+'%';$('chip').style.setProperty('--v',value());if(!typing)$('hex').value=value().toUpperCase()}
  const move=()=>{show();o.on(value())};
  const drag=(id,f)=>{const e=$(id);let on=false;const go=ev=>{const r=e.getBoundingClientRect();f(clamp((ev.clientX-r.left)/r.width),clamp((ev.clientY-r.top)/r.height));move()};
    e.onpointerdown=ev=>{on=true;e.setPointerCapture(ev.pointerId);go(ev)};e.onpointermove=ev=>{if(on)go(ev)};e.onpointerup=e.onpointercancel=()=>on=false;
    e.onkeydown=ev=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[ev.key];if(!d)return;ev.preventDefault();if(id==='sv'){S=clamp(S+d[0]*.02);V=clamp(V-d[1]*.02)}else if(id==='hue')H=clamp(H+(d[0]-d[1])*4,0,359.9);else A=clamp(A+(d[0]-d[1])*.03);move()}};
  drag('sv',(x,y)=>{S=x;V=1-y});drag('hue',x=>H=Math.min(359.9,x*360));
  $('hex').oninput=e=>{let c=e.target.value.trim();if(c&&c[0]!=='#')c='#'+c;if(take(c)){show(true);o.on(value())}};$('hex').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur()}};
  let ok=false;$('pOk').onclick=()=>{ok=true;box.close()};$('pNo').onclick=()=>box.close();
  box.addEventListener('pointerdown',e=>{if(e.target===box&&e.clientY<box.getBoundingClientRect().top)box.close()});
  box.addEventListener('close',()=>{const q=o,k=ok;o=null;if(!k)q.on(from);q.done?.(k)});
  // from: nilai sebelum dibuka, dikembalikan bila batal; start: warna awal pada bidang
  return{open(q){o=q;from=q.value;ok=false;if(!take(isHex(q.value)?q.value:q.start||'#6f8fd8'))take('#6f8fd8');show();box.showModal();$('sv').focus({preventScroll:true})},get on(){return box.open},shut:()=>box.close()}})();
