/* Semua yang tercetak: sampul, gambar sampul, dan halaman tulisan. */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c};
const el=(t,o={},...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(o))a.startsWith('on')?e[a]=ev=>{v(ev)}:a in e&&a!=='role'&&a!=='list'?e[a]=v:e.setAttribute(a,v);e.append(...k);return e};

/* ---- jenis karya ---- */
// ukuran dalam cm. guide: [nama bagian, pertanyaan pemancing...]
const KIND={
  tulisan:{n:'Tulisan',d:'Cerita, esai, pidato, atau apa saja',size:[13,18.5],cloth:0,motif:'pena',unit:'bagian',
    ask:['Apa yang ingin kamu ceritakan?','Kejadian kecil apa yang masih kamu ingat sampai sekarang?','Siapa yang kamu bayangkan membaca ini?','Kalau cuma boleh satu kalimat, apa isinya?','Apa yang terlihat, terdengar, atau tercium waktu itu?','Bagian mana yang paling ingin kamu jelaskan?','Apa yang kamu harap diingat orang sesudah membacanya?']},
  diary:{n:'Diary',d:'Satu lembar untuk setiap hari, bisa dikunci',size:[13,17],cloth:1,motif:'bulan',unit:'hari',
    ask:['Apa yang paling terasa hari ini?','Hal kecil apa yang patut disyukuri?','Siapa yang kamu temui, dan bagaimana rasanya?','Apa yang belum sempat kamu katakan kepada siapa pun?','Kalau hari ini punya judul, apa judulnya?','Apa yang ingin kamu lepaskan sebelum tidur?']},
  buku:{n:'Buku',d:'Tulisan panjang dengan bab dan daftar isi',size:[14.8,21],cloth:2,motif:'gunung',unit:'bab',
    ask:['Apa yang terjadi di bab ini?','Apa yang harus sudah dipahami pembaca saat bab ini selesai?','Kalimat pertama apa yang membuat orang ingin terus membaca?','Siapa yang berubah di bab ini, dan karena apa?']},
  bacaan:{n:'Bacaan',d:'PDF, Word, atau teks dari HP, untuk dibaca di sini',size:[14.8,21],cloth:7,motif:'jendela',unit:'bab',impor:true,ask:['']}};
const TULIS=Object.fromEntries(Object.entries(KIND).filter(([,v])=>!v.impor)); // jenis yang ditulis sendiri
const ukuranDi=a=>a.rupa==='klip'?[14.8,20]:KIND[a.kind].size; // naskah dari versi lama tetap bersampul papan jepit
// tinggi dibanding lebar. ukur: ukuran kertas saat ekspor; rasio: bentuk halaman PDF asli
const hOf=a=>a.ukur?a.ukur[1]/a.ukur[0]:a.rasio&&(a.asli||a.rasio>=1)?a.rasio:ukuranDi(a)[1]/ukuranDi(a)[0];
const GAMBAR=/^\[\[gambar:([a-z0-9]+):([\d.]+)\]\]$/i;
// foto yang berurutan tampil berdua sebaris. Bila jumlahnya ganjil, foto pertama mendapat satu baris penuh
const jajar=F=>{const o=[];for(let i=0;i<F.length;){const n=i===0&&F.length%2?1:2;o.push(F.slice(i,i+n));i+=n}return o};
// susunan isi dengan foto berurutan yang sudah dikumpulkan: {foto:[[id,perbandingan],…]}
const susunFoto=t=>susunan(t).reduce((o,s)=>{const g=typeof s==='string'&&s.match(GAMBAR);if(!g)o.push(s);else{const f=[g[1],clamp(+g[2]||1,.2,5)],l=o.at(-1);if(l?.foto)l.foto.push(f);else o.push({foto:[f]})}return o},[]);
const berkunci=a=>!!(a.pin||a.kunci); // diary yang dikunci
const fotoDi=a=>[a.foto,...(a.titip||[]),...a.secs.flatMap(s=>[s.foto?.id,...((s.t||'').includes('[[gambar:')?[...s.t.matchAll(/\[\[gambar:([a-z0-9]+):/gi)].map(m=>m[1]):[])])].filter(Boolean);
const NOTITLE='Tanpa judul';

/* ---- warna dan huruf ---- */
// [nama, dasar, gelap, tinta judul, aksen, terang, warna utama gambar]
const CLOTH=[['Biru tinta','#7489b0','#5c7098','#fbf6ea','#e6b9a4','#f4eee0','#657aa3'],['Merah bata','#b57a6c','#976054','#fdf4ea','#ecd0a0','#f9eadf','#a96d5f'],['Hijau botol','#6f9182','#577869','#f8f8ec','#ecc99b','#edf1e3','#638576'],['Kunyit','#dcbf88','#bd9f68','#55452a','#a96d5f','#faf2de','#9c7f4a'],['Kertas','#ebe5d8','#d3cab8','#4b566c','#b57a6c','#fbf8f1','#5d6b86'],['Arang','#5d626e','#494d58','#f3efe6','#e3cba2','#efebe1','#5d626e'],['Jambu','#dba89e','#c28c82','#5a3a3a','#97606a','#fbece6','#b9807a'],['Langit','#a9c1d3','#87a3b8','#33475a','#cc8f77','#eef4f7','#688ba6']];
const isHex=c=>typeof c==='string'&&c[0]==='#';
const rgb3=c=>{const v=parseInt(c.slice(1,7),16);return[v>>16,v>>8&255,v&255]};
const lum=c=>{const[r,g,b]=rgb3(c);return(.3*r+.59*g+.11*b)/255};
const blend=(a,b,t)=>{const p=rgb3(a),q=rgb3(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const tones=a=>{if(!isHex(a.cloth))return CLOTH[(a.cloth|0)%CLOTH.length];const c=a.cloth,l=lum(c)>.55;return['Sendiri',c,blend(c,'#000000',.32),l?blend(c,'#2b3245',.8):'#fbf5e9',l?'#a96d5f':'#ecd0a0',blend(c,'#fffaf0',.86),l?blend(c,'#2b3245',.45):c]};
const clothOf=a=>{const t=tones(a);return[t[1],t[2],t[3]]};
const PAPER={putih:['Putih','#fbf9f4','#3f475a'],gading:['Gading','#f5eede','#56483b'],kabut:['Kabut','#eaeff3','#414d62'],malam:['Malam','#272d3b','#d0d4dd']};
const paperOf=a=>{if(a.polos)return['#ffffff','#2b2f38'];const p=PAPER[a.paper]||PAPER.putih;return[p[1],p[2]]};
const FONT={klasik:['Klasik','Lora',500,1],anggun:['Anggun','Cardo',400,1.06],bersih:['Bersih','"DM Sans"',500,.98],ketik:['Ketik','"Anonymous Pro"',400,1],santai:['Santai','"Comic Relief"',400,.95]};
const FS={kecil:['Kecil',41],sedang:['Sedang',46],besar:['Besar',54]};
const fontCss=(k,px,it,wt)=>{const f=FONT[k]||FONT.klasik;return`${it?'italic ':''}${wt||f[2]} ${px*f[3]}px ${f[1]},"Larik Arab Isi","DM Sans",system-ui,sans-serif`};
const arabCss=px=>`400 ${px}px "Larik Arab","Noto Naskh Arabic",serif`;
const AR={sedang:['Sedang',1.62],besar:['Besar',1.95]}; // ukuran huruf Arab dibanding huruf isi
const fontWait={};const useFonts=(ks,ar)=>Promise.all([...(ar?[fontWait.arab??=document.fonts.load(arabCss(20),'بسم').catch(()=>{})]:[]),...[...new Set(ks)].flatMap(k=>[0,1].map(i=>fontWait[k+i]??=Promise.race([document.fonts.load(fontCss(k,20,i)).catch(()=>{}),new Promise(r=>setTimeout(r,2500))])))]);

/* ---- tulisan dari versi lama: narasi dan naskah menjadi Tulisan, tanpa kehilangan isi, pita, atau tempat baca ---- */
function naik(a){if(a?.kind!=='narasi'&&a?.kind!=='naskah'||!Array.isArray(a.secs))return false;const ada=s=>(s.t||'').trim();
  if(a.kind==='naskah'){a.rupa='klip';a.secs=a.secs.filter(ada).map(({ref,...s})=>s)}
  else{const L=a.secs.filter(s=>!s.ref&&ada(s)),r=a.secs.find(s=>s.ref&&ada(s)),geser=new Map;let w=0;for(const s of L){geser.set(s.id,w);w+=paras(s.t).reduce((n,t)=>n+jumlah(t),0)}const id=L[0]?.id,pindah=t=>t&&typeof t==='object'&&geser.has(t.s)?{...t,s:id,w:(t.w|0)+geser.get(t.s)}:t;
    a.last=pindah(a.last);if(a.tanda)a.tanda=a.tanda.map(pindah);a.secs=[...(L.length?[{id,h:'',t:L.map(s=>s.t.trim()).join('\n')}]:[]),...(r?[{id:r.id,h:'Sumber',t:r.t}]:[])]}
  a.kind='tulisan';if(!a.secs.length)a.secs=[{id:uid(),h:'',t:''}];return true}
const sahSec=s=>!!((s.t||'').trim()||s.foto||s.m);

/* ---- sampul otomatis: gambarnya dipilih dari kata di judul, lalu dari isinya ---- */
const KATA=[['perahu','laut|pantai|sungai|kapal|nelayan|ombak'],['kompas','kereta|perjalanan|berangkat|mudik|merantau|stasiun|jalan'],['gunung','gunung|bukit|desa|sawah|kampung|pasar'],['daun','pohon|daun|kebun|hutan|bunga|taman|tanam'],['bulan','malam|tidur|mimpi|bulan|sepi|diary'],['amplop','surat|kabar|sambutan|ucapan|selamat|terima kasih|pidato|pernikahan'],['cangkir','kopi|teh|warung|makan|dapur|masak'],['jendela','hujan|jendela|kamar|sekolah|kelas'],['kursi','ibu|ayah|bapak|nenek|kakek|keluarga|meja'],['pintu','rumah|pulang|pintu|gang|tetangga'],['burung','burung|terbang|bebas|langit|perpisahan'],['lampu','lampu|cahaya|belajar|ilmu|kerja|rencana'],['sumur','sumur|air|sabar']];
const cirikan=t=>{let h=7;for(const c of t)h=(h*31+c.charCodeAt(0))>>>0;return h};
function pilihMotif(a){for(const t of[a.title===NOTITLE?'':a.title,a.secs.map(s=>s.h||'').join(' '),(a.secs[0]?.t||'').slice(0,600)])for(const[m,k]of KATA)if(new RegExp(`(^|[^a-z])(${k})(nya|ku|mu)?([^a-z]|$)`,'i').test(t))return m;return KIND[a.kind].motif}

/* ---- gambar sampul: bentuk datar dalam kotak 100 x 100, titik tengah di 0,0 ---- */
const MOTIF=(()=>{
  // bidang diberi gradasi halus dari kiri atas, seperti terkena cahaya
  const lit=(x,c)=>{if(c.length!==7)return c;const g=x.createLinearGradient(-34,-46,34,46);g.addColorStop(0,blend(c,'#ffffff',.2));g.addColorStop(.5,c);g.addColorStop(1,blend(c,'#000000',.09));return g};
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
  const h=Math.round(w*hOf(a)),[,base,dark,ink,ac,pale,main]=tones(a),sj=!!a.nojudul,des=DESIGN[a.desain]&&!(sj&&a.desain==='judul')?a.desain:'medali',sp=w*(a.kind==='buku'?.1:.045),bw=w-sp,cx=sp+bw/2;
  x.save();x.textBaseline='alphabetic';
  // kain sampul, bidang terang, dan logam timbul
  const G=(X,Y,X2,Y2,...c)=>{const g=x.createLinearGradient(X,Y,X2,Y2);c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g},cloth=G(0,0,w,h,blend(base,'#ffffff',.14),base,blend(base,'#000000',.12)),light=G(0,0,w*.6,h*.8,blend(pale,'#ffffff',.55),pale,blend(pale,base,.12)),metal=(X,Y,X2,Y2)=>G(X,Y,X2,Y2,blend(ac,'#ffffff',.55),ac,blend(ac,'#ffffff',.4),blend(ac,'#000000',.1),ac);
  x.fillStyle=cloth;x.fillRect(0,0,w,h);
  const art=(X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s/100,s/100);(MOTIF[a.motif]||MOTIF.pena)[1](x,main,main===base?dark:blend(main,'#000000',.17),ac);x.restore()};
  const photo=(X,Y,W,H)=>{const k=Math[a.fit==='utuh'?'min':'max'](W/b.width,H/b.height);x.save();x.clip();x.drawImage(b,X+(W-b.width*k)/2,Y+(H-b.height*k)/2,b.width*k,b.height*k);x.restore()};
  const fit=(t,fs,k,max,mx)=>{for(;;fs*=.94){x.font=fontCss(k,fs,0,600);const ls=wrap(x,t,mx);if(ls.length<=max&&ls.every(l=>x.measureText(l).width<=mx)||fs<w*.03)return{ls,fs,lh:fs*1.16,font:x.font,h:ls.length*fs*1.16}}};
  const named=a.title&&a.title!==NOTITLE,big=des==='judul',mx=bw*(big?.78:.8),T=fit(named?a.title:a.id?NOTITLE:'Judulmu di sini',w*(big?.15:.098),a.tf,big?5:3,mx);
  x.font=fontCss(a.tf,w*.042);const S=a.sub?{ls:wrap(x,a.sub,mx).slice(0,2),lh:w*.056,font:x.font}:null,sh=S?S.ls.length*S.lh+w*.02:0;
  const put=(y,c,al,X)=>{if(sj)return;x.textAlign=al;x.fillStyle=c;x.globalAlpha=named||a.id?1:.45;x.font=T.font;for(const l of T.ls){x.fillText(l,X,y+T.fs*.86);y+=T.lh}x.globalAlpha=.82;if(S){y+=w*.02;x.font=S.font;for(const l of S.ls){x.fillText(l,X,y+S.lh*.72);y+=S.lh}}x.globalAlpha=1};
  if(des==='medali'){const r=bw*(sj?.4:.34),cy=sj?h*.5:h*.1+r;x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle=light;x.fill();b?photo(cx-r,cy-r,r*2,r*2):art(cx,cy,r*1.42);x.beginPath();x.arc(cx,cy,r+w*.022,0,7);x.strokeStyle=metal(cx-r,cy-r,cx+r,cy+r);x.lineWidth=w*.0065;x.stroke();const y0=cy+r+w*.05;put(y0+(h-w*.1-y0-T.h-sh)/2,ink,'center',cx)}
  else if(des==='separuh'){const H=h*(sj?.8:.58);x.beginPath();x.rect(sp,0,bw,H);x.fillStyle=light;x.fill();b?photo(sp,0,bw,H):art(cx,H*.53,Math.min(bw,H)*.74);x.fillStyle=metal(sp,0,w,0);x.fillRect(sp,H,bw,w*.014);put(H+(h-H-T.h-sh)/2,ink,'left',sp+bw*.1)}
  else if(des==='penuh'){x.beginPath();x.rect(sp,0,bw,h);x.fillStyle=light;x.fill();if(b){photo(sp,0,bw,h);if(!sj){const g=x.createLinearGradient(0,0,0,h*.55);g.addColorStop(0,'#2b3245a8');g.addColorStop(1,'#2b324500');x.fillStyle=g;x.fillRect(sp,0,bw,h*.55)}}else{x.save();x.beginPath();x.rect(sp,0,bw,h);x.clip();x.fillStyle=blend(pale,main,.12);x.fillRect(sp,h*.8,bw,h);art(cx,h*(sj?.5:.64),bw*.92);x.restore()}put(h*.085,b?'#fffaf0':blend(main,'#2b3245',.42),'left',sp+bw*.1)}
  else{put(h*.1,ink,'left',sp+bw*.1);const r=bw*.17,X=sp+bw*.1+r,Y=h-w*.12-r;x.beginPath();x.arc(X,Y,r,0,7);x.fillStyle=light;x.fill();b?photo(X-r,Y-r,r*2,r*2):art(X,Y,r*1.4)}
  // jilidan: tiap jenis punya bentuk sendiri
  if(a.kind==='buku'){x.fillStyle=dark;x.fillRect(0,0,sp,h);x.fillStyle=metal(0,0,sp,0);for(const y of[.09,.105,.88,.895])x.fillRect(0,h*y,sp,w*.007)}
  else if(a.kind==='bacaan'){x.fillStyle=dark;x.fillRect(0,0,sp,h);x.fillStyle=metal(0,0,0,h);x.fillRect(sp-w*.007,0,w*.007,h)}
  else if(a.kind==='tulisan'&&a.rupa!=='klip'){x.fillStyle=dark;x.fillRect(0,0,sp,h);x.strokeStyle=metal(0,0,0,h);x.lineWidth=w*.009;x.lineCap='round';x.setLineDash([w*.045,w*.035]);x.beginPath();x.moveTo(sp*.5,h*.06);x.lineTo(sp*.5,h*.94);x.stroke();x.setLineDash([])}
  else if(a.kind==='tulisan'){x.fillStyle=dark;x.fillRect(0,0,sp,h);const X=cx-w*.09,W=w*.18;x.fillStyle='#0004';x.fillRect(X,w*.012,W,w*.062);x.fillStyle=G(X,0,X+W,0,'#8f95a0','#eceef2','#b3b8c1','#f5f6f8','#8f95a0');x.beginPath();x.roundRect(X,-w*.02,W,w*.075,w*.012);x.fill();x.fillStyle='#8d929c';x.fillRect(X,w*.034,W,w*.021);x.beginPath();x.arc(cx,w*.012,w*.018,0,7);x.fillStyle='#5a5f6b';x.fill()}
  else{x.fillStyle=dark;x.fillRect(0,0,sp,h);const X=w*.87;x.fillStyle='#0003';x.fillRect(X+w*.006,0,w*.035,h);x.fillStyle=dark;x.fillRect(X,0,w*.035,h);if(berkunci(a)){const Y=h*.5,q=w*.055;x.fillStyle=metal(X-q,Y-q,X+q,Y+q);x.beginPath();x.roundRect(X+w*.0175-q,Y-q*.6,q*2,q*1.7,q*.35);x.fill();x.strokeStyle=ac;x.lineWidth=q*.3;x.beginPath();x.arc(X+w*.0175,Y-q*.6,q*.55,Math.PI,0);x.stroke();x.fillStyle=dark;x.beginPath();x.arc(X+w*.0175,Y+q*.2,q*.26,0,7);x.fill()}}
  tile(x,grain,w,h);let g=x.createLinearGradient(sp*.9,0,sp+w*.04,0);g.addColorStop(0,'#0000');g.addColorStop(.3,'#0003');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(sp*.9,0,w*.06,h);
  g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#ffffff22');g.addColorStop(.5,'#fff0');g.addColorStop(1,'#0000001a');x.fillStyle=g;x.fillRect(0,0,w,h);x.restore()}
// punggung buku untuk rak berdiri: judulnya dibaca dari atas ke bawah
function drawSpine(x,w,h,a){const[,base,dark,ink,ac]=tones(a),G=(...c)=>{const g=x.createLinearGradient(0,0,w,0);c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g};x.fillStyle=G(blend(base,'#000000',.16),blend(base,'#ffffff',.12),base,blend(base,'#000000',.2));x.fillRect(0,0,w,h);x.fillStyle=G(ac,blend(ac,'#ffffff',.45),ac);
  if(a.kind==='buku'||a.kind==='bacaan')for(const y of[.06,.075,.915,.93])x.fillRect(0,h*y,w,Math.max(1,h*.005));else if(a.kind==='diary'){x.fillStyle=dark;x.fillRect(0,h*.2,w,h*.03);x.fillRect(0,h*.78,w,h*.03)}else if(a.kind==='tulisan'&&a.rupa!=='klip'){for(let y=h*.05;y<h*.96;y+=h*.03)x.fillRect(w*.1,y,w*.08,h*.014)}else{x.fillStyle=dark;x.fillRect(0,0,w,h*.05);x.fillRect(0,h*.95,w,h*.05)}
  const mx=h*(a.kind==='diary'?.5:.72);let fs=Math.min(w*.46,h*.085);x.save();x.translate(w/2,h*(a.kind==='diary'?.505:.1));x.rotate(Math.PI/2);x.fillStyle=ink;x.textBaseline='alphabetic';x.textAlign=a.kind==='diary'?'center':'left';let t=a.title;for(;;fs*=.95){x.font=fontCss(a.tf,fs,0,600);if(x.measureText(t).width<=mx||fs<h*.056)break}while(x.measureText(t).width>mx&&t.length>3)t=t.slice(0,-2).trimEnd()+'…';x.fillText(t,0,fs*.34);x.restore();tile(x,grain,w,h)}
// pita penanda yang terselip di tepi atas halaman
function pita(x,w){const X=w*.86,b=w*.046,t=w*.17;x.save();x.shadowColor='#2b324555';x.shadowBlur=w*.012;x.shadowOffsetY=w*.004;const g=x.createLinearGradient(X,0,X+b,0);g.addColorStop(0,'#b5685a');g.addColorStop(.45,'#cf8576');g.addColorStop(1,'#a85d50');x.fillStyle=g;x.beginPath();x.moveTo(X,-w*.02);x.lineTo(X+b,-w*.02);x.lineTo(X+b,t);x.lineTo(X+b/2,t-b*.55);x.lineTo(X,t);x.fill();x.restore()}
const NIB='M6 0H18L22 14 12 32 2 14ZM12 30V16';
function drawBack(x,w,a){const h=Math.round(w*hOf(a)),[,base,dark,,ac]=tones(a),sp=w*(a.kind==='buku'?.1:.045),g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,blend(base,'#ffffff',.1));g.addColorStop(1,blend(base,'#000000',.12));x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle=dark;x.fillRect(w-sp,0,sp,h);x.save();x.translate((w-sp)/2,h*.86);x.scale(w*.0026,w*.0026);x.translate(-12,-16);x.fillStyle=ac;x.fill(new Path2D('M6 0H18L22 14 12 32 2 14Z'));x.strokeStyle=base;x.lineWidth=2;x.stroke(new Path2D('M12 30V16'));x.restore();tile(x,grain,w,h)}
// kertas pelapis di balik sampul: garis tulis berombak
function drawEnd(x,w,a){const h=w*hOf(a),[,base,dark]=tones(a);x.fillStyle=base;x.fillRect(0,0,w,h);x.strokeStyle=dark;x.lineWidth=w*.007;x.globalAlpha=.6;for(let y=w*.05,j=0;y<h+w*.05;y+=w*.065,j++){x.beginPath();for(let X=0;X<=w;X+=w/60)x.lineTo(X,y+Math.sin(X/w*26+j*1.3)*w*.011);x.stroke()}x.globalAlpha=1;tile(x,grain,w,h)}

/* ---- cuaca hati untuk diary ---- */
const MOOD={cerah:['Cerah','M12 8a4 4 0 1 0 .1 0M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400'],berawan:['Berawan','M7 18.500h10a3.800 3.800 0 0 0 .4-7.600A5.600 5.600 0 0 0 6.700 11 3.800 3.800 0 0 0 7 18.500'],hujan:['Hujan','M7 14h10a3.600 3.600 0 0 0 .4-7.200A5.400 5.400 0 0 0 7 7a3.600 3.600 0 0 0 0 7M8 17.500l-1 3M12.500 17.500l-1 3M17 17.500l-1 3'],petir:['Petir','M7 13h9.500a3.500 3.500 0 0 0 .4-7A5.400 5.400 0 0 0 7 6a3.500 3.500 0 0 0 0 7M13 11l-3.500 5h4L11 21.500'],angin:['Berangin','M3 9h11a2.700 2.700 0 1 0-2.500-3.700M3 13h15a2.700 2.700 0 1 1-2.500 3.700M3 17h7'],pelangi:['Pelangi','M3 18a9 9 0 0 1 18 0M6.500 18a5.500 5.500 0 0 1 11 0M10 18a2 2 0 0 1 4 0']};
const tgl=(d,o={weekday:'long',day:'numeric',month:'long',year:'numeric'})=>{const[y,m,q]=d.split('-').map(Number);return new Date(y,m-1,q).toLocaleDateString('id-ID',o)};
// isi catatan tanpa tanda gambar dan gaya, untuk intipan
const petik=t=>(t||'').replace(/\[\[gambar:.*?\]\]|[*#]|\[\/?\w+\]/gi,'').trim().slice(0,160);
// catatan di tanggal yang sama: tahun terdekat dulu, kalau tidak ada baru bulan lalu
const kenangan=(secs,d)=>{const[y,m,q]=d.split('-').map(Number),ada=secs.filter(s=>s.d&&s.d<d&&sahSec(s)),t=ada.filter(s=>s.d.slice(5)===d.slice(5)).sort((a,b)=>a.d<b.d?1:-1)[0];
  if(t){const n=y-t.d.slice(0,4);return{s:t,kapan:n===1?'Setahun lalu':`${n} tahun lalu`}}
  const l=`${m>1?y:y-1}-${String(m>1?m-1:12).padStart(2,'0')}-${String(q).padStart(2,'0')}`,b=ada.find(s=>s.d===l);return b?{s:b,kapan:'Sebulan lalu'}:null};
const hari=(t=new Date)=>`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;

/* ---- menata tulisan menjadi halaman. Satuan: lebar halaman = 1000 ---- */
const words=t=>((t.includes('[')?t.replace(/\[\[gambar:[^\]]*\]\]|^\s*\[\/?(?:Ayat|Hadis|Kutipan)\]\s*$/gmi,''):t).match(/[^\s/*#\\]+/g)||[]).length;
// hitungan tiap bagian disimpan, supaya rak berisi buku tebal tetap ringan
const hitung=new WeakMap,wordsS=s=>{const t=s.t||'',c=hitung.get(s);if(c&&c[0]===t)return c[1];const n=words(t);hitung.set(s,[t,n]);return n};
const wordsOf=a=>a.secs.reduce((n,s)=>s.ref?n:n+wordsS(s),0);
const minutes=(a,wpm=115)=>wordsOf(a)/wpm+a.secs.reduce((n,s)=>n+((s.t||'').match(/^\s*\/\/\s*$/gm)||[]).length,0)*2/60;
const lama=m=>m<1?(m?'kurang dari 1 menit':'0 menit'):`${Math.round(m)} menit`;
const HA='\\u0600-\\u06ff\\u0750-\\u077f\\u08a0-\\u08ff\\ufb50-\\ufdff\\ufe70-\\ufeff',ADA=new RegExp(`[${HA}]`),CARI=new RegExp(`[${HA}]`,'g');
// satu paragraf dianggap teks Arab bila huruf Arabnya lebih banyak daripada huruf Latinnya
const ARAB={test:t=>ADA.test(t)&&t.match(CARI).length>(t.match(/[A-Za-zÀ-ž]/g)||[]).length};
// '*miring*' dibaca hanya bila tandanya berpasangan. Hasil: kata, tiap kata berisi potongan {t,i}
function parse(t){t=t.replace(/\\\*/g,'\uE000');const n=(t.match(/\*/g)||[]).length,o=[],z=s=>s.replace(/\uE000/g,'*');let it=false,w=[],r='';const pr=()=>{if(r){w.push({t:z(r),i:it});r=''}},pw=()=>{pr();if(w.length)o.push(w);w=[]};
  for(const c of t){if(c==='*'&&n%2===0){pr();it=!it}else if(/\s/.test(c))pw();else r+=c}pw();return o}
const paras=t=>(t||'').split(/\n+/).map(s=>s.trim()).filter(Boolean);
// jumlah kata sebuah paragraf menurut penata halaman: dipakai sebagai alamat pita, hasil cari, dan tempat baca
/* Blok ayat, hadis, dan kutipan: diapit [Ayat] dan [/Ayat]. Isinya baris Arab, arti, lalu sumber di dalam kurung. */
const BLOK={ayat:'Ayat',hadis:'Hadis',kutipan:'Kutipan'},BUKA=/^\[(Ayat|Hadis|Kutipan)\]$/i,TANDA=/^\[\/?(Ayat|Hadis|Kutipan)\]$/i,SUMBER=/^\((.+)\)$/,JAM=/^([01]?\d|2[0-3])[.:][0-5]\d$/; // JAM: baris diary yang isinya hanya jam
function susunan(t){const P=paras(t),o=[];for(let i=0;i<P.length;i++){const m=P[i].match(BUKA);if(m){const j=m[1].toLowerCase(),z=P.findIndex((p,k)=>k>i&&TANDA.test(p));if(z>i&&P[z].toLowerCase()===`[/${j}]`){const L=P.slice(i+1,z),b={blok:j,arab:[],arti:[],sumber:''};if(L.length>1&&SUMBER.test(L.at(-1)))b.sumber=L.pop().match(SUMBER)[1];for(const l of L)(ARAB.test(l)?b.arab:b.arti).push(l);
      // urutan kata tetap mengikuti urutan penulisannya, supaya pita dan pencarian tepat
      b.urut=L;if(L.length||b.sumber){o.push(b);i=z;continue}i=z;continue}}o.push(P[i])}return o}
const kataDi=t=>GAMBAR.test(t)||t==='//'||TANDA.test(t)?[]:(t=t.replace(/^## /,''),t.includes('*')?parse(t).map(w=>w.map(r=>r.t).join('')):t.split(/\s+/));
const jumlah=t=>kataDi(t).length;
const namaSec=(a,i)=>{const s=a.secs[i];return a.kind==='diary'?tgl(s.d,{day:'numeric',month:'long',year:'numeric'}):s.h||(a.kind==='buku'?`Bab ${(s.no??i)+1}`:a.secs.length<2?'Isi':a.kind==='tulisan'&&!i?'Awal':`Bagian ${i+1}`)};
const Tata=(()=>{
  const lebar=new Map,TEPI={sempit:72,normal:108,lebar:150},mc=mk(4,4).getContext('2d');
  function build(a){
    if(a.asli)return asli(a);
    const W=a.lebar||1000,U=W/1000,MX=(TEPI[a.tepi]||108)*U,H=W*hOf(a),top=(a.tepi==='sempit'?84:112)*U,bot=H-(a.tepi==='sempit'?104:128)*U,fs=a.fsx||(FS[a.fs]||FS.sedang)[1],z=a.fsx?fs/46:1,bf=a.bf||'klasik',TW=W-2*MX,mulai=[];let pages=[],p=null,y=0,sec=0,wi=0;
    const page=()=>{p={id:uid(),it:[],sec,w:wi};pages.push(p);y=top};
    const room=h=>{if(!p||y+h>bot&&y>top+1)page();mulai[sec]??=pages.length-1};
    const wd=(f,t)=>{let m=lebar.get(f);if(!m)lebar.set(f,m=new Map);let v=m.get(t);if(v===undefined){if(m.size>40000)m.clear();mc.font=f;m.set(t,v=mc.measureText(t).width)}return v}; // lebar kata disimpan, supaya buku tebal cepat ditata ulang
    const gabung=L=>{const o=[];for(const w of L){const t=w.map(r=>r.t).join(''),l=o.at(-1);if(ADA.test(t)){if(l?.arab&&l.jml<5){l[0]={...l[0],t:l[0].t+' '+t};l.jml++;continue}const g=[{t}];g.arab=true;g.jml=1;o.push(g)}else o.push(w)}return o};
    const text=(t,o={})=>{const w0=o.w0,z=o.fs||fs,lh=z*(o.lh||1.56),fn=o.font||bf,F=[fontCss(fn,z,o.it,o.wt),fontCss(fn,z,!o.it,o.wt)],sp=wd(F[0],' ');let lines=[],cur=[],x=0,ind=o.ind||0,cap=null,ws=ADA.test(t)?gabung(parse(t)):parse(t);
      if(o.cap&&ws.length&&/^[A-Za-zÀ-ž]/.test(ws[0][0].t)){const c=ws[0][0].t[0].toUpperCase(),cf=fontCss(a.tf||'klasik',lh*2.75,0,600);cap={c,f:cf,w:wd(cf,c)+24,n:3};ws[0]=[{...ws[0][0],t:ws[0][0].t.slice(1)},...ws[0].slice(1)];ind=0}
      let nw=0;const max=()=>TW-(cap&&lines.length<cap.n?cap.w:0)-(o.pad||0);x=ind;
      ws.forEach(w=>{const n=nw;nw+=w.jml||1;const q=w.map(r=>({t:r.t,f:w.arab?arabCss(z*1.22):F[r.i?1:0],n:w0+n})),ww=q.reduce((s,r)=>s+(r.w=wd(r.f,r.t)),0);
        // kata yang lebih lebar dari kertas, misalnya alamat web, dipotong
        if(ww>TW*.98){for(const r of q){let s=r.t;while(s){let k=s.length;while(k>1&&wd(r.f,s.slice(0,k))>max()-(cur.length?x:0)&&!(cur.length&&k<4))k=Math.min(k-1,Math.floor(k*.9));if(cur.length&&k<4&&k<s.length){lines.push(cur);cur=[];x=0;continue}const c=s.slice(0,k),v=wd(r.f,c);cur.push({t:c,f:r.f,n:r.n,x,w:v});x+=v;s=s.slice(k);if(s){lines.push(cur);cur=[];x=0}}}x+=sp;return}
        if(cur.length&&x+ww>max()){lines.push(cur);cur=[];x=0}let X=x;for(const r of q){r.x=X;X+=r.w;cur.push(r)}x=X+sp});
      if(cur.length)lines.push(cur);
      if(cap)room(lh*Math.min(3,Math.max(2,lines.length)));
      lines.forEach((l,i)=>{if(w0!==undefined)wi=l[0].n;room(lh);const off=cap&&i<cap.n?cap.w:0,last=l.at(-1),lw=last?last.x+last.w:0,X=o.al==='c'?(W-lw)/2:MX+off+(o.x??o.pad??0);if(cap&&!i)p.it.push({k:'t',r:[{t:cap.c,f:cap.f,x:0}],x:MX-4,y:y+lh*2.52,c:'ac'});p.it.push({k:'t',r:l,x:X,y:y+lh*.72,c:o.c,s:w0===undefined?-1:sec});y+=lh});
      if(cap&&lines.length<3)y+=lh*(3-lines.length);y+=o.gap??0};
    const ar=(AR[a.ar]||AR.sedang)[1];
    // baris Arab: rata kanan, jarak baris lapang supaya harakat atas dan bawah tidak bersentuhan
    const arab=(t,w0,pad=0)=>{const q=fs*ar,f=arabCss(q);mc.font=f;for(const l of wrap(mc,t,TW-pad*2)){wi=w0;w0+=l.split(' ').length;room(q*1.98);p.it.push({k:'a',t:l,f,x:W-MX-pad,y:y+q*1.28});y+=q*1.98}};
    // tinggi blok dihitung dulu, supaya ayat dan artinya tidak terpisah halaman bila masih muat
    const blok=(b,w0)=>{const q=fs*ar,pad=fs*.62,wA=TW-pad*2,tinggi=()=>{let h=pad*1.5;mc.font=arabCss(q);for(const l of b.arab)h+=wrap(mc,l,wA).length*q*1.98;const z=fs*(b.arab.length?.94:1.04);mc.font=fontCss(bf,z,!b.arab.length);for(const l of b.arti)h+=wrap(mc,l.replace(/\*/g,''),wA*.97).length*z*1.5+fs*.2;if(b.arab.length&&b.arti.length)h+=fs*.25;if(b.sumber){mc.font=fontCss('bersih',fs*.72);h+=wrap(mc,b.sumber,wA*.97).length*fs*.72*1.4+fs*.4}return h},H0=tinggi();
      if(p&&y>top+1)y+=fs*.45;wi=w0;
      // pindah halaman hanya bila sisa tempatnya sempit, supaya tidak ada halaman yang setengah kosong
      if(!p||y+H0>bot&&(bot-y<fs*9.5||bot-y<(bot-top)*.38))room(bot);else room(0);const awal=y,k0=pages.length-1,muat=awal+H0<=bot+1;y+=pad*.75;
      const teks=[...b.urut.map(l=>[l,ARAB.test(l)]),...(b.sumber?[[b.sumber,'s']]:[])];let pernah=false,artiAda=false;
      for(const[l,j]of teks){if(j===true){arab(l,w0,pad);pernah=true}else if(j==='s'){y+=fs*.4;text(l,{w0,pad:pad*2,x:pad,font:'bersih',fs:fs*.72,wt:600,lh:1.4,c:'ac'})}else{if(pernah&&!artiAda)y+=fs*.25;artiAda=true;const k=b.arab.length?.94:1.04;text(l,{w0,pad:pad*2,x:pad,fs:fs*k,it:!b.arab.length,lh:1.5,gap:fs*.2})}w0+=jumlah(l)}
      y+=pad*.75;if(muat)y=Math.max(y,awal+H0);for(let k=k0;k<pages.length;k++){const a0=k===k0?awal:top-pad*.6,b0=k===pages.length-1?y:bot+pad*.3;pages[k].it.push({k:'b',x:MX,y:a0,w:TW,h:b0-a0,r:fs*.42})}y+=fs*.55};
    const body=(t,o={})=>{let w=0,sub=false;susunFoto(t).forEach((s,i)=>{const w0=w;
      if(s.foto){for(const B of jajar(s.foto)){const sl=fs*.3,n=B.reduce((n,f)=>n+f[1],0),L=TW-sl*(B.length-1),h=Math.max(fs,Math.min(L/n,(bot-top)*(B.length>1?.46:.62)));wi=w0;room(h+fs*.2);let x=MX+(L-h*n)/2;for(const[id,r]of B){const gw=Math.min(TW,h*r);p.it.push({k:'f',id,x,y:y+fs*.2,w:gw,h:gw/r});x+=gw+sl}y+=h+sl}y+=fs*.5;sub=true;return}if(s.blok){for(const l of s.urut)w+=jumlah(l);if(s.sumber)w+=jumlah(s.sumber);blok(s,w0);sub=true;return}w+=jumlah(s);
      if(s.startsWith('## ')){wi=w0;const f=fs*1.16;if(p&&y>top+1){if(y+f*4.6>bot)page();else y+=fs*.7}text(s.slice(3),{fs:f,font:a.tf,wt:600,lh:1.25,gap:fs*.3,w0});sub=true;return}if(a.kind==='diary'&&JAM.test(s)){if(p&&y>top+1)y+=fs*.35;wi=w0;room(fs*4.4);text(s,{w0,font:'bersih',fs:fs*.74,wt:600,lh:1.5,c:'ac'});sub=true;return}const awal=sub;sub=false;if(s==='//'){room(fs*1.5);p.it.push({k:'j',x:W/2,y:y+fs*.7});y+=fs*1.5}else if(ARAB.test(s)){y+=fs*.25;arab(s,w0);y+=fs*.35;sub=true}else text(s,{w0,ind:(i||o.lanjut)&&!o.nind&&!awal?fs*1.15:0,gap:o.gap,cap:o.cap&&!i,fs:o.fs})})};
    const rule=()=>{p.it.push({k:'g',x:MX,y:y+8*z,z});y+=44*z};
    const title=(t,s)=>{y=top+38*U;text(t||NOTITLE,{fs:86*z,font:a.tf,wt:600,lh:1.14,gap:8});if(s)text(s,{it:1,fs:fs*.95,gap:18,c:'s'});else y+=14;rule()};
    const S=a.secs,has=S.some(s=>(s.t||'').trim()||s.foto);
    if(!has&&a.kind!=='diary'){page();title(a.title,a.sub);text('Halamannya masih kosong. Ketuk Sunting untuk menulis.',{it:1,c:'s'});return done()}
    if(a.kind==='tulisan'){page();title(a.title,a.sub);let awal=true;S.forEach((s,i)=>{if(!s.t?.trim())return;sec=i;wi=0;if(s.h){if(!awal){if(y+fs*6>bot)page();else y+=fs*.9}text(s.h,{fs:fs*1.3,font:a.tf,wt:600,lh:1.22,gap:fs*.35})}else if(!awal)y+=fs*.7;body(s.t,{cap:awal&&!s.h});awal=false})}
    else if(a.kind==='diary'){if(!has){page();title(a.title,a.sub);text('Belum ada catatan. Ketuk Tulis hari ini.',{it:1,c:'s'});return done()}
      S.forEach((s,i)=>{if(!(s.t||'').trim()&&!s.foto)return;sec=i;wi=0;page();text(tgl(s.d,{weekday:'long'}),{font:a.tf,fs:74*z,wt:600,lh:1.15});text(tgl(s.d,{day:'numeric',month:'long',year:'numeric'}),{it:1,c:'s',gap:10});if(MOOD[s.m])p.it.push({k:'m',m:s.m,x:W-MX-104*z,y:top+8,z});rule();
        if(s.foto){const w=TW,h=Math.min(w/s.foto.a,H*.42);p.it.push({k:'f',id:s.foto.id,x:MX,y,w,h});y+=h+fs*.7}body(s.t)})}
    else if(a.kind==='bacaan'){S.forEach((s,i)=>{sec=i;wi=0;page();mulai[i]=pages.length-1;if(s.h){y=top+H*.05;text(s.h,{fs:(s.h.length>70?46:62)*z,font:a.tf,wt:600,lh:1.18,gap:10*z});rule()}body(s.t||'')});depan(S.filter(s=>s.h).length>1)}
    else{ // buku: bab dulu, lalu daftar isi yang nomornya sudah pasti
      S.forEach((s,i)=>{sec=i;wi=0;page();y=H*(a.fsx?.12:.17);text(`Bab ${(s.no??i)+1}`,{font:'bersih',fs:fs*.8,wt:700,c:'ac',gap:6});text(s.h||NOTITLE,{fs:80*z,font:a.tf,wt:600,lh:1.14,gap:10});rule();if(s.t?.trim())body(s.t,{cap:1});else text('Bab ini belum ditulis.',{it:1,c:'s'})});depan(true)}
    return done();
    function depan(isi){const list=S.map((s,i)=>[namaSec(a,i),mulai[i],i]),chap=pages;pages=[];p=null;sec=0;wi=0;page();p.bare=1;y=H*.26;text(a.title||NOTITLE,{al:'c',fs:(a.title.length>60?70:100)*z,font:a.tf,wt:600,lh:1.14,gap:18*z});if(a.sub)text(a.sub,{al:'c',it:1,c:'s'});p.it.push({k:'g',x:W/2-75*z,y:y+30*z,z});
      if(isi&&!a.tanpaIsi){const rh=fs*1.75,per=Math.max(1,Math.floor((bot-top-190*z)/rh)),np=Math.ceil(list.length/per),off=1+np;list.forEach(([t,k,ke],i)=>{if(i%per===0){page();text('Daftar isi',{fs:66*z,font:a.tf,wt:600,gap:6});rule()}const f=fontCss(bf,fs),n=String(k+off+1);mc.font=f;let q=t;while(mc.measureText(q).width>TW-130*z&&q.length>4)q=q.slice(0,-2);if(q!==t)q=q.trim()+'…';p.it.push({k:'i',ke,h:rh,z,t:q,n,f,x:MX,y:y+fs,w:mc.measureText(q).width,e:W-MX,nw:mc.measureText(n).width});y+=rh})}for(const q of pages)q.depan=1;const n=pages.length;for(let i=0;i<mulai.length;i++)if(mulai[i]!==undefined)mulai[i]+=n;pages=pages.concat(chap)}
    function done(){if(!pages.length){page();title(a.title,a.sub)}pages.forEach((q,i)=>q.n=i+1);return{pages,mulai}}}
  // halaman PDF asli: digambar dari berkasnya, bukan ditata ulang
  function asli(a){const mulai=a.secs.map(s=>s.pg||0),pages=[];let k=0;for(let i=0;i<a.jml;i++){while(k+1<mulai.length&&mulai[k+1]<=i)k++;pages.push({id:'h'+i,asli:i+1,sec:k,n:i+1,it:[]})}return{pages,mulai}}
  function draw(x,w,p,a,imgs){const W=a.lebar||1000,k=w/W,h=w*hOf(a),[bg,ink]=paperOf(a),ac=a.paper==='malam'?'#dba695':'#a8614f',soft=blend(ink,bg,.2);x.fillStyle=bg;x.fillRect(0,0,w,h);if(!a.polos)tile(x,grain,w,h);x.save();x.scale(k,k);x.textBaseline='alphabetic';x.textAlign='left';
    for(const o of p.it)if(o.k==='b'){x.fillStyle=a.paper==='malam'?'#ffffff0d':a.polos?'#f2f4f6':blend(bg,ac,.07);x.beginPath();x.roundRect(o.x,o.y,o.w,o.h,o.r);x.fill();x.fillStyle=ac;x.globalAlpha=.55;x.beginPath();x.roundRect(o.x,o.y+o.r,W*.004,o.h-o.r*2,W*.002);x.fill();x.globalAlpha=1}
    for(const o of p.it){x.fillStyle=o.c==='ac'?ac:o.c==='s'?soft:ink;
      if(o.k==='t'&&a.sorot&&o.s===a.sorot.i)for(const r of o.r)if(r.n>=a.sorot.w&&r.n<a.sorot.w+a.sorot.n){const q=+(r.f.match(/([\d.]+)px/)||[0,40])[1];x.save();x.fillStyle=a.paper==='malam'?'#e3cba240':'#e9c98a80';x.beginPath();x.roundRect(o.x+r.x-6,o.y-q*.86,r.w+12,q*1.18,8);x.fill();x.restore()}
      if(o.k==='t')for(const r of o.r){x.font=r.f;x.fillText(r.t,o.x+r.x,o.y)}
      else if(o.k==='a'){x.save();x.direction='rtl';x.textAlign='right';x.font=o.f;x.fillText(o.t,o.x,o.y);x.restore()}
      else if(o.k==='g'){const z=o.z||1;x.strokeStyle=ac;x.lineWidth=7*z;x.lineCap='round';x.beginPath();x.moveTo(o.x,o.y);x.bezierCurveTo(o.x+40*z,o.y-16*z,o.x+70*z,o.y+14*z,o.x+150*z,o.y-3*z);x.stroke()}
      else if(o.k==='j'){x.fillStyle=ac;for(const d of[-46,0,46]){x.beginPath();x.arc(o.x+d,o.y,6,0,7);x.fill()}}
      else if(o.k==='m'){x.save();x.translate(o.x,o.y);x.scale(4.3*(o.z||1),4.3*(o.z||1));x.strokeStyle=ac;x.lineWidth=1.5;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(MOOD[o.m][1]));x.restore()}
      else if(o.k==='f'){const b=imgs?.get(o.id);if(b){const z=Math.max(o.w/b.width,o.h/b.height);x.save();x.beginPath();x.roundRect(o.x,o.y,o.w,o.h,10);x.clip();x.drawImage(b,o.x+(o.w-b.width*z)/2,o.y+(o.h-b.height*z)/2,b.width*z,b.height*z);x.restore()}}
      else if(o.k==='i'){x.font=o.f;x.fillText(o.t,o.x,o.y);x.fillText(o.n,o.e-o.nw,o.y);x.strokeStyle=soft;x.lineWidth=3;x.lineCap='round';x.setLineDash([1,13]);x.beginPath();x.moveTo(o.x+o.w+18,o.y-5);x.lineTo(o.e-o.nw-18,o.y-5);x.stroke();x.setLineDash([])}}
    if(!p.bare&&!a.tanpaNomor){x.font=fontCss('bersih',a.fsx?a.fsx*.78:29);x.fillStyle=soft;x.textAlign='center';x.fillText(p.n,W/2,W*hOf(a)-58*W/1000)}x.restore();if(p.pita&&!a.bersih)pita(x,w)}
  // alamat sebuah halaman: bagian dan kata pertamanya, supaya tetap benar saat huruf atau ukuran diganti
  const jangkar=(v,i)=>{const p=v.pages[i];if(!p||p.depan)return{p:i};if(!v.asli)return{s:v.secs[p.sec].id,w:p.w};let t=null;v.secs.forEach(s=>(s.hl||[]).forEach(([w,g])=>{if(g<=i)t={s:s.id,w}}));return{h:i,...(t||{s:v.secs[p.sec]?.id,w:0})}};
  function tempat(v,t){const n=v.pages.length-1;if(typeof t==='number')return clamp(t,0,n);if(!t)return 0;if(v.asli&&t.h!==undefined)return clamp(t.h,0,n);if(!t.s)return clamp(t.p??t.h??0,0,n);const i=v.secs.findIndex(s=>s.id===t.s);if(i<0)return -1;
    if(v.asli){let g=v.secs[i].pg||0;for(const[w,q]of v.secs[i].hl||[])if(w<=t.w)g=q;return clamp(g,0,n)}let k=v.mulai[i]??-1;if(k<0){v.mulai.forEach((m,j)=>{if(j<i&&m!==undefined)k=m});return Math.max(0,k)}for(let j=k+1;j<=n&&v.pages[j].sec===i&&v.pages[j].w<=t.w;j++)k=j;return k}
  // bagian yang sedang tampil di halaman i
  const bagian=(v,i)=>{let k=-1;v.mulai.forEach((m,j)=>{if(m!==undefined&&m<=i)k=j});return k};
  return{draw,jangkar,tempat,bagian,async view(a){await useFonts([a.bf||'klasik',a.tf||'klasik','bersih'],ADA.test(a.title+a.sub)||a.secs.some(s=>ADA.test(s.t||'')||ADA.test(s.h||'')));return{...a,...build(a)}}}
})();
async function pageCanvas(p,a,w,o){if(p.asli)return o?.masih&&!o.masih()?mk(4,4):Pdf.halaman(a,p,w,o?.masih);const m=new Map;for(const f of p.it)if(f.k==='f')m.set(f.id,await Store[o?.hd?'bitmapHd':'bitmap'](f.id));const c=mk(w,w*hOf(a));Tata.draw(c.getContext('2d'),w,p,a,m);return c}
async function coverCanvas(a,w,c=mk(w,w*hOf(a)),hd){await useFonts([a.tf||'klasik'],ADA.test((a.title||'')+(a.sub||'')));const b=await Store[hd&&a.foto?'bitmapHd':'bitmap'](a.foto),h=Math.round(w*hOf(a));if(c.width!==w||c.height!==h){c.width=w;c.height=h}drawCover(c.getContext('2d'),w,a,b);return c}
