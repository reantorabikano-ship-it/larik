/* Semua yang tercetak: sampul, gambar sampul, dan halaman tulisan. */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c};
const el=(t,o={},...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(o))a.startsWith('on')?e[a]=ev=>{v(ev)}:a in e&&a!=='role'&&a!=='list'?e[a]=v:e.setAttribute(a,v);e.append(...k);return e};

/* ---- jenis karya ---- */
// ukuran dalam cm. guide: [nama bagian, pertanyaan pemancing...]
const KIND={
  narasi:{n:'Narasi',d:'Satu gagasan, dipandu dari pembuka sampai penutup',size:[13,18.5],cloth:0,motif:'pena',unit:'bagian',
    guide:[['Pintu masuk','Adegan apa yang membuatmu memikirkan ini?','Benda apa yang bisa mewakili perasaan ini?','Kata apa yang sering dipakai, tapi jarang dipikirkan artinya?'],
      ['Membongkar makna','Apa arti kata itu sebenarnya, sebelum kita terbiasa dengannya?','Apa yang selama ini orang salah pahami?','Kalau ini sebuah benda, bagaimana cara kerjanya?'],
      ['Memperluas','Di mana lagi hal ini terjadi? Di rumah, di jalan, di tempat kerja?','Siapa yang jarang dilihat dalam cerita ini?'],
      ['Cermin zaman','Apa yang membuatnya lebih terasa sekarang dibanding dulu?','Kebiasaan kita yang mana yang ikut menyebabkannya?'],
      ['Titik tumpu','Ayat, pepatah, atau nasihat siapa yang membuatmu berhenti sejenak?','Apa yang membalik cara pandangmu?'],
      ['Berbalik ke diri','Pertanyaan apa yang sebenarnya ingin kamu ajukan ke dirimu sendiri?','Bagian mana yang paling sulit kamu akui?'],
      ['Penutup','Kembali ke adegan awal. Apa yang sekarang berubah?','Gambaran tenang apa yang ingin kamu tinggalkan?'],
      ['Catatan rujukan','Dari mana ayat, kutipan, atau fakta di atas? Tulis satu per baris.']]},
  naskah:{n:'Naskah',d:'Ceramah atau pidato, dengan mode mimbar dan durasi',size:[14.8,20],cloth:2,motif:'lampu',unit:'bagian',
    guide:[['Pembuka','Sapaan dan kalimat pertama apa yang membuat orang menoleh?','Siapa yang hadir, dan apa yang sedang mereka rasakan?'],
      ['Pengantar','Mengapa hal ini penting dibicarakan hari ini?','Satu kalimat: apa yang ingin kamu sampaikan?'],
      ['Isi','Apa tiga hal yang harus mereka ingat?','Bukti atau dalil apa yang menguatkannya?'],
      ['Kisah','Kisah pendek apa yang membuatnya terasa dekat?'],
      ['Ajakan','Satu hal kecil apa yang bisa dilakukan pulang nanti?'],
      ['Penutup','Kalimat terakhir apa yang ingin mereka bawa pulang?']]},
  diary:{n:'Diary',d:'Satu halaman per hari, dengan cuaca hati dan kunci PIN',size:[13,17],cloth:1,motif:'bulan',unit:'hari',
    ask:['Apa yang paling terasa hari ini?','Hal kecil apa yang patut disyukuri?','Apa yang belum sempat kamu katakan kepada siapa pun?','Kalau hari ini punya judul, apa judulnya?','Apa yang ingin kamu lepaskan sebelum tidur?']},
  buku:{n:'Buku',d:'Bab, daftar isi, dan bisa menjilid tulisan dari rak',size:[14.8,21],cloth:5,motif:'gunung',unit:'bab',
    ask:['Apa yang terjadi di bab ini?','Apa yang harus sudah dipahami pembaca saat bab ini selesai?','Kalimat pertama apa yang membuat orang ingin terus membaca?']}};
const hOf=a=>KIND[a.kind].size[1]/KIND[a.kind].size[0];
const NOTITLE='Tanpa judul';

/* ---- warna dan huruf ---- */
// [nama, dasar, gelap, tinta judul, aksen, terang, warna utama gambar]
const CLOTH=[['Biru tinta','#23407f','#162a5a','#f3ead6','#d8553f','#f1e6cf','#23407f'],['Merah segel','#a93a2e','#7c241b','#fbead8','#eeb04a','#f8e2cd','#a93a2e'],['Hijau botol','#235a4b','#143a30','#eef0dc','#e5a23f','#e6ecd6','#235a4b'],['Kunyit','#e0a93b','#b27d17','#33240a','#b0402c','#fbeecb','#8a5a10'],['Kertas','#e8e1d0','#cabfa6','#28324a','#b3402f','#fbf7ec','#28324a'],['Arang','#2a2c35','#17181e','#ece6da','#e2b04e','#e9e3d4','#2a2c35'],['Jambu','#d98b7f','#b56659','#3b1a1c','#7d2b3a','#fbe6dc','#b0574a'],['Langit','#8fb2cc','#6489a6','#152c44','#e0704a','#e8f1f5','#3a6486']];
const isHex=c=>typeof c==='string'&&c[0]==='#';
const rgb3=c=>{const v=parseInt(c.slice(1,7),16);return[v>>16,v>>8&255,v&255]};
const lum=c=>{const[r,g,b]=rgb3(c);return(.3*r+.59*g+.11*b)/255};
const blend=(a,b,t)=>{const p=rgb3(a),q=rgb3(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const tones=a=>{if(!isHex(a.cloth))return CLOTH[(a.cloth|0)%CLOTH.length];const c=a.cloth,l=lum(c)>.55;return['Sendiri',c,blend(c,'#000000',.32),l?blend(c,'#0b0f1c',.82):'#f7efe0','#d8553f'===c?'#f1c15a':l?'#a83a2c':'#eeb04a',blend(c,'#fffaf0',.86),l?blend(c,'#0b0f1c',.6):c]};
const clothOf=a=>{const t=tones(a);return[t[1],t[2],t[3]]};
const PAPER={putih:['Putih','#fbfaf6','#1d2436'],gading:['Gading','#f4ecd9','#3a2c1c'],kabut:['Kabut','#e6ecf1','#22304a'],malam:['Malam','#1a2030','#e4e6ec']};
const paperOf=a=>{const p=PAPER[a.paper]||PAPER.putih;return[p[1],p[2]]};
const FONT={klasik:['Klasik','Lora',500,1],anggun:['Anggun','Cardo',400,1.06],bersih:['Bersih','"DM Sans"',500,.98],ketik:['Ketik','"Anonymous Pro"',400,1],santai:['Santai','"Comic Relief"',400,.95]};
const FS={kecil:['Kecil',41],sedang:['Sedang',46],besar:['Besar',54]};
const fontCss=(k,px,it,wt)=>{const f=FONT[k]||FONT.klasik;return`${it?'italic ':''}${wt||f[2]} ${px*f[3]}px ${f[1]},"DM Sans",system-ui,sans-serif`};
const fontWait={};const useFonts=ks=>Promise.all([...new Set(ks)].flatMap(k=>[0,1].map(i=>fontWait[k+i]??=Promise.race([document.fonts.load(fontCss(k,20,i)).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]))));

/* ---- gambar sampul: bentuk datar dalam kotak 100 x 100, titik tengah di 0,0 ---- */
const MOTIF=(()=>{
  // bidang diberi gradasi halus dari kiri atas, seperti terkena cahaya
  const lit=(x,c)=>{if(c.length!==7)return c;const g=x.createLinearGradient(-34,-46,34,46);g.addColorStop(0,blend(c,'#ffffff',.2));g.addColorStop(.5,c);g.addColorStop(1,blend(c,'#000000',.18));return g};
  const P=(x,c,d)=>{x.fillStyle=lit(x,c);x.fill(new Path2D(d))},L=(x,c,w,d)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(d))},O=(x,c,X,Y,r,q=r)=>{x.fillStyle=lit(x,c);x.beginPath();x.ellipse(X,Y,r,q,0,0,7);x.fill()};
  return{
    pena:['Pena',(x,m,d,a)=>{L(x,a,3,'M-38 34C-22 26-14 42 0 34S22 28 38 36');x.save();x.translate(4,-6);x.rotate(.6);P(x,m,'M-10-40H10V-12L16 6 0 34-16 6-10-12Z');P(x,d,'M-10-40H10V-20H-10Z');L(x,a,2.4,'M0 32V8');O(x,a,0,4,4);x.restore()}],
    sumur:['Sumur',(x,m,d,a)=>{P(x,d,'M-36-22 0-44 36-22 32-17 0-36-32-17Z');P(x,m,'M-27-20H-22V14H-27ZM22-20H27V14H22Z');L(x,d,3,'M-24-12H24');L(x,a,2,'M0-12V0');P(x,a,'M-6 0H6L4 11H-4Z');P(x,m,'M-32 12H32V38Q0 47-32 38Z');O(x,d,0,12,32,7);L(x,d,1.8,'M-31 24Q0 32 31 24M-14 20V29M10 20V30M-22 29V39M-2 31V42M20 28V39')}],
    pintu:['Pintu',(x,m,d,a)=>{P(x,m,'M-28 42V-14A28 28 0 0 1 28-14V42Z');P(x,a,'M-20 42V-14A20 20 0 0 1 20-14V42Z');P(x,d,'M-20 42V-14A20 20 0 0 1 0-34L6-20V48Z');O(x,a,0,12,2.6);P(x,a,'M6 48 20 42 44 50H-6Z');P(x,m,'M-40 42H-20V46H-40Z')}],
    amplop:['Amplop',(x,m,d,a)=>{P(x,m,'M-42-26H42V30H-42Z');P(x,d,'M-42 30-8 2H8L42 30Z');P(x,blend(m,'#ffffff',.18),'M-42-26H42L4 6Q0 9-4 6Z');O(x,a,0,8,10);L(x,blend(a,'#ffffff',.5),2,'M-4 8 -1 11 5 5')}],
    kompas:['Kompas',(x,m,d,a)=>{O(x,m,0,4,38);O(x,blend(m,'#ffffff',.84),0,4,30);P(x,m,'M-6-46H6V-34H-6Z');L(x,m,2.4,'M0-22V-18M0 26V30M-26 4H-22M22 4H26');x.save();x.translate(0,4);x.rotate(.55);P(x,a,'M0-25 6 0H-6Z');P(x,d,'M0 25 6 0H-6Z');x.restore();O(x,m,0,4,3)}],
    lampu:['Lampu',(x,m,d,a)=>{O(x,blend(a,'#ffffff',.62),0,4,36);L(x,m,3.4,'M-14-30C-14-48 14-48 14-30');P(x,m,'M-16-30H16L20-22H-20Z');P(x,blend(a,'#ffffff',.3),'M-17-22H17L20 26H-20Z');P(x,a,'M0-10C10 4 9 18 0 18S-10 4 0-10Z');L(x,m,3,'M-17-22-20 26M17-22 20 26');P(x,d,'M-24 26H24V36H-24Z')}],
    perahu:['Perahu',(x,m,d,a)=>{P(x,a,'M2-44V14H36Q30-20 2-44Z');P(x,blend(a,'#ffffff',.45),'M-4-34V14H-28Q-22-12-4-34Z');P(x,m,'M-40 18H42Q34 38 20 38H-20Q-34 36-40 18Z');L(x,d,2.6,'M-1-46V18');L(x,d,2.6,'M-46 44Q-34 38-23 44T0 44 23 44 46 44')}],
    daun:['Daun',(x,m,d,a)=>{x.save();x.rotate(.5);P(x,m,'M0-46C32-22 30 18 0 36-30 18-32-22 0-46Z');P(x,d,'M0-46C32-22 30 18 0 36Z');L(x,a,2.6,'M0-32V48M0-10 14-20M0 6 16-6M0 20 13 10M0-10-14-20M0 6-16-6M0 20-13 10');x.restore()}],
    bulan:['Bulan',(x,m,d,a)=>{P(x,a,'M8-42A30 30 0 1 0 32 0 24 24 0 0 1 8-42Z');P(x,m,'M-50 42Q-30 16-8 30T50 24V50H-50Z');P(x,d,'M-50 50Q-10 28 50 42V50Z');for(const[X,Y,r]of[[30,-34,2.2],[42,-18,1.6],[-40,-30,1.8],[24,-20,1.4],[-34,6,1.4]])O(x,m,X,Y,r)}],
    gunung:['Gunung',(x,m,d,a)=>{O(x,a,16,-22,15);P(x,m,'M-50 38-14-26 16 38Z');P(x,d,'M-16 38 20-8 50 38Z');P(x,'#ffffffd8','M-14-26-24-8-17-11-12-5-6-10-4-6Z');P(x,m,'M-50 38H50V44H-50Z')}],
    cangkir:['Cangkir',(x,m,d,a)=>{L(x,a,3,'M-10-20C-18-30-2-34-10-44M8-20C0-30 16-34 8-44');O(x,d,0,36,38,6);P(x,m,'M-28-10H28C28 18 16 34 0 34S-28 18-28-10Z');O(x,d,0,-10,28,6);L(x,m,5,'M27-2C44-6 44 20 20 18')}],
    jendela:['Jendela',(x,m,d,a)=>{P(x,m,'M-32-42H32V34H-32Z');P(x,blend(a,'#ffffff',.5),'M-26-36H26V28H-26Z');O(x,a,9,-10,11);P(x,blend(m,'#ffffff',.35),'M-26 16Q-8 2 6 14T26 10V28H-26Z');L(x,m,4,'M0-36V28M-26-4H26');P(x,d,'M-38 34H38V42H-38Z')}],
    kursi:['Kursi',(x,m,d,a)=>{P(x,m,'M-22-44H-16V44H-22ZM16 4H22V44H16Z');P(x,m,'M-22-40H12Q18-40 18-34V-2H-22Z');P(x,d,'M-26 0H26V10H-26Z');P(x,a,'M-14-32H10V-8H-14Z');L(x,d,2.4,'M-18 28H18')}],
    burung:['Burung',(x,m,d,a)=>{P(x,m,'M-40 6C-20-22 10-20 22-4L40-10 26 10C16 32-14 32-28 18Z');P(x,d,'M-18 4C-8-34 14-40 24-44 22-20 10 8-6 14Z');O(x,'#ffffff',22,-1,2.4);P(x,a,'M30-7 44-10 31 2Z');L(x,a,2.6,'M-46 40Q-20 32 0 40T46 38')}]}
})();

const grain=(()=>{const c=mk(160,160),x=c.getContext('2d'),d=x.createImageData(160,160);for(let i=0;i<25600;i++){const v=Math.random()*255;d.data.set([v,v,v,9],i*4)}x.putImageData(d,0,0);return c})();
const tile=(x,t,w,h)=>{x.fillStyle=x.createPattern(t,'repeat');x.fillRect(0,0,w,h)};
const DESIGN={medali:'Medali',separuh:'Separuh',penuh:'Penuh',judul:'Judul besar'};
function wrap(x,t,max){const o=[];let l='';for(const w of t.split(/\s+/)){const n=l?l+' '+w:w;if(l&&x.measureText(n).width>max){o.push(l);l=w}else l=n}if(l)o.push(l);return o}

function drawCover(x,w,a,b){
  const h=Math.round(w*hOf(a)),[,base,dark,ink,ac,pale,main]=tones(a),des=DESIGN[a.desain]?a.desain:'medali',sp=w*(a.kind==='buku'?.1:.045),bw=w-sp,cx=sp+bw/2;
  x.save();x.textBaseline='alphabetic';
  // kain sampul, bidang terang, dan logam timbul
  const G=(X,Y,X2,Y2,...c)=>{const g=x.createLinearGradient(X,Y,X2,Y2);c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g},cloth=G(0,0,w,h,blend(base,'#ffffff',.13),base,blend(base,'#000000',.24)),light=G(0,0,w*.6,h*.8,blend(pale,'#ffffff',.55),pale,blend(pale,base,.12)),metal=(X,Y,X2,Y2)=>G(X,Y,X2,Y2,blend(ac,'#ffffff',.55),ac,blend(ac,'#ffffff',.4),blend(ac,'#000000',.22),ac);
  x.fillStyle=cloth;x.fillRect(0,0,w,h);
  const art=(X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s/100,s/100);(MOTIF[a.motif]||MOTIF.pena)[1](x,main,main===base?dark:blend(main,'#000000',.28),ac);x.restore()};
  const photo=(X,Y,W,H)=>{const k=Math.max(W/b.width,H/b.height);x.save();x.clip();x.drawImage(b,X+(W-b.width*k)/2,Y+(H-b.height*k)/2,b.width*k,b.height*k);x.restore()};
  const fit=(t,fs,k,max,mx)=>{for(;;fs*=.94){x.font=fontCss(k,fs,0,600);const ls=wrap(x,t,mx);if(ls.length<=max&&ls.every(l=>x.measureText(l).width<=mx)||fs<w*.03)return{ls,fs,lh:fs*1.16,font:x.font,h:ls.length*fs*1.16}}};
  const named=a.title&&a.title!==NOTITLE,big=des==='judul',mx=bw*(big?.78:.8),T=fit(named?a.title:a.id?NOTITLE:'Judulmu di sini',w*(big?.15:.098),a.tf,big?5:3,mx);
  x.font=fontCss(a.tf,w*.042);const S=a.sub?{ls:wrap(x,a.sub,mx).slice(0,2),lh:w*.056,font:x.font}:null,sh=S?S.ls.length*S.lh+w*.02:0;
  const put=(y,c,al,X)=>{x.textAlign=al;x.fillStyle=c;x.globalAlpha=named||a.id?1:.45;x.font=T.font;for(const l of T.ls){x.fillText(l,X,y+T.fs*.86);y+=T.lh}x.globalAlpha=.82;if(S){y+=w*.02;x.font=S.font;for(const l of S.ls){x.fillText(l,X,y+S.lh*.72);y+=S.lh}}x.globalAlpha=1};
  if(des==='medali'){const r=bw*.34,cy=h*.1+r;x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle=light;x.fill();b?photo(cx-r,cy-r,r*2,r*2):art(cx,cy,r*1.42);x.beginPath();x.arc(cx,cy,r+w*.022,0,7);x.strokeStyle=metal(cx-r,cy-r,cx+r,cy+r);x.lineWidth=w*.0065;x.stroke();const y0=cy+r+w*.05;put(y0+(h-w*.1-y0-T.h-sh)/2,ink,'center',cx)}
  else if(des==='separuh'){const H=h*.58;x.beginPath();x.rect(sp,0,bw,H);x.fillStyle=light;x.fill();b?photo(sp,0,bw,H):art(cx,H*.53,Math.min(bw,H)*.74);x.fillStyle=metal(sp,0,w,0);x.fillRect(sp,H,bw,w*.014);put(H+(h-H-T.h-sh)/2,ink,'left',sp+bw*.1)}
  else if(des==='penuh'){x.beginPath();x.rect(sp,0,bw,h);x.fillStyle=light;x.fill();if(b){photo(sp,0,bw,h);const g=x.createLinearGradient(0,0,0,h*.55);g.addColorStop(0,'#0b1022c0');g.addColorStop(1,'#0b102200');x.fillStyle=g;x.fillRect(sp,0,bw,h*.55)}else{x.save();x.beginPath();x.rect(sp,0,bw,h);x.clip();x.fillStyle=blend(pale,main,.12);x.fillRect(sp,h*.8,bw,h);art(cx,h*.64,bw*.92);x.restore()}put(h*.085,b?'#fffaf0':blend(main,'#000000',.3),'left',sp+bw*.1)}
  else{put(h*.1,ink,'left',sp+bw*.1);const r=bw*.17,X=sp+bw*.1+r,Y=h-w*.12-r;x.beginPath();x.arc(X,Y,r,0,7);x.fillStyle=light;x.fill();b?photo(X-r,Y-r,r*2,r*2):art(X,Y,r*1.4)}
  // jilidan: tiap jenis punya bentuk sendiri
  if(a.kind==='buku'){x.fillStyle=dark;x.fillRect(0,0,sp,h);x.fillStyle=metal(0,0,sp,0);for(const y of[.09,.105,.88,.895])x.fillRect(0,h*y,sp,w*.007)}
  else if(a.kind==='narasi'){x.fillStyle=dark;x.fillRect(0,0,sp,h);x.strokeStyle=metal(0,0,0,h);x.lineWidth=w*.009;x.lineCap='round';x.setLineDash([w*.045,w*.035]);x.beginPath();x.moveTo(sp*.5,h*.06);x.lineTo(sp*.5,h*.94);x.stroke();x.setLineDash([])}
  else if(a.kind==='naskah'){x.fillStyle=dark;x.fillRect(0,0,sp,h);const X=cx-w*.09,W=w*.18;x.fillStyle='#0004';x.fillRect(X,w*.012,W,w*.062);x.fillStyle=G(X,0,X+W,0,'#8f95a0','#eceef2','#b3b8c1','#f5f6f8','#8f95a0');x.beginPath();x.roundRect(X,-w*.02,W,w*.075,w*.012);x.fill();x.fillStyle='#8d929c';x.fillRect(X,w*.034,W,w*.021);x.beginPath();x.arc(cx,w*.012,w*.018,0,7);x.fillStyle='#5a5f6b';x.fill()}
  else{x.fillStyle=dark;x.fillRect(0,0,sp,h);const X=w*.87;x.fillStyle='#0003';x.fillRect(X+w*.008,0,w*.035,h);x.fillStyle=dark;x.fillRect(X,0,w*.035,h);if(a.pin){const Y=h*.5,q=w*.055;x.fillStyle=metal(X-q,Y-q,X+q,Y+q);x.beginPath();x.roundRect(X+w*.0175-q,Y-q*.6,q*2,q*1.7,q*.35);x.fill();x.strokeStyle=ac;x.lineWidth=q*.3;x.beginPath();x.arc(X+w*.0175,Y-q*.6,q*.55,Math.PI,0);x.stroke();x.fillStyle=dark;x.beginPath();x.arc(X+w*.0175,Y+q*.2,q*.26,0,7);x.fill()}}
  tile(x,grain,w,h);let g=x.createLinearGradient(sp*.9,0,sp+w*.04,0);g.addColorStop(0,'#0000');g.addColorStop(.3,'#0003');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(sp*.9,0,w*.06,h);
  g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#ffffff22');g.addColorStop(.5,'#fff0');g.addColorStop(1,'#0000001a');x.fillStyle=g;x.fillRect(0,0,w,h);x.restore()}
const NIB='M6 0H18L22 14 12 32 2 14ZM12 30V16';
function drawBack(x,w,a){const h=Math.round(w*hOf(a)),[,base,dark,,ac]=tones(a),sp=w*(a.kind==='buku'?.1:.045),g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,blend(base,'#ffffff',.1));g.addColorStop(1,blend(base,'#000000',.24));x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle=dark;x.fillRect(w-sp,0,sp,h);x.save();x.translate((w-sp)/2,h*.86);x.scale(w*.0026,w*.0026);x.translate(-12,-16);x.fillStyle=ac;x.fill(new Path2D('M6 0H18L22 14 12 32 2 14Z'));x.strokeStyle=base;x.lineWidth=2;x.stroke(new Path2D('M12 30V16'));x.restore();tile(x,grain,w,h)}
// kertas pelapis di balik sampul: garis tulis berombak
function drawEnd(x,w,a){const h=w*hOf(a),[,base,dark]=tones(a);x.fillStyle=base;x.fillRect(0,0,w,h);x.strokeStyle=dark;x.lineWidth=w*.007;x.globalAlpha=.6;for(let y=w*.05,j=0;y<h+w*.05;y+=w*.065,j++){x.beginPath();for(let X=0;X<=w;X+=w/60)x.lineTo(X,y+Math.sin(X/w*26+j*1.3)*w*.011);x.stroke()}x.globalAlpha=1;tile(x,grain,w,h)}

/* ---- cuaca hati untuk diary ---- */
const MOOD={cerah:['Cerah','M12 8a4 4 0 1 0 .1 0M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400'],berawan:['Berawan','M7 18.500h10a3.800 3.800 0 0 0 .4-7.600A5.600 5.600 0 0 0 6.700 11 3.800 3.800 0 0 0 7 18.500'],hujan:['Hujan','M7 14h10a3.600 3.600 0 0 0 .4-7.200A5.400 5.400 0 0 0 7 7a3.600 3.600 0 0 0 0 7M8 17.500l-1 3M12.500 17.500l-1 3M17 17.500l-1 3'],petir:['Petir','M7 13h9.500a3.500 3.500 0 0 0 .4-7A5.400 5.400 0 0 0 7 6a3.500 3.500 0 0 0 0 7M13 11l-3.500 5h4L11 21.500'],angin:['Berangin','M3 9h11a2.700 2.700 0 1 0-2.500-3.700M3 13h15a2.700 2.700 0 1 1-2.500 3.700M3 17h7'],pelangi:['Pelangi','M3 18a9 9 0 0 1 18 0M6.500 18a5.500 5.500 0 0 1 11 0M10 18a2 2 0 0 1 4 0']};
const tgl=(d,o={weekday:'long',day:'numeric',month:'long',year:'numeric'})=>{const[y,m,q]=d.split('-').map(Number);return new Date(y,m-1,q).toLocaleDateString('id-ID',o)};
const hari=(t=new Date)=>`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;

/* ---- menata tulisan menjadi halaman. Satuan: lebar halaman = 1000 ---- */
const words=t=>(t.match(/[^\s/*]+/g)||[]).length;
const wordsOf=a=>a.secs.filter(s=>!s.ref).reduce((n,s)=>n+words(s.t||''),0);
const minutes=(a,wpm=115)=>wordsOf(a)/wpm+a.secs.reduce((n,s)=>n+((s.t||'').match(/^\s*\/\/\s*$/gm)||[]).length,0)*2/60;
const lama=m=>m<1?(m?'kurang dari 1 menit':'0 menit'):`${Math.round(m)} menit`;
const ARAB=/[\u0600-\u06ff]/;
// '*miring*' dibaca hanya bila tandanya berpasangan. Hasil: kata, tiap kata berisi potongan {t,i}
function parse(t){const n=(t.match(/\*/g)||[]).length,o=[];let it=false,w=[],r='';const pr=()=>{if(r){w.push({t:r,i:it});r=''}},pw=()=>{pr();if(w.length)o.push(w);w=[]};
  for(const c of t){if(c==='*'&&n%2===0){pr();it=!it}else if(/\s/.test(c))pw();else r+=c}pw();return o}
const paras=t=>(t||'').split(/\n+/).map(s=>s.trim()).filter(Boolean);
const Tata=(()=>{
  const lebar=new Map,W=1000,MX=108,mc=mk(4,4).getContext('2d');
  function build(a){
    const H=W*hOf(a),bot=H-128,fs=(FS[a.fs]||FS.sedang)[1],bf=a.bf||'klasik',ink=1,TW=W-2*MX;let pages=[],p=null,y=0,sec=0;
    const page=()=>{p={id:uid(),it:[],sec};pages.push(p);y=112};
    const room=h=>{if(!p||y+h>bot)page()};
    const wd=(f,t)=>{let m=lebar.get(f);if(!m)lebar.set(f,m=new Map);let v=m.get(t);if(v===undefined){if(m.size>40000)m.clear();mc.font=f;m.set(t,v=mc.measureText(t).width)}return v}; // lebar kata disimpan, supaya buku tebal cepat ditata ulang
    const text=(t,o={})=>{const z=o.fs||fs,lh=z*(o.lh||1.56),fn=o.font||bf,F=[fontCss(fn,z,o.it,o.wt),fontCss(fn,z,!o.it,o.wt)],sp=wd(F[0],' ');let lines=[],cur=[],x=0,ind=o.ind||0,cap=null,ws=parse(t);
      if(o.cap&&ws.length&&/^[A-Za-zÀ-ž]/.test(ws[0][0].t)){const c=ws[0][0].t[0].toUpperCase(),cf=fontCss(a.tf||'klasik',lh*2.75,0,600);cap={c,f:cf,w:wd(cf,c)+24,n:3};ws[0]=[{...ws[0][0],t:ws[0][0].t.slice(1)},...ws[0].slice(1)];ind=0}
      const max=()=>TW-(cap&&lines.length<cap.n?cap.w:0)-(o.pad||0);x=ind;
      for(const w of ws){const q=w.map(r=>({t:r.t,f:F[r.i?1:0]})),ww=q.reduce((s,r)=>s+(r.w=wd(r.f,r.t)),0);if(cur.length&&x+ww>max()){lines.push(cur);cur=[];x=0}let X=x;for(const r of q){r.x=X;X+=r.w;cur.push(r)}x=X+sp}
      if(cur.length)lines.push(cur);
      if(cap)room(lh*Math.min(3,Math.max(2,lines.length)));
      lines.forEach((l,i)=>{room(lh);const off=cap&&i<cap.n?cap.w:0,last=l.at(-1),lw=last?last.x+last.w:0,X=o.al==='c'?(W-lw)/2:MX+off+(o.pad||0);if(cap&&!i)p.it.push({k:'t',r:[{t:cap.c,f:cap.f,x:0}],x:MX-4,y:y+lh*2.52,c:'ac'});p.it.push({k:'t',r:l,x:X,y:y+lh*.72,c:o.c});y+=lh});
      if(cap&&lines.length<3)y+=lh*(3-lines.length);y+=o.gap??0};
    const arab=t=>{const z=fs*1.34,f=`500 ${z}px "Amiri","Noto Naskh Arabic","Traditional Arabic",serif`;mc.font=f;y+=fs*.3;for(const l of wrap(mc,t,TW)){room(z*1.85);p.it.push({k:'a',t:l,f,x:W-MX,y:y+z*1.25});y+=z*1.85}y+=fs*.3};
    const body=(t,o={})=>{paras(t).forEach((s,i)=>{if(s==='//'){room(fs*1.5);p.it.push({k:'j',x:W/2,y:y+fs*.7});y+=fs*1.5}else if(ARAB.test(s))arab(s);else text(s,{ind:(i||o.lanjut)&&!o.nind?fs*1.15:0,gap:o.gap,cap:o.cap&&!i,fs:o.fs})})};
    const rule=()=>{p.it.push({k:'g',x:MX,y:y+8});y+=44};
    const title=(t,s)=>{y=150;text(t||NOTITLE,{fs:86,font:a.tf,wt:600,lh:1.14,gap:8});if(s)text(s,{it:1,fs:fs*.95,gap:18,c:'s'});else y+=14;rule()};
    const S=a.secs,has=S.some(s=>(s.t||'').trim()||s.foto);
    if(!has&&a.kind!=='diary'){page();title(a.title,a.sub);text('Halamannya masih kosong. Ketuk Sunting untuk mulai menulis.',{it:1,c:'s'});return done()}
    if(a.kind==='narasi'){page();title(a.title,a.sub);let first=true;S.forEach((s,i)=>{sec=i;if(s.ref||!s.t?.trim())return;body(s.t,{cap:first,lanjut:!first});if(first)p.sec=i;first=false;});
      const r=S.findIndex(s=>s.ref);if(r>=0&&S[r].t?.trim()){sec=r;page();text('Catatan rujukan',{fs:58,font:a.tf,wt:600,gap:6});rule();body(S[r].t,{nind:1,gap:fs*.35,fs:fs*.84})}}
    else if(a.kind==='naskah'){page();title(a.title,[a.sub,`Sekitar ${lama(minutes(a))}`].filter(Boolean).join('. '));S.forEach((s,i)=>{sec=i;if(!s.t?.trim())return;if(y+fs*5>bot)page();if(s.h){y+=fs*.35;text(s.h,{font:'bersih',fs:fs*.84,wt:700,c:'ac',gap:4})}body(s.t,{nind:1,gap:fs*.42})})}
    else if(a.kind==='diary'){if(!has){page();title(a.title,a.sub);text('Belum ada catatan. Ketuk Sunting untuk menulis hari ini.',{it:1,c:'s'});return done()}
      S.forEach((s,i)=>{sec=i;if(!(s.t||'').trim()&&!s.foto)return;page();text(tgl(s.d,{weekday:'long'}),{font:a.tf,fs:74,wt:600,lh:1.15});text(tgl(s.d,{day:'numeric',month:'long',year:'numeric'}),{it:1,c:'s',gap:10});if(MOOD[s.m])p.it.push({k:'m',m:s.m,x:W-MX-104,y:120});rule();
        if(s.foto){const w=TW,h=Math.min(w/s.foto.a,H*.42);p.it.push({k:'f',id:s.foto.id,x:MX,y,w,h});y+=h+fs*.7}body(s.t)})}
    else{ // buku: bab dulu, lalu daftar isi yang nomornya sudah pasti
      const list=[];S.forEach((s,i)=>{sec=i;page();list.push([s.h||`Bab ${i+1}`,pages.length-1]);y=H*.17;text(`Bab ${i+1}`,{font:'bersih',fs:fs*.8,wt:700,c:'ac',gap:6});text(s.h||NOTITLE,{fs:80,font:a.tf,wt:600,lh:1.14,gap:10});rule();if(s.t?.trim())body(s.t,{cap:1});else text('Bab ini belum ditulis.',{it:1,c:'s'})});
      const chap=pages;pages=[];sec=0;page();p.bare=1;y=H*.26;text(a.title||NOTITLE,{al:'c',fs:100,font:a.tf,wt:600,lh:1.14,gap:18});if(a.sub)text(a.sub,{al:'c',it:1,c:'s'});p.it.push({k:'g',x:W/2-75,y:y+30});
      const rh=fs*1.75,per=Math.floor((bot-300)/rh),np=Math.ceil(list.length/per),off=1+np;list.forEach(([t,k],i)=>{if(i%per===0){page();text('Daftar isi',{fs:66,font:a.tf,wt:600,gap:6});rule()}const f=fontCss(bf,fs),n=String(k+off+1);mc.font=f;let q=t;while(mc.measureText(q).width>TW-130&&q.length>4)q=q.slice(0,-2);if(q!==t)q=q.trim()+'…';p.it.push({k:'i',t:q,n,f,x:MX,y:y+fs,w:mc.measureText(q).width,e:W-MX,nw:mc.measureText(n).width});y+=rh});pages.push(...chap)}
    return done();
    function done(){if(!pages.length){page();title(a.title,a.sub)}pages.forEach((q,i)=>q.n=i+1);return pages}}
  function draw(x,w,p,a,imgs){const k=w/W,h=w*hOf(a),[bg,ink]=paperOf(a),ac=a.paper==='malam'?'#f0907e':'#b5382c',soft=blend(ink,bg,.34);x.fillStyle=bg;x.fillRect(0,0,w,h);tile(x,grain,w,h);x.save();x.scale(k,k);x.textBaseline='alphabetic';x.textAlign='left';
    for(const o of p.it){x.fillStyle=o.c==='ac'?ac:o.c==='s'?soft:ink;
      if(o.k==='t')for(const r of o.r){x.font=r.f;x.fillText(r.t,o.x+r.x,o.y)}
      else if(o.k==='a'){x.save();x.direction='rtl';x.textAlign='right';x.font=o.f;x.fillText(o.t,o.x,o.y);x.restore()}
      else if(o.k==='g'){x.strokeStyle=ac;x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(o.x,o.y);x.bezierCurveTo(o.x+40,o.y-16,o.x+70,o.y+14,o.x+150,o.y-3);x.stroke()}
      else if(o.k==='j'){x.fillStyle=ac;for(const d of[-46,0,46]){x.beginPath();x.arc(o.x+d,o.y,6,0,7);x.fill()}}
      else if(o.k==='m'){x.save();x.translate(o.x,o.y);x.scale(4.3,4.3);x.strokeStyle=ac;x.lineWidth=1.5;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(MOOD[o.m][1]));x.restore()}
      else if(o.k==='f'){const b=imgs?.get(o.id);if(b){const z=Math.max(o.w/b.width,o.h/b.height);x.save();x.beginPath();x.roundRect(o.x,o.y,o.w,o.h,10);x.clip();x.drawImage(b,o.x+(o.w-b.width*z)/2,o.y+(o.h-b.height*z)/2,b.width*z,b.height*z);x.restore()}}
      else if(o.k==='i'){x.font=o.f;x.fillText(o.t,o.x,o.y);x.fillText(o.n,o.e-o.nw,o.y);x.strokeStyle=soft;x.lineWidth=3;x.lineCap='round';x.setLineDash([1,13]);x.beginPath();x.moveTo(o.x+o.w+18,o.y-5);x.lineTo(o.e-o.nw-18,o.y-5);x.stroke();x.setLineDash([])}}
    if(!p.bare){x.font=fontCss('bersih',29);x.fillStyle=soft;x.textAlign='center';x.fillText(p.n,W/2,W*hOf(a)-58)}x.restore()}
  return{draw,async view(a){await useFonts([a.bf||'klasik',a.tf||'klasik','bersih']);return{...a,pages:build(a)}}}
})();
async function pageCanvas(p,a,w){const m=new Map;for(const o of p.it)if(o.k==='f')m.set(o.id,await Store.bitmap(o.id));const c=mk(w,w*hOf(a));Tata.draw(c.getContext('2d'),w,p,a,m);return c}
async function coverCanvas(a,w,c=mk(w,w*hOf(a))){await useFonts([a.tf||'klasik']);const b=await Store.bitmap(a.foto),h=Math.round(w*hOf(a));if(c.width!==w||c.height!==h){c.width=w;c.height=h}drawCover(c.getContext('2d'),w,a,b);return c}
