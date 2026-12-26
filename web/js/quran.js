/* Pemilih ayat: seluruh Al-Qur'an tersimpan di dalam aplikasi dan baru dibaca saat pertama kali dibuka.
   Teks Arab berasal dari Tanzil (tanzil.net) dan terjemahannya dari Kementerian Agama RI edisi 2019. Keduanya tidak diubah. */
const SURAH=(n=>n.split(';').map(s=>{const[a,b]=s.split('=');return[a,+b]}))("Al-Fatihah=7;Al-Baqarah=286;Ali 'Imran=200;An-Nisa'=176;Al-Ma'idah=120;Al-An'am=165;Al-A'raf=206;Al-Anfal=75;At-Taubah=129;Yunus=109;Hud=123;Yusuf=111;Ar-Ra'd=43;Ibrahim=52;Al-Hijr=99;An-Nahl=128;Al-Isra'=111;Al-Kahf=110;Maryam=98;Taha=135;Al-Anbiya'=112;Al-Hajj=78;Al-Mu'minun=118;An-Nur=64;Al-Furqan=77;Asy-Syu'ara'=227;An-Naml=93;Al-Qasas=88;Al-'Ankabut=69;Ar-Rum=60;Luqman=34;As-Sajdah=30;Al-Ahzab=73;Saba'=54;Fatir=45;Yasin=83;As-Saffat=182;Sad=88;Az-Zumar=75;Gafir=85;Fussilat=54;Asy-Syura=53;Az-Zukhruf=89;Ad-Dukhan=59;Al-Jasiyah=37;Al-Ahqaf=35;Muhammad=38;Al-Fath=29;Al-Hujurat=18;Qaf=45;Az-Zariyat=60;At-Tur=49;An-Najm=62;Al-Qamar=55;Ar-Rahman=78;Al-Waqi'ah=96;Al-Hadid=29;Al-Mujadalah=22;Al-Hasyr=24;Al-Mumtahanah=13;As-Saff=14;Al-Jumu'ah=11;Al-Munafiqun=11;At-Tagabun=18;At-Talaq=12;At-Tahrim=12;Al-Mulk=30;Al-Qalam=52;Al-Haqqah=52;Al-Ma'arij=44;Nuh=28;Al-Jinn=28;Al-Muzzammil=20;Al-Muddassir=56;Al-Qiyamah=40;Al-Insan=31;Al-Mursalat=50;An-Naba'=40;An-Nazi'at=46;'Abasa=42;At-Takwir=29;Al-Infitar=19;Al-Mutaffifin=36;Al-Insyiqaq=25;Al-Buruj=22;At-Tariq=17;Al-A'la=19;Al-Gasyiyah=26;Al-Fajr=30;Al-Balad=20;Asy-Syams=15;Al-Lail=21;Ad-Duha=11;Asy-Syarh=8;At-Tin=8;Al-'Alaq=19;Al-Qadr=5;Al-Bayyinah=8;Az-Zalzalah=8;Al-'Adiyat=11;Al-Qari'ah=11;At-Takasur=8;Al-'Asr=3;Al-Humazah=9;Al-Fil=5;Quraisy=4;Al-Ma'un=7;Al-Kausar=3;Al-Kafirun=6;An-Nasr=3;Al-Lahab=5;Al-Ikhlas=4;Al-Falaq=5;An-Nas=6");
// nomor ayat boleh berurutan atau berjauhan: "5", "5-6", "2,5-7"
const Nomor={urai(t,maks){const o=new Set();for(const k of String(t).replace(/\s/g,'').replace(/[–—]/g,'-').split(',')){const m=k.match(/^(\d{1,3})(?:-(\d{1,3}))?$/);if(!m)return null;const x=+m[1],y=+(m[2]||x);if(x<1||y<x||y>maks)return[];for(let n=x;n<=y;n++)o.add(n)}return[...o].sort((a,b)=>a-b)},
  rapat(L){const o=[];for(let i=0;i<L.length;i++){const x=L[i];while(L[i+1]===L[i]+1)i++;o.push(L[i]>x?`${x}-${L[i]}`:`${x}`)}return o.join(',')},tampil:t=>t.replace(/,/g,', ')};
const Quran=(()=>{const $=i=>document.getElementById(i),dlg=$('quran'),B=$('qB'),C=$('qC'),NO=$('qN');
  const AWAL=SURAH.reduce((o,[,n])=>(o.push(o.at(-1)+n),o),[0]),TOTAL=AWAL[114];
  let A,T,N,K,muatan=null,surah=-1,pilih=[],ujung=0,selesai=null,sendiri=null,langsung=false,jeda=0;
  // baris berbentuk surah|ayat|teks; urutannya diperiksa supaya ayat tidak pernah tertukar
  const urai=t=>{const o=[];let s=0,a=0;for(const l of t.split('\n')){if(!l||l[0]==='#')continue;const m=l.match(/^(\d+)\|(\d+)\|(.+?)\r?$/);if(!m)continue;if(++a>SURAH[s][1]){s++;a=1}if(+m[1]!==s+1||+m[2]!==a)throw Error('urutan ayat');o.push(m[3])}if(o.length!==TOTAL)throw Error('jumlah ayat');return o};
  const muat=()=>muatan??=Promise.all(['arab','terjemah'].map(n=>fetch(`quran/${n}.txt`).then(r=>{if(!r.ok)throw Error(r.status);return r.text()}))).then(([a,t])=>{A=urai(a);T=urai(t)}).catch(e=>{muatan=null;throw e});
  // basmalah di awal surah ditulis Tanzil menyatu dengan ayat 1; saat dikutip yang diambil hanya ayatnya
  const arab=(s,a)=>{let t=A[AWAL[s]+a-1];if(a===1&&s&&s!==8)t=t.split(' ').slice(4).join(' ');return t.replace(/۞\s*/g,'')},arti=(s,a)=>T[AWAL[s]+a-1];
  const angka=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),deret=(x,y)=>Array.from({length:y-x+1},(_,i)=>x+i),sebut=(s,L)=>`${SURAH[s][0]}: ${Nomor.tampil(Nomor.rapat(L))}`;
  function ambil(s,x,y){const L=Array.isArray(x)?x:deret(x,y),B=L.length>1;return{surah:s,ayat:Nomor.rapat(L),arab:L.map(n=>arab(s,n)+(B?` ﴿${angka(n)}﴾`:'')).join(' '),arti:L.map(n=>(B?`(${n}) `:'')+arti(s,n)).join(' ')}}

  /* ---- mencari ---- */
  // ejaan nama surah bermacam-macam; keduanya diratakan sebelum dibandingkan
  const rata=(t,utuh)=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(utuh?/^$/:/^(al|an|as|asy|ash|at|ath|ad|adh|ar|az|adz)[- ]+(?=.)/,'').replace(/[^a-z]/g,'').replace(/sy|sh|ts|sh/g,'s').replace(/dz|dh|zh/g,'z').replace(/th/g,'t').replace(/kh/g,'h').replace(/gh/g,'g').replace(/oo|o/g,'u').replace(/ee|e/g,'i').replace(/q/g,'k').replace(/y/g,'i').replace(/(.)\1+/g,'$1'),NAMA=SURAH.map(([n])=>rata(n)),PENUH=SURAH.map(([n])=>rata(n,true));
  const LAIN={insyirah:94,'alam nasyrah':94,'bani israil':17,"mu'min":40,'ha mim sajdah':41,dahr:76,masad:111,tabarak:67,baraah:9,'ya sin':36,'ali imron':3,imran:3,ankabut:29,'waqiah':56,zalzalah:99},ALIAS=Object.entries(LAIN).map(([k,v])=>[rata(k),v-1]);
  function cariSurah(t){const r=rata(t);if(r.length<2)return[];const u=rata(t,true),a=ALIAS.filter(([k])=>k.startsWith(r)||r.length>5&&r.endsWith(k)).map(x=>x[1]),b=NAMA.map((n,i)=>[n.startsWith(r)||PENUH[i].startsWith(u)||n.length>3&&(r.startsWith(n)||u.startsWith(PENUH[i]))?0:n.includes(r)&&r.length>2?1:9,i]).filter(x=>x[0]<9).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);const sama=b.filter(i=>NAMA[i]===r||PENUH[i]===u);return[...new Set([...sama,...a,...b])].slice(0,6)}
  function rujuk(q){q=q.replace(/[–—]/g,'-').trim();let m=q.match(/^(?:qs\.?\s*)?(\d{1,3})\s*[:.,\s]\s*(\d{1,3})(?:\s*-\s*(\d{1,3}))?$/i),s=-1;if(m)s=+m[1]-1;else if(/^ayat\s*kursi$/i.test(q)){return[1,255,255]}else{m=q.match(/^(?:qs\.?\s+|surah\s+|surat\s+)?(.*?[a-z'’].*?)[\s:,]+(?:ayat\s+)?(\d{1,3})(?:\s*-\s*(\d{1,3}))?$/i);if(m)s=cariSurah(m[1])[0]??-1}
    if(!m||!SURAH[s])return null;const n=SURAH[s][1],x=+m[2],y=Math.min(n,+(m[3]||x));return x<1||x>n||y<x?[s,0,0]:[s,x,y]}
  const biasa=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f‘’ʻ'“”"]/g,'').replace(/[^\p{L}\p{N}-]+/gu,' ').trim();
  // kerangka huruf Arab tanpa harakat dan huruf panjang, supaya tulisan biasa tetap menemukan rasm Utsmani
  const rangka=t=>t.replace(/ة/g,'ت').replace(/[^بتثجحخدذرزسشصضطظعغفقكلمنه]/g,'').replace(/ل+/g,'ل').replace(/ص/g,'س');
  function cariIsi(q){const o=[];if(ARAB.test(q)){const r=rangka(q);if(r.length<3)return o;K??=A.map((_,i)=>rangka(A[i]));K.forEach((k,i)=>k.includes(r)&&o.push(i));return o}
    const b=biasa(q),W=b.split(' ').filter(Boolean);if(b.length<3)return o;N??=T.map(t=>` ${biasa(t)} `);const utuh=[],lain=[];N.forEach((t,i)=>{if(t.includes(` ${b} `))utuh.push(i);else if(W.every(w=>t.includes(w)))lain.push(i)});return[...utuh,...lain]}
  const letak=i=>{let s=0;while(AWAL[s+1]<=i)s++;return[s,i-AWAL[s]+1]};
  // kata yang dicari diberi warna di dalam artinya
  function tanda(t,q){if(ARAB.test(q))return[t];const W=biasa(q).split(' ').filter(w=>w.length>1);if(!W.length)return[t];return t.split(/(\s+)/).map(k=>W.some(w=>biasa(k).includes(w))?el('mark',{},k):k)}

  /* ---- tampilan ---- */
  const kepala=(t,k)=>{$('qJ').textContent=t;$('qBack').hidden=!k},h=t=>el('h3',{},t),kosong=(...x)=>el('p',{className:'void'},...x);
  const barisSurah=i=>el('button',{className:'qs',onclick:()=>buka1(i)},el('i',{},String(i+1)),el('b',{},SURAH[i][0]),el('small',{},`${SURAH[i][1]} ayat`));
  // cuplikan ayat panjang di hasil cari, selalu berhenti di kata yang utuh
  const ringkas=t=>{let n=0;const W=t.split(' '),i=W.findIndex(w=>(n+=w.replace(/[^\u0621-\u064a\u0671]/g,'').length+1)>56);return i<0||W.length-i<3?t:W.slice(0,i).join(' ')+' …'};
  const barisAyat=(s,x,y,q='')=>{const b=el('button',{className:'qh',onclick:()=>buka1(s,deret(x,y))});b.append(el('b',{},sebut(s,deret(x,y))),el('p',{dir:'rtl',lang:'ar'},ringkas(arab(s,x))),el('span',{},...tanda(arti(s,x),q)));return b};
  const akhir=()=>(Prefs.ayatAkhir||[]).map(([s,x,y])=>[s,SURAH[s]&&Nomor.urai(y?`${x}-${y}`:x,SURAH[s][1])]).filter(([,p])=>p?.length);
  function utama(){$('qKe').hidden=true;surah=-1;pilih=[];bilah();kepala("Pilih ayat",false);C.hidden=false;const q=C.value.trim();if(q)return hasil(q);const L=akhir();
    B.replaceChildren(...(L.length?[h('Terakhir dipakai'),el('div',{className:'qchip'},...L.map(([s,p])=>el('button',{className:'fchip',onclick:()=>buka1(s,p)},sebut(s,p))))]:[]),h('Semua surah'),el('div',{className:'qd'},...SURAH.map((_,i)=>barisSurah(i))),el('button',{className:'li',id:'qSendiri',onclick:()=>{const f=sendiri;selesai=null;dlg.close();f?.()}},Icon('tulis'),el('span',{},'Tulis sendiri')),el('p',{className:'note'},'Teks Arab dari Tanzil. Terjemahan Kementerian Agama RI edisi 2019.'));$('qSendiri').hidden=!sendiri;B.scrollTop=0}
  function hasil(q){const r=rujuk(q),S=r?[]:cariSurah(q),I=r?[]:cariIsi(q),o=[];if(r)o.push(r[1]?barisAyat(...r):kosong(`${SURAH[r[0]][0]} hanya sampai ayat ${SURAH[r[0]][1]}.`),el('div',{className:'qd'},barisSurah(r[0])));if(S.length)o.push(el('div',{className:'qd'},...S.map(barisSurah)));
    if(I.length){let n=0;const w=el('div',{className:'qr'}),lagi=el('button',{className:'cta alt',onclick:()=>tambah()}),tambah=()=>{w.append(...I.slice(n,n+=30).map(i=>{const[s,a]=letak(i);return barisAyat(s,a,a,q)}));lagi.textContent=`Tampilkan lagi, sisa ${I.length-n}`;lagi.hidden=n>=I.length};tambah();o.push(h(`${I.length.toLocaleString('id-ID')} ayat`),w,lagi)}
    if(!o.length)o.push(kosong(q.length<3?'Ketik sedikitnya tiga huruf.':`Tidak ada ayat atau surah dengan "${q}". Coba kata lain, atau tulis nomornya seperti 94:5.`));B.replaceChildren(...o);B.scrollTop=0}
  function buka1(s,p){surah=s;pilih=p?[...p]:[];ujung=0;C.blur();kepala(SURAH[s][0],!langsung);C.hidden=true;NO.value='';batas();$('qKe').hidden=SURAH[s][1]<10;
    B.replaceChildren(el('p',{className:'note',id:'qPetunjuk'},'Ketuk ayat yang mau dikutip, boleh lebih dari satu.'),...Array.from({length:SURAH[s][1]},(_,i)=>{const n=i+1,b=el('button',{className:'qa',onclick:()=>ketuk(n)});b.append(el('i',{},String(n)),el('p',{dir:'rtl',lang:'ar'},arab(s,n)),el('span',{},arti(s,n)));return b}));warnai();bilah();B.scrollTop=0;
    if(p?.length)menuju(p[0])}
  // tinggi ayat yang belum tergambar masih perkiraan, jadi letaknya dirapikan beberapa kali
  function menuju(n){const e=B.children[n];let k=0;const ke=()=>{if(!e?.isConnected)return;B.scrollTop+=e.getBoundingClientRect().top-B.getBoundingClientRect().top-14;if(++k<6)requestAnimationFrame(ke)};ke()}
  // kolom nomor: daftar langsung pindah selagi diketik
  function batas(){const n=+NO.value,m=SURAH[surah][1],ada=n>=1&&n<=m,x=!!NO.value&&!ada;$('qMaks').textContent=x?`Hanya ada ayat 1 sampai ${m}`:`dari ${m}`;$('qKe').classList.toggle('luar',x);B.querySelector('.tuju')?.classList.remove('tuju');if(!ada)return 0;B.children[n]?.classList.add('tuju');return n}
  NO.oninput=()=>{const v=NO.value.replace(/\D/g,'');if(v!==NO.value)NO.value=v;const n=batas();if(n)menuju(n)};
  NO.onclick=()=>NO.select();NO.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const n=batas();if(!n)return;if(!pilih.includes(n))ketuk(n);NO.blur();menuju(n)};
  // tiap ketukan menambah atau melepas satu ayat
  function ketuk(n){const ada=pilih.includes(n);pilih=ada?pilih.filter(x=>x!==n):[...pilih,n].sort((a,b)=>a-b);ujung=ada?0:n;Book.buzz(6);warnai();bilah()}
  // jarak kosong antara ayat yang baru diketuk dan pilihan terdekatnya, untuk diambil sekaligus
  function jarak(){const i=pilih.indexOf(ujung);if(i<0)return null;const a=pilih[i-1],b=pilih[i+1];return a&&ujung-a>1?[a+1,ujung-1]:!a&&b-ujung>1?[ujung+1,b-1]:null}
  function warnai(){const P=new Set(pilih);for(let n=1;n<=SURAH[surah][1];n++){const e=B.children[n],v=P.has(n);if(e.getAttribute('aria-pressed')!==String(v))e.setAttribute('aria-pressed',v)}}
  function bilah(){$('qBar').hidden=!pilih.length;if(!pilih.length)return;$('qP').textContent=`Ayat ${Nomor.tampil(Nomor.rapat(pilih))}`;const j=jarak(),t=$('qLagi');t.hidden=pilih.length<2;t.textContent=j?`Ambil juga ${Nomor.rapat(deret(...j))}`:'Kosongkan';t.classList.toggle('isi',!!j);t.onclick=()=>{pilih=j?[...pilih,...deret(...j)].sort((a,b)=>a-b):[];ujung=0;Book.buzz(6);warnai();bilah()};$('qIsi').replaceChildren(Seg('qi',{dua:'Arab dan arti',arab:'Arab saja',arti:'Arti saja'},Prefs.ayatIsi||'dua',k=>{Prefs.ayatIsi=k;Prefs.save()}))}
  $('qOk').onclick=()=>{if(!pilih.length||!selesai)return;const r=ambil(surah,pilih),k=Prefs.ayatIsi||'dua',f=selesai;if(k==='arab')r.arti='';if(k==='arti')r.arab='';selesai=null;Prefs.ayatAkhir=[[surah,r.ayat],...akhir().map(([s,p])=>[s,Nomor.rapat(p)]).filter(z=>String(z)!==String([surah,r.ayat]))].slice(0,8);Prefs.save();dlg.close();f(r)};
  $('qBack').onclick=()=>back();C.oninput=()=>{clearTimeout(jeda);jeda=setTimeout(()=>{if(dlg.open&&surah<0&&A)utama()},120)};C.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();C.blur()}};
  dlg.addEventListener('close',()=>{if(!dlg.open){B.replaceChildren();selesai=null}});
  function back(){if(surah<0||langsung)return false;utama();return true}
  // di = {surah,ayat} untuk langsung membuka tempatnya; f menerima {surah,ayat,arab,arti}; g membuka isian tangan
  async function buka(di,f,g){selesai=f;sendiri=g||null;langsung=false;surah=-1;pilih=[];$('qKe').hidden=true;C.value='';C.hidden=false;bilah();kepala('Pilih ayat',false);B.replaceChildren(kosong("Membuka Al-Qur'an"));useFonts([],true);dlg.showModal();
    try{await muat()}catch(e){console.error(e);if(dlg.open)B.replaceChildren(kosong("Teks Al-Qur'an belum bisa dibuka. Tutup lalu coba lagi."),...(g?[el('button',{className:'cta alt',onclick:()=>{selesai=null;dlg.close();g()}},'Tulis sendiri')]:[]));return}
    if(!dlg.open||selesai!==f)return;if(di?.surah>=0)buka1(di.surah,Nomor.urai(di.ayat||'',SURAH[di.surah][1]));else utama()}
  return{buka,back,muat,ambil,rujuk,cariSurah,cariIsi:q=>cariIsi(q).map(letak)}})();
