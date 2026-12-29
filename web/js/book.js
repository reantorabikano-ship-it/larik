/* Mesin buku: lembar kertas sebagai mesh yang melilit silinder, digambar WebGL2. Satuan: tinggi halaman = 1. */
let PW=.75;const BOARD=1.026,PI=Math.PI; // PW: lebar halaman, mengikuti ukuran buku
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t)},inout=t=>{t=clamp(t);return t<.5?4*t*t*t:1-(-2*t+2)**3/2};
let pace=0,reel=null,tilt=false; // pace & reel: dipakai saat merekam video
const tempo=()=>pace||({tenang:.68,sedang:1,cepat:1.500})[Prefs.tempo]||1;
const Book=(()=>{
  const cv=document.getElementById('gl');let gl,pr,U={},vaoN,aniso;
  const VS=`#version 300 es
  precision highp float;in vec2 uv;uniform int mode;uniform vec2 size,off,A,N,cam,O,view;uniform float side,R,ang,sc,persp,turn;out vec2 vUv,vP;out float vF;
  void main(){vec2 P=vec2(uv.x*size.x,(uv.y-.5)*size.y);float z=0.;vF=0.;vUv=uv;
  if(mode==1){float d=dot(P-A,N);if(d>0.){float p=min(d/R,3.14159265);float e=d<3.14159265*R?R*sin(p):3.14159265*R-d;z=R*(1.-cos(p));P+=N*(e-d);vF=p;}}
  else if(mode==2){z=P.x*sin(ang);P.x*=cos(ang);}else P.x*=side;
  if(mode==4){vP=P;gl_Position=vec4(uv.x*2.-1.,1.-uv.y*2.,0.,1.);if(turn>.5)gl_Position.xy=vec2(-gl_Position.y,gl_Position.x);return;}
  P+=off;vP=P;float w=1.-z*persp;vec2 c=(O/view*2.-1.)*w+(P-cam)*sc/view*2.;gl_Position=vec4(c.x,-c.y,-z*.5*w,w);if(turn>.5)gl_Position.xy=vec2(-gl_Position.y,gl_Position.x);}`;
  const FS=`#version 300 es
  precision highp float;precision highp int;in vec2 vUv,vP;in float vF;uniform sampler2D tF,tB;uniform int mode;uniform float side,R,ang,curl,gut,alpha;uniform vec2 A,N,size;uniform float pw;uniform vec4 flat_;out vec4 o;
  float flap(vec2 Q){float d=dot(Q-A,N);vec2 M=Q+N*(3.14159265*R-2.*min(d,0.));M-=N*max(d,0.);vec2 b=abs(M-vec2(pw*.5,0.))-vec2(pw*.5,.5);return smoothstep(0.,.035,R)*.3*exp(-length(max(b,0.))/(R*.45+.006));}
  float shade(vec2 Q){if(curl<.5)return 0.;float d=dot(Q-A,N),k=smoothstep(0.,.035,R);
    if(d>0.)return k*.42*exp(-max(d-R,0.)/(R*.9+.01));
    vec2 M=Q+N*(3.14159265*R-2.*d);vec2 b=abs(M-vec2(pw*.5,0.))-vec2(pw*.5,.5);float s=length(max(b,0.));return k*.3*exp(-s/(R*.45+.006));}
  void main(){
    if(mode==4){o=vec4(texture(tF,vUv).rgb,1.);return;}
    if(mode==3){vec2 b=abs(vUv-.5)*size-(size*.5-.17);float s=1.-clamp(length(max(b,0.))/.17,0.,1.);o=vec4(.13,.09,.16,1.)*alpha*s*s*s;return;}
    vec2 t=vec2(side<0.?1.-vUv.x:vUv.x,vUv.y);vec3 c;float l=1.;bool back=false;
    if(mode==1)back=vF>1.5707963;if(mode==2)back=ang>1.5707963;
    if(back)t.x=1.-vUv.x;
    vec3 a=texture(tF,t).rgb,b=texture(tB,t).rgb;c=back?b:a;c=mix(c,flat_.rgb,flat_.a);
    if(gut>0.){float g=vUv.x*size.x;l*=1.-gut*(.34*exp(-g/.018)+.13*exp(-g/.09));l+=gut*.035*exp(-pow((g-.13)/.07,2.));}
    if(mode==0)l*=1.-shade(vP);
    if(mode==1){if(vF<=0.)l*=1.-shade(vP);else if(!back)l*=(1.-flap(vP)*(1.-smoothstep(0.,1.3,vF)))*(1.-.36*pow(sin(vF),1.5));else{float q=(vF-1.5707963)/1.5707963;l*=.7+.36*smoothstep(0.,.7,q)-.06*smoothstep(.7,1.,q);}}
    if(mode==2)l*=1.-.32*sin(ang);
    o=vec4(min(c*l,1.),1.);}`;
  function init(){
    gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl)return false;
    const sh=(t,s)=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));return q};
    pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(pr,0,'uv');gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
    U={};for(const n of'mode size off A N cam O view side R ang sc persp tF tB curl gut alpha flat_ pw turn'.split(' '))U[n]=gl.getUniformLocation(pr,n);
    const nx=96,ny=56,v=[],ix=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)v.push(i/nx,j/ny);
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;ix.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1)}
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());vaoN=ix.length;ix.push(0,nx,ny*(nx+1),nx,ny*(nx+1)+nx,ny*(nx+1)); // bidang datar cukup dua segitiga
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
    gl.uniform1i(U.tF,0);gl.uniform1i(U.tB,1);gl.uniform1f(U.persp,.3);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    aniso=gl.getExtension('EXT_texture_filter_anisotropic');blank=null;tx.clear();const p=mk(1,1);p.getContext('2d').fillRect(0,0,1,1);kosong=upload(p);return true}
  cv.addEventListener('webglcontextlost',e=>e.preventDefault());
  cv.addEventListener('webglcontextrestored',()=>{init();if(al)prep()});

  /* ---- tekstur halaman ---- */
  let blank,kosong,al=null;const tx=new Map; // kunci -> {t, wait}
  function upload(c){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);return t}
  const n=()=>al.pages.length,S=()=>n()>>1;
  const key=i=>i==='c'||i==='k'?i:i<0||i>=n()?'e':al.pages[i].id;
  const texW=()=>Math.round(clamp(V.S0*PW*V.dpr,420,1280));
  function need(i){const k=key(i);let e=tx.get(k);if(e)return e.wait;
    e={t:null};tx.set(k,e);const a=al,w=texW();
    e.wait=(k==='c'?coverCanvas(a,w):k==='k'?(async()=>{const c=mk(w,w*hOf(a));drawBack(c.getContext('2d'),w,a);return c})():k==='e'?(async()=>{const c=mk(w,w*hOf(a));drawEnd(c.getContext('2d'),w,a);return c})():pageCanvas(al.pages[i],a,w,{masih:()=>tx.get(k)===e}))
      .then(c=>new Promise(r=>{if(tx.get(k)!==e)return r();e.c=c;e.r=r;pend.add(e);if(!reel&&(anims.size||g?.m))dirty();else put(e)}));return e.wait}
  // Mengirim gambar ke kartu grafis bisa memakan satu bingkai penuh. Selama ada yang bergerak, ditunda sampai tenang, kecuali halamannya sudah terlihat.
  const pend=new Set,put=e=>{if(!e.c)return;pend.delete(e);const c=e.c;e.c=null;e.t=upload(c);e.r();dirty()};
  const T=i=>{const e=tx.get(key(i));if(e?.c)put(e);if(e?.t)return e.t;need(i);if(!blank){const c=mk(4,4),x=c.getContext('2d');x.fillStyle=paperOf(al)[0];x.fillRect(0,0,4,4);blank=upload(c)}return blank};
  function prep(){const want=[2*s,2*s-1,2*s+1,2*s+2,2*s-2,2*s-3,2*s+3,2*s+4],keep=new Set(['c','e','k',...[...want,...leaves.flatMap(l=>[2*l.lo-1,2*l.lo,2*l.hi-1,2*l.hi])].map(key)]);
    for(const[k,e]of tx)if(!keep.has(k)){if(e.t)gl.deleteTexture(e.t);if(e.c){pend.delete(e);e.c=null;e.r()}tx.delete(k)}
    if(s===0)want.push('c');if(s===S())want.push('k');return want.reduce((p,i)=>p.then(()=>need(i)),Promise.resolve())}
  function flush(){for(const e of tx.values()){if(e.t)gl.deleteTexture(e.t);if(e.c){e.c=null;e.r()}}pend.clear();tx.clear();if(blank){gl.deleteTexture(blank);blank=null}}

  /* ---- keadaan ---- */
  const V={w:1,h:1,dpr:1,S:1,S0:1,cx:0,z:1,x:0,y:0,two:false};let s=0,side='R',cam=PW/2,leaves=[],lid=null,rear=null,face=null,grid=null,on=false,busy=false,change=()=>{};
  // leaves: lembar yang sedang melayang, yang terlama di depan. {lo,hi: di antara bentangan mana, E: titik tepi yang dipegang, F: letaknya sekarang, v: kecepatan, go: sedang jatuh sendiri}
  // lid: sampul depan {p:0 tertutup..1 terbuka}; rear: sampul belakang {p:0 terbuka..1 tertutup}; face: 'c'|'k' bila yang tampak sampul; grid: {rect,t}
  function size(){V.dpr=Math.min(devicePixelRatio||1,2.5);V.w=innerWidth;V.h=innerHeight;cv.width=Math.round(V.w*V.dpr);cv.height=Math.round(V.h*V.dpr);
    V.two=V.w>V.h*1.05;const cs=getComputedStyle(document.getElementById('reader').querySelector('.top')),t=parseFloat(cs.paddingTop)+52,b=parseFloat(getComputedStyle(document.getElementById('reader').querySelector('.bot')).bottom)+62;
    V.S0=Math.min((V.w-(V.two?48:30))/(V.two?PW*2:PW),V.h-t-b-14);V.luas=V.h-t-b;V.cy0=t+V.luas/2;letak()}
  /* Perbesaran: V.z kalinya, V.x dan V.y gesernya. Geseran berhenti di tepi kertas */
  const batasX=()=>Math.max(0,(V.S*PW*(V.two?2:1)-V.w)/2+18),batasY=()=>Math.max(0,(V.S-V.luas)/2+18);
  function letak(){V.S=V.S0*V.z;V.x=V.z>1?clamp(V.x,-batasX(),batasX()):0;V.y=V.z>1?clamp(V.y,-batasY()-66,batasY()):0; // 66: setinggi bilah perbesaran
    V.cx=V.w/2+V.x;V.cy=V.cy0+V.y}
  let geser=0;function meluncur(vx,vy){const n=++geser;play(dt=>{if(n!==geser)return true;V.x+=vx*dt;V.y+=vy*dt;letak();const e=Math.exp(-dt*5);vx*=e;vy*=e;return Math.hypot(vx,vy)<12})}
  // titik di tengah layar tetap di tengah
  function zoom(z){z=clamp(z,1,4);geser++;V.x*=z/V.z;V.y*=z/V.z;V.z=z;letak();dirty();tajamkan()}
  // halaman yang tampak digambar ulang sesuai besarnya, sesudah gerakannya reda. Yang sudah lewat dikembalikan ke ukuran biasa supaya hemat memori
  let ttj=0;const tajam=new Map;function tajamkan(){clearTimeout(ttj);ttj=setTimeout(()=>{if(!on||!al)return;if(busy||air()||panning||g?.m||anims.size)return tajamkan();
    const w=Math.round(clamp(V.S*PW*V.dpr,420,2048)),lihat=face?[]:(V.two?[2*s-1,2*s]:[side==='R'?2*s:2*s-1]).filter(i=>i>=0&&i<n());
    for(const[k,i]of[...tajam])if(!lihat.includes(i)||key(i)!==k){tajam.delete(k);if(key(i)===k)ulang(i,texW())}
    for(const i of lihat){const k=key(i),perlu=w>texW()*1.15;if(perlu){tajam.set(k,i);ulang(i,w)}else if(tajam.delete(k))ulang(i,texW())}},240)}
  const rest=()=>V.two?0:side==='R'?PW/2:-PW/2;

  const draw0=()=>{gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)};
  let raf=0,last=0;const anims=new Set;
  // hold: selama gambar sampul dan halaman belum lengkap, tidak ada yang digambar supaya bidang polos tidak sempat terlihat
  let hold=false;const dirty=()=>{if(!raf&&on&&!reel&&!hold)raf=requestAnimationFrame(tick)};
  function tick(t){raf=0;const dt=Math.min(.034,last?(t-last)/1000:.016);last=t;const c0=cam;for(const a of[...anims])if(a(dt))anims.delete(a);camV=(cam-c0)/dt||0;gesek(t);draw();if(anims.size)dirty();else{last=0;if(pend.size){if(!g?.m)put(pend.values().next().value);else setTimeout(dirty,60)}}}
  // seperti buku sungguhan: dibalik pelan tidak berbunyi, makin cepat makin terdengar. l.e: tenaga saat lembar dilepas
  const TAP=.5,keras=v=>clamp((Math.abs(v)-2.6)/4.4);
  let tg=0;function gesek(t){const dt=clamp((t-tg)/1000,.004,.05);tg=t;if(reel)return;let v=0,x=0;for(const l of leaves){const u=Math.abs(l.F.x-(l.bx??l.F.x))/dt/PW,w=l.e==null?keras(u):l.e*Math.min(1,u/2.2);l.bx=l.F.x;if(w>v){v=w;x=l.F.x/PW}}if(!leaves.length&&on&&!lid&&!rear)v=keras(camV/PW)*.5; // menggeser ke halaman sebelah
    if(v>.03)Bunyi.desir(v,x)}
  const play=f=>{anims.add(f);dirty()};
  const tween=(ms,f)=>new Promise(r=>{let t=0;ms=calm.matches&&!reel?ms*.25:ms/tempo();play(dt=>{t+=dt*1000;const k=Math.min(1,t/ms);f(k);if(k===1){r();return true}})});

  const draw1=(mode,o)=>{gl.uniform1i(U.mode,mode);gl.uniform2f(U.size,o.w??PW,o.h??1);gl.uniform2f(U.off,o.x||0,o.y||0);gl.uniform1f(U.side,o.side||1);gl.uniform1f(U.gut,o.gut||0);gl.uniform1f(U.ang,o.ang||0);gl.uniform1f(U.alpha,o.alpha??1);
    const f=o.flat;gl.uniform4f(U.flat_,f?f[0]:0,f?f[1]:0,f?f[2]:0,f?1:0);
    if(o.f){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,o.f);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,o.b||o.f)}
    if(mode===1)gl.drawElements(gl.TRIANGLES,vaoN,gl.UNSIGNED_SHORT,0);else gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,vaoN*2)};
  const rgb=(c,k=1)=>{const v=parseInt(c.slice(1),16);return[(v>>16)/255*k,(v>>8&255)/255*k,(v&255)/255*k]};

  const tiltZ=()=>.3*Math.min(1,.75/PW);
  /* Dari letak tepi yang terlihat (F) dihitung garis lipat A, arah N, dan jari-jari R.
     Kertas yang terangkat tampak lebih dekat ke mata, jadi letaknya dikoreksi supaya tepinya tetap tepat di bawah jari. */
  function fold(l){const E=l.E;
    const solve=(x,y)=>{for(let k=0;k<14;k++)for(const q of[-.5,.5]){const r=Math.hypot(E.x,E.y-q),dy=y-q,d=Math.hypot(x,dy);if(d>r){x*=r/d;y=q+dy*r/d}}
      const L=Math.hypot(E.x-x,E.y-y);if(L<.0015)return null;const nx=(E.x-x)/L,ny=(E.y-y)/L,Dm=Math.min(nx*E.x+ny*(E.y+.5),nx*E.x+ny*(E.y-.5));
      // jari-jari mengecil lebih dulu bila jilidan membatasi, supaya tepi tidak tertinggal dari jari
      const R=clamp(Math.min(.17,.167*PW)*Math.sin(PI*clamp(L/(2*PW)))**.75,.006,Math.max(.0004,(2*Dm-L)/PI)),D=Math.min((L+PI*R)/2,Dm);return{nx,ny,R,D}};
    let q=solve(l.F.x,l.F.y);if(!q)return null;
    for(let k=0;k<2;k++){const w=1-q.R*(1-Math.cos(Math.min(q.D/q.R,PI)))*tiltZ();q=solve(cam+(l.F.x-cam)*w,l.F.y*w)||q}
    return{A:[E.x-q.nx*q.D,E.y-q.ny*q.D],N:[q.nx,q.ny],R:q.R}}
  const prog=l=>clamp((PW-l.F.x)/(2*PW));

  function draw(){
    if(!al||!on)return;for(const u of[gl.TEXTURE1,gl.TEXTURE0]){gl.activeTexture(u);gl.bindTexture(gl.TEXTURE_2D,kosong)}gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);
    let sc=V.S,ox=V.cx,oy=V.cy,cx=cam;const p=lid?lid.p:1;
    const rp=rear?rear.p:0;if(lid&&V.two)cx=mix(PW*BOARD/2,0,smooth(p));if(rear&&V.two)cx=mix(0,-PW*BOARD/2,smooth(rp));
    if(grid&&grid.t<1){const r=grid.rect,t=grid.t,s0=r.height/BOARD;sc=s0*(V.S/s0)**t;const m=(sc-s0)/((V.S-s0)||1);ox=mix(r.left+r.width/2,ox,m);oy=mix(r.top+r.height/2,oy,m)-Math.sin(PI*t)*V.h*.02;cx=mix(PW*BOARD/2,cx,m)}
    gl.uniform1f(U.pw,PW);gl.uniform1f(U.turn,tilt?1:0);gl.uniform1f(U.persp,tiltZ());gl.uniform2f(U.view,V.w,V.h);gl.uniform2f(U.O,ox,oy);gl.uniform1f(U.sc,sc);gl.uniform2f(U.cam,cx,0);
    const cloth=rgb(clothOf(al)[0],.93),paper=paperOf(al)[0],bw=PW*BOARD,ang=PI*p,open=!lid||p>=1,gA=grid?grid.t:1;
    const fs=leaves.map(fold),curl=f=>{gl.uniform1f(U.curl,f?1:0);if(f){gl.uniform2f(U.A,...f.A);gl.uniform2f(U.N,...f.N);gl.uniform1f(U.R,f.R)}},near=leaves[0]?.d>0?[fs.at(-1),fs[0]]:[fs[0],fs.at(-1)];curl(near[0]);
    if(reel)draw1(4,{f:reel});
    // bayangan buku di meja
    const lw=lid?Math.max(0,-Math.cos(ang))*bw:bw,x0=-lw-.13,x1=(rear?Math.max(0,Math.cos(PI*rp)):1)*bw+.13;draw1(3,{x:x0,y:.045,w:x1-x0,h:BOARD+.26,alpha:.5*gA});
    if(rp<=0)draw1(0,{w:bw,h:BOARD,flat:cloth});if(open)draw1(0,{w:bw,h:BOARD,side:-1,flat:cloth});
    const lo=Math.min(s,...leaves.map(l=>l.lo)),hi=Math.max(s,...leaves.map(l=>l.hi));
    const pile=(c,sd)=>{for(let i=Math.min(5,c);i>0;i--)draw1(0,{x:sd*i*.0026,side:sd,flat:rgb(paper,i&1?.8:.9)})};
    if(rp<=0){pile(S()-hi,1);draw1(0,{f:T(2*hi),gut:1})}
    if(open){curl(near[1]);pile(lo,-1);draw1(0,{side:-1,f:T(2*lo-1),gut:1})}
    // yang terlama digambar dulu: ia memang berada di atas lembar berikutnya
    if(leaves.length){gl.enable(gl.DEPTH_TEST);leaves.forEach((l,i)=>{curl(fs[i]);draw1(fs[i]?1:0,{f:T(2*l.lo),b:T(2*l.hi-1),gut:1})});gl.disable(gl.DEPTH_TEST);curl(null)}
    if(rp>0){const ang=PI*rp;if(rp<.5){draw1(2,{w:bw,h:BOARD,ang,flat:cloth});draw1(2,{ang,f:T(2*hi),gut:1})}else draw1(2,{w:bw,h:BOARD,ang,f:T('k')})}
    if(lid&&p<1){if(p<.5)draw1(2,{w:bw,h:BOARD,ang,f:T('c')});else{draw1(2,{w:bw,h:BOARD,ang,flat:cloth});draw1(2,{ang,f:T(2*lo-1),gut:1})}}
  }

  /* ---- membalik ---- */
  // Satu kurva untuk semua gerak lepas: mulai dari letak dan kecepatan terakhir, tiba tepat waktu. Tidak ada sentakan saat dilepas dan tidak ada ekor yang merangkak.
  const glide=(a,va,b,vb,T)=>t=>{const u=clamp(t/T),q=u*u,c=q*u;return a*(2*c-3*q+1)+va*T*(c-2*q+u)+b*(3*q-2*c)+vb*T*(c-q)};
  const pace1=()=>calm.matches&&!reel?3.2:tempo();
  let camV=0,camBy=null,shift=0; // kamera: kecepatannya, lembar yang membawanya, dan selisih yang sedang dilebur
  const follow=l=>{if(!V.two&&camBy===l)cam=mix(PW/2,-PW/2,prog(l))+shift};
  const ease1=()=>{const n=++ease1.n;play(dt=>{if(n!==ease1.n)return true;shift*=Math.exp(-dt*11);if(Math.abs(shift)<.0008)shift=0;if(camBy)follow(camBy);return!shift})};ease1.n=0;
  const carry=l=>{camBy=l;if(V.two){shift=0;return}shift=cam-mix(PW/2,-PW/2,prog(l));if(Math.abs(shift)>.001)ease1();else shift=0};
  // d: arah balik (1 maju, -1 mundur). a dan b: bentangan asal dan tujuan
  function lift(a,b,y,d){const l={lo:Math.min(a,b),hi:Math.max(a,b),d,E:{x:PW,y},F:{x:d>0?PW:-PW,y},v:{x:0,y:0},go:0};leaves.push(l);carry(l);return l}
  // Melepas lembar: jatuh ke kiri atau ke kanan. Halaman langsung dianggap berpindah, jadi geseran berikutnya tidak perlu menunggu.
  function settle(l,left,o={}){const x1=left?-PW:PW,dist=Math.abs(x1-l.F.x),sg=Math.sign(x1-l.F.x)||1,x0=l.F.x,y0=l.F.y,k=++l.go;let v=clamp(l.v.x,-9,9);
    let T=(o.tap?reel?1.1:.85:Math.max(.17,.6*(dist/(2*PW))**.5))/pace1();if(v*sg>0)T=Math.max(.14,Math.min(T,2.3*dist/Math.abs(v)));else v*=.6;
    const X=glide(x0,v,x1,.32*(x1-x0)/T,T),Y=glide(y0,clamp(l.v.y,-3,3),l.E.y,0,T);s=left?l.hi:l.lo;side=left?'L':'R';l.d=left?1:-1;change();l.e=o.tap?TAP:keras(l.v.x/PW);let t=0,jatuh=reel||l.e<.05;
    return new Promise(r=>play(dt=>{if(l.go!==k||!leaves.includes(l)){r(false);return true}t+=dt;const px=l.F.x,py=l.F.y;l.F.x=clamp(X(t),-PW,PW);l.F.y=Y(t)-(o.tap?.17*Math.sin(PI*prog(l)):0);if(dt>0)l.v={x:(l.F.x-px)/dt,y:(l.F.y-py)/dt};follow(l);if(!jatuh&&T-t<=Bunyi.jeda+.016){jatuh=true;Bunyi.jatuh(l.e,left?-1:1)}
      if(t>=T){leaves.splice(leaves.indexOf(l),1);if(camBy===l){camBy=null;if(!V.two&&Math.abs(shift)>.001)slide(side,camV);else{shift=0;cam=rest()}}if(!leaves.length)prep();r(true);return true}}))}
  function pan(to,v=0){side=to;camBy=null;shift=0;ease1.n++;const n=ease1.n,a=cam,b=rest(),d=b-a;change();if(v*d<0)v=0;let T=Math.max(.16,.4*Math.min(1,(Math.abs(d)/PW))**.4)/pace1();if(v)T=Math.max(.12,Math.min(T,2.6*Math.abs(d)/Math.abs(v)));const X=glide(a,v,b,0,T);let t=0;
    return new Promise(r=>play(dt=>{if(n!==ease1.n||camBy){r(false);return true}t+=dt;cam=X(t);if(t>=T){cam=b;r(true);return true}}))}
  const can=d=>{ // apa yang terjadi bila maju (1) / mundur (-1)
    if(face==='c')return d>0&&'front';if(face==='k')return d<0&&'back';
    if(V.two)return d>0?(2*s+1<n()?'leaf':'back'):(s>0?'leaf':'front');
    if(d>0)return side==='L'?(2*s<n()?'pan':'back'):(2*s+1<n()?'leaf':'back');
    return side==='R'?(s>0?'pan':'front'):'leaf'};
  // mengayun sampul keras. w: 'front'|'back', shut: true berarti menutup sampai sampulnya terlihat
  const swingCam=(w,p,c1)=>{if(!V.two)cam=w==='front'?mix(PW/2,c1,smooth(p)):mix(c1,-PW/2,smooth(p))};
  // sampul keras: tepinya yang mengikuti jari, jadi sudutnya dihitung dari letak tepi, bukan dari jarak geser
  const K0=Math.acos(.97),toX=p=>Math.cos(mix(K0,PI-K0,p))/.97,toP=x=>clamp((Math.acos(clamp(x,-1,1)*.97)-K0)/(PI-2*K0));
  async function swing(w,shut,soft,v=0){busy=true;const F=w==='front',o=F?(lid||={p:1}):(rear||={p:0}),a=o.p,b=F?(shut?0:1):(shut?1:0),c1=rest();await need(F?'c':'k');
    if(soft){const d=b-a;if(v*d<0)v=0;let T=Math.max(.22,.72*Math.abs(d)**.6)/pace1();if(v&&d)T=Math.max(.16,Math.min(T,2.4*Math.abs(d/v)));const X=glide(a,v,b,.3*d/T,T);let t=0;await new Promise(r=>play(dt=>{t+=dt;o.p=clamp(X(t));swingCam(w,o.p,c1);if(t>=T){r();return true}}))}
    else await tween(Math.max(240,950*Math.abs(b-a)),k=>{o.p=mix(a,b,inout(k));swingCam(w,o.p,c1)});
    const e=soft?keras(2*v):TAP;if(e>.05)Bunyi.jatuh(e,F===shut?.6:-.6);if(shut)face=F?'c':'k';else{face=null;if(F)lid=null;else rear=null;cam=rest()}busy=false;change();prep()}
  let queued=0;
  const air=()=>leaves.length>0,still=async()=>{while(on&&(busy||air()||panning))await new Promise(r=>requestAnimationFrame(r))};
  let panning=0;const slide=(to,v)=>{panning++;return pan(to,v).finally(()=>panning--)};
  async function go(d){const c=!busy&&can(d);if(c&&V.z>1){const x0=V.x,y0=V.y;geser++;tween(420,k=>{const e=smooth(k);V.x=mix(x0,batasX(),e);V.y=mix(y0,batasY(),e);letak()});tajamkan()} // halaman baru dibaca dari pojok kiri atas
    if(busy||air()&&(leaves[0].d!==d||leaves.length>2||c!=='leaf'&&c!=='pan')){queued=d;return}if(!c){nudge(d);return}buzz(6);
    if(c==='pan')await slide(d>0?'R':'L',camV);else if(c!=='leaf')await swing(c,!face);else await settle(lift(s,s+d,.4,d),d>0,{tap:true});
    if(queued&&!air()){const q=queued;queued=0;go(q)}}
  async function jump(pg){if(busy||air())return;const last=2*S()<n()?'R':'L';
    if(pg<0){if(face==='c')return;if(face)await swing('back',false);await swing('front',true);s=0;side='R';cam=PW/2;change();prep();return}
    if(pg>=n()){if(face==='k')return;if(face)await swing('front',false);await swing('back',true);s=S();side=last;change();prep();return}
    if(face){busy=true;s=(pg+1)>>1;side=pg%2&&!V.two?'L':'R';await Promise.all([need(2*s),need(2*s-1)]);await swing(face==='c'?'front':'back',false);return}
    const to=(pg+1)>>1,sd=pg%2?'L':'R';
    if(to===s){if(!V.two&&sd!==side)await slide(sd);return}
    busy=true;await Promise.all([need(2*to),need(2*to-1)]);busy=false;const fwd=to>s;await settle(lift(s,to,.4,fwd?1:-1),fwd,{tap:true});
    if(!V.two&&sd!==side)await slide(sd)}
  function nudge(d){const a=rest();busy=true;tween(360,k=>cam=a+d*.035*Math.sin(PI*k)*(1-k)*2).then(()=>{cam=a;busy=false})}

  /* ---- jari ---- */
  let g=null;
  // Tepi kertas bergerak sejauh jari. Kalau pegangannya jauh dari tepi, selisihnya dilebur sedikit demi sedikit supaya balikannya tetap bisa dituntaskan dalam satu geseran.
  const reach=(x,d)=>{const w=V.S*PW,e=V.two?V.w/2+d*w:V.w/2+d*w/2,far=V.two?V.w/2-d*w:V.w/2-d*w/2;return clamp((e-far)/((x-far)||1),1,1.45)};
  // kecepatan jari dari 90 milidetik terakhir, bukan dari dua titik saja
  const speed=(q,t)=>{let h=q.h.filter(p=>t-p[0]<=90);if(h.length<2||h.at(-1)[0]-h[0][0]<8)h=q.h.slice(-Math.max(2,h.length+1));if(h.length<2)return[0,0];const a=h[0],b=h.at(-1),dt=b[0]-a[0];return dt<8?[0,0]:[(b[1]-a[1])/dt*1000,(b[2]-a[2])/dt*1000]};
  cv.addEventListener('pointerdown',e=>{if(!on||lid&&face!=='c')return;if(g){if(g.m!=='cubit'&&!busy)cubit(e);return}g={id:e.pointerId,x:e.clientX,y:e.clientY,h:[[e.timeStamp,e.clientX,e.clientY]],m:null};cv.setPointerCapture(e.pointerId)});
  /* Cubit dua jari: titik kertas di antara kedua jari tetap di antara keduanya. Lembar yang terlanjur terangkat dikembalikan dulu */
  const jari=()=>{const[[a,b],[c,d]]=Object.values(g.p);return{d:Math.hypot(c-a,d-b)||1,x:(a+c)/2-V.w/2,y:(b+d)/2-V.cy0}};
  function cubit(e){const q=g,[,x,y]=q.h.at(-1);if(q.m&&q.m!=='kertas')up({type:'pointercancel',pointerId:q.id,timeStamp:e.timeStamp});geser++;g={m:'cubit',p:{[q.id]:[x,y],[e.pointerId]:[e.clientX,e.clientY]},z:V.z,vx:V.x,vy:V.y};g.a=jari();cv.setPointerCapture(e.pointerId)}
  const mencubit=e=>{g.p[e.pointerId]=[e.clientX,e.clientY];const j=jari(),z=clamp(g.z*j.d/g.a.d,1,4),r=z/g.z;V.z=z;V.x=j.x-(g.a.x-g.vx)*r;V.y=j.y-(g.a.y-g.vy)*r;letak();dirty();change('cubit',z)};
  // HP yang sedang sibuk mengirim banyak titik sentuh sekaligus, jadi semuanya dibaca, bukan hanya yang terakhir
  const move=e=>{if(g?.m==='cubit'){if(g.p[e.pointerId])mencubit(e);return}if(!g||e.pointerId!==g.id)return;const X=e.clientX,Y=e.clientY,dx=X-g.x,co=e.getCoalescedEvents?.()||[];for(const c of co.length?co:[e])g.h.push([c.timeStamp||e.timeStamp,c.clientX,c.clientY]);g.h.splice(0,g.h.length-40);
    // selagi diperbesar, jari menggeser kertasnya dan tidak membalik halaman
    if(V.z>1){if(!g.m){if(Math.hypot(dx,Y-g.y)<7||busy)return;g.m='kertas';geser++;g.vx=V.x-dx;g.vy=V.y-(Y-g.y)}if(g.m==='kertas'){V.x=g.vx+dx;V.y=g.vy+Y-g.y;letak();dirty();return}}
    if(!g.m){if(Math.abs(dx)<7||busy)return;const d=dx<0?1:-1,top=leaves.at(-1);g.x0=g.x-d*7;g.y0=Math.abs(dx)<24?Y:g.y;queued=0;
      const c=can(d);if(top&&(top.d!==d||leaves.length>3||c!=='leaf'&&c!=='pan')){g.m='leaf';g.l=top;top.go++;top.e=null;carry(top);g.y1=top.F.y} // berubah pikiran: lembar yang sedang jatuh ditangkap lagi
      else{g.m=c||'none';
        if(g.m==='leaf'){g.l=lift(s,s+d,clamp((g.y-V.cy)/V.S,-.46,.46),d);g.y1=g.l.F.y}}
      if(g.m==='front'){lid||={p:1};g.p0=lid.p;g.c1=rest()}if(g.m==='back'){rear||={p:0};g.p0=rear.p;g.c1=rest()}
      g.d=d;g.f0=g.l?.F.x;g.k=reach(g.x0,d);if(g.m!=='leaf'){camBy=null;ease1.n++;shift=0}g.c0=cam}
    const m=X-g.x0,one=g.d>0?Math.min(0,m):Math.max(0,m);
    if(g.m==='leaf'){const l=g.l;l.F.x=clamp(g.f0+m*g.k*(V.two?1:2)/V.S,-PW,PW);
      // arah lipatan baru ditentukan setelah kertas cukup terangkat, supaya tidak berkedut di awal
      l.F.y=g.y1+(Y-g.y0)/V.S*smooth(clamp(Math.abs(l.F.x-g.f0)/(.4*PW)));follow(l)}
    else if(g.m==='front'||g.m==='back'){const o=g.m==='front'?lid:rear;o.p=toP(toX(g.p0)+m*(V.two?1.15:1.9)/(V.S*PW*BOARD));swingCam(g.m,o.p,g.c1)}
    else cam=g.m==='pan'?clamp(g.c0-one/V.S,-PW/2,PW/2):g.c0-m*.18/V.S;
    dirty()};
  cv.addEventListener('pointermove',move);
  const up=e=>{if(g?.m==='cubit'){if(g.p[e.pointerId]){g=null;tajamkan();change('cubit',V.z,true)}return}if(!g||e.pointerId!==g.id)return;if(e.type!=='pointercancel')move(e);const q=g,stop=e.type==='pointercancel';g=null;const[vx,vy]=stop?[0,0]:speed(q,e.timeStamp),fl=-vx*(q.d||1)/1000;
    if(q.m==='kertas'){meluncur(vx,vy);tajamkan();return}
    if(!q.m){if(stop||Math.abs(e.clientX-q.x)>7||busy)return;if(change('hit',e.clientX,e.clientY))return;if(V.z>1){change('tap');return}const r=e.clientX/V.w;r>.68?go(1):r<.32?go(-1):change('tap');return}
    if(q.m==='leaf'){const l=q.l,pr=q.d>0?prog(l):1-prog(l),done=!stop&&(fl>.3||pr>.42&&fl>-.2);l.v={x:vx*q.k*(V.two?1:2)/V.S,y:vy/V.S};if(done)buzz(8);settle(l,done===q.d>0)}
    else if(q.m==='front'||q.m==='back'){const F=q.m==='front',v=vx/1000,o=F?lid:rear,sh=F?(v>.35?true:v<-.35?false:o.p<.5):(v<-.35?true:v>.35?false:o.p>.5),a=toX(o.p),h=.02;buzz(6);swing(q.m,sh,true,(toP(a+vx*h*(V.two?1.15:1.9)/(V.S*PW*BOARD))-o.p)/h)}
    else if(q.m==='pan'){const far=!stop&&(Math.abs(cam-q.c0)>PW*.4||fl>.3)&&fl>-.2;slide(far?(q.d>0?'R':'L'):(q.d>0?'L':'R'),-vx/V.S)}
    else slide(side)};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const buzz=ms=>{if(Prefs.getar&&!reel)try{navigator.vibrate?.(ms)}catch{}};
  addEventListener('resize',()=>{if(!on||reel)return;const o=V.two;size();if(o!==V.two&&al&&!air())side=2*s<n()?'R':'L';if(!air()&&(!lid||face))cam=face==='c'?PW/2:face==='k'?-PW/2:rest();change();dirty()});

  async function open(a,rect,at=0,o={}){if(!gl&&!init())throw Error('webgl');al=a;PW=1/hOf(a);flush();if(raf){cancelAnimationFrame(raf);raf=0}hold=true;draw0();on=true;cv.classList.add('on');V.z=1;tajam.clear();size();s=clamp((at+1)>>1,0,S());side=at%2&&!V.two?'L':'R';if(2*s>=n()&&!V.two)side='L';
    busy=true;leaves=[];camBy=null;shift=0;rear=face=null;lid={p:0};grid={rect,t:0};cam=PW/2;
    // sampul yang sudah tampil di rak langsung dipakai, versi tajamnya menyusul diam-diam
    if(o.img?.complete&&o.img.naturalWidth)try{const e={t:upload(o.img)};e.wait=coverCanvas(a,texW()).then(c=>{if(tx.get('c')!==e||!on)return;const old=e.t;e.t=upload(c);gl.deleteTexture(old);dirty()}).catch(()=>{});tx.set('c',e)}catch{tx.delete('c')}
    try{await Promise.all([tx.has('c')?0:need('c'),need(2*s),need(2*s-1)])}catch(e){hold=on=busy=false;lid=grid=null;cv.classList.remove('on');throw e}
    draw();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));hold=false;o.shown?.();
    const c1=rest();await tween(1350,k=>{grid.t=inout(k/.55);lid.p=inout((k-.34)/.66);if(!V.two)cam=mix(PW/2,c1,smooth((k-.45)/.55))});
    Bunyi.jatuh(TAP,-.6);lid=grid=null;busy=false;cam=c1;change();prep()}
  async function close(rect){zoom(1);queued=0;g=null;if(face==='k')await swing('back',false,true);busy=true;leaves=[];camBy=null;shift=0;const c0=cam,p0=face==='c'?0:1,cut=p0?.42:0;lid={p:p0};grid={rect,t:1};await need('c');
    await tween(p0?1050:620,k=>{lid.p=p0*(1-inout(k/.62));grid.t=1-inout((k-cut)/(1-cut));if(!V.two)cam=mix(c0,PW/2,smooth(k/.5))});
    on=false;busy=false;lid=grid=face=null;cv.classList.remove('on')}
  function refresh(at,keep){flush();PW=1/hOf(al);size();s=clamp((at+1)>>1,0,S());side=at%2&&!V.two?'L':'R';leaves=[];camBy=null;shift=0;tajam.clear();if(V.z>1)tajamkan();if(!keep||!face){lid=rear=face=null;cam=rest()}else cam=face==='c'?PW/2:-PW/2;change();return Promise.all([need(2*s),need(2*s-1),...(face?[need(face)]:[])]).then(prep)}

  // gambar ulang satu halaman di tempat, misalnya saat pita dipasang
  function ulang(i,w=tajam.has(key(i))?Math.round(clamp(V.S*PW*V.dpr,420,2048)):texW()){const k=key(i),e=tx.get(k);if(!e||typeof i!=='number')return;pageCanvas(al.pages[i],al,w).then(c=>{if(tx.get(k)!==e)return;pend.delete(e);e.c=null;const o=e.t;e.t=upload(c);if(o)gl.deleteTexture(o);dirty()}).catch(()=>{})}
  const warm=()=>{if(!gl)try{init();gl.drawElements(gl.TRIANGLES,3,gl.UNSIGNED_SHORT,0)}catch(e){gl=null}};
  return{warm,ulang,zoom,open,close,go,jump,refresh,buzz,show:v=>{on=v;cv.classList.toggle('on',v);dirty()},onchange:f=>change=f,can,get busy(){return busy||air()||panning>0},still,
    get page(){return clamp(V.two?(2*s<n()?2*s:2*s-1):side==='R'?2*s:2*s-1,0,n()-1)},
    // halaman di bawah jari: nomor, posisi dalam satuan lebar halaman, dan letaknya di layar
    at(X,Y){if(face||air()||busy||panning||!al)return null;const w=V.S*PW,wx=(X-V.cx)/V.S+cam,R=wx>0,i=R?2*s:2*s-1,left=V.cx+((R?0:-PW)-cam)*V.S,top=V.cy-V.S/2,u=(X-left)/w,v=(Y-top)/w;return i<0||i>=n()||u<0||u>1||v<0||v>hOf(al)?null:{i,u,v,left,top,w}},
    get spot(){return face==='c'?-1:face==='k'?n():this.page},get face(){return face},
    get label(){if(face)return face==='c'?'Sampul':'Belakang';const a=Math.max(1,2*s),b=Math.min(n(),2*s+1);return V.two&&a<b&&s?`${a}–${b} / ${n()}`:`${this.page+1} / ${n()}`},
    get rect(){const w=V.S*PW,l=V.two?V.cx-(2*s<n()?0:w):V.cx-w/2;return{left:l,top:V.cy-V.S/2,width:w,height:V.S}},
    get two(){return V.two}}
})();
