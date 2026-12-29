# Uji di Android sungguhan: dijalankan di GitHub Actions dengan emulator.
import json,subprocess,time,re,os,urllib.request,websocket
def sh(c,t=60):
    try: return subprocess.run(c,shell=True,capture_output=True,text=True,timeout=t).stdout.strip()
    except subprocess.TimeoutExpired: return ''
os.makedirs('hasil',exist_ok=True);LOG=open('hasil/log.txt','w');gagal=0
def say(*a): t=' '.join(str(x) for x in a);print(t,flush=True);LOG.write(t+'\n');LOG.flush()
def cek(n,ok,*a):
    global gagal;gagal+=not ok;say('OK   ' if ok else 'GAGAL',n,*a)
def shot(n): sh(f'adb exec-out screencap -p > hasil/{n}.png');sh(f'convert hasil/{n}.png -resize 400x -quality 88 hasil/{n}.jpg && rm hasil/{n}.png')
P='id.larik.app'
def buka():
    sh(f'adb shell am start -n {P}/.MainActivity')
def sambung():
    global ws,N
    for _ in range(60):
        s=re.findall(r'webview_devtools_remote_\d+',sh('adb shell cat /proc/net/unix'))
        if s: break
        time.sleep(1)
    sh('adb forward --remove-all');sh('adb forward tcp:9222 localabstract:'+s[-1]);time.sleep(2)
    pg=[p for p in json.load(urllib.request.urlopen('http://localhost:9222/json')) if 'index.html' in p['url']][0]
    ws=websocket.create_connection(pg['webSocketDebuggerUrl'],timeout=200,suppress_origin=True);N=0
def js(e):
    global N;N+=1;ws.send(json.dumps(dict(id=N,method='Runtime.evaluate',params=dict(expression=e,awaitPromise=True,returnByValue=True,userGesture=True))))
    while True:
        m=json.loads(ws.recv())
        if m.get('id')==N:
            r=m['result'];return 'GALAT '+json.dumps(r['exceptionDetails'])[:600] if 'exceptionDetails' in r else r['result'].get('value')
def wait(e,t=60):
    for _ in range(t*2):
        if js(e) is True: return True
        time.sleep(.5)
    say('HABIS WAKTU',e);return False
klik=lambda s:js(f"document.querySelector({json.dumps(s)}).click()")
kembali=lambda:(sh('adb shell input keyevent 4'),time.sleep(1.2))
sh('adb shell settings put global hide_error_dialogs 1');time.sleep(20);sh('adb logcat -c');subprocess.Popen('adb logcat -v time *:I > hasil/logcat.txt',shell=True)
buka();shot('00-mulai');shot('00-mulai2');shot('00-mulai3');sambung()
try:
  cek('APK tanpa izin internet','android.permission.INTERNET' not in sh(f'adb shell dumpsys package {P}'))
  cek('halaman siap tanpa internet',wait("typeof App!=='undefined'&&App.siap"))
  js("window.GAL=[];addEventListener('error',e=>GAL.push(e.message));addEventListener('unhandledrejection',e=>GAL.push(String(e.reason)));0")
  say(js('navigator.userAgent'));time.sleep(1);shot('01-kenal')
  wait("document.getElementById('intro').open");time.sleep(1)
  for _ in range(3): klik('#iGo');time.sleep(.7)
  time.sleep(1);shot('02-rak');cek('jarak bilah status',js("parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))>10"));cek('huruf dari dalam APK',js("document.fonts.check('16px Lora')&&document.fonts.check('16px \"DM Sans\"')"))
  for i in range(4):
    klik('#hero .cov');wait("App.mode==='baca'&&!Book.busy");js("window.BJ=0;if(!window.B0){window.B0=Bunyi.jatuh;Bunyi.jatuh=(k,x)=>{BJ++;B0(k,x)}}0");J=js('Book.can(1)');js('Book.go(1)');time.sleep(1);wait('!Book.busy');cek('bunyi halaman sekali per balikan',js('BJ')==(J!='pan'),J,js('[BJ,Bunyi.jeda]'))
    if not i: shot('03-baca')
    kembali();wait("App.mode==='rak'")
  cek('buka tutup 4x lewat tombol kembali',js("App.mode==='rak'"))
  klik('#hero .cov');wait("App.mode==='baca'&&!Book.busy");js("window.FR=[];(()=>{let l=performance.now();const f=t=>{if(Book.busy)FR.push(Math.round(t-l));l=t;requestAnimationFrame(f)};requestAnimationFrame(f)})()")
  X,Y=map(int,js("Math.round(innerWidth*devicePixelRatio)+' '+Math.round(innerHeight*devicePixelRatio)").split());js('Book.jump(0)');time.sleep(2);wait('!Book.busy');a=js('Book.page')
  for _ in range(2): sh(f'adb shell input swipe {int(X*.85)} {int(Y*.5)} {int(X*.2)} {int(Y*.47)} 250');wait('!Book.busy',10)
  cek('geser membalik halaman',js('Book.page')>a,a,'->',js('Book.page'),'jeda bingkai tengah',js("FR.sort((a,b)=>a-b)[FR.length>>1]"),'ms');kembali();wait("App.mode==='rak'")
  klik('#new');time.sleep(.8);klik('#jn-tulisan');time.sleep(1.5);shot('04-lembar')
  r=js("(r=>Math.round((r.left+60)*devicePixelRatio)+' '+Math.round((r.top+12)*devicePixelRatio))(document.querySelector('.ar').getBoundingClientRect())").split();sh(f'adb shell input tap {r[0]} {r[1]}');time.sleep(2);sh("adb shell input text 'Kalimat%spertama%sdari%spapan%sketik'");time.sleep(1.5);shot('05-ketik')
  cek('papan ketik menulis',js("document.querySelector('.ar').value")=='Kalimat pertama dari papan ketik',js("document.querySelector('.ar').value"));cek('bilah alat di atas papan ketik',js("document.documentElement.classList.contains('kb')&&document.getElementById('eBar').getBoundingClientRect().bottom<=visualViewport.height+1"),js("document.getElementById('eBar').getBoundingClientRect().bottom+' '+visualViewport.height"))
  sh('adb shell input keyevent 4');time.sleep(1.5);shot('06-meja')
  # aplikasi dimatikan paksa: tulisan harus tetap ada
  sh(f'adb shell am force-stop {P}');time.sleep(1);buka();time.sleep(3);sambung();wait("typeof App!=='undefined'&&App.siap")
  cek('tulisan selamat setelah dimatikan paksa',js("App.list().some(a=>a.secs[0].t==='Kalimat pertama dari papan ketik')"));cek('draf menjadi tulisan bersampul',js("(a=>!a.draf&&a.title)(App.list().find(a=>a.secs[0].t==='Kalimat pertama dari papan ketik'))")=='Kalimat pertama dari papan ketik');time.sleep(2);cek('sampul langsung dari simpanan',js("Store.all('sampul').then(l=>l.length>=5)"))
  js("(async()=>{const a=App.list().find(a=>a.secs[0].t==='Kalimat pertama dari papan ketik');a.title='Uji di Android';await Store.put('karya',a)})()")
  # tulis, selesai, sampul, rak
  klik('#new');time.sleep(.6);klik('#jn-buku');time.sleep(1.2);js("(e=>{e.value='Bab satu';e.dispatchEvent(new Event('input'))})(document.querySelector('.jb'));(e=>{e.value='Isi bab satu.';e.dispatchEvent(new Event('input'))})(document.querySelector('.ar'))")
  klik('#eTambah');time.sleep(.6);js("(e=>{e.value='Bab dua';e.dispatchEvent(new Event('input'))})(document.querySelector('.jb'))");klik('#kePeta');time.sleep(1.5)
  if js("document.documentElement.classList.contains('kb')"): kembali()
  p=js("(r=>[r.left+r.width/2,r.top+r.height/2,r.height].map(v=>Math.round(v*devicePixelRatio)).join(' '))(document.querySelectorAll('.peg')[1].getBoundingClientRect())").split();sh(f'adb shell input draganddrop {p[0]} {p[1]} {p[0]} {int(p[1])-int(int(p[2])*1.6)} 1500');time.sleep(1);shot('20-bab');cek('bab diseret dengan jari',js("[...document.querySelectorAll('.bi strong')].map(b=>b.textContent).join()")=='Bab dua,Bab satu',js("[...document.querySelectorAll('.bi strong')].map(b=>b.textContent).join()"))
  klik('#bDone');cek('sampul muncul setelah selesai',wait("App.mode==='jadi'",20));time.sleep(1.5);shot('21-jadi');n=js('App.list().length');js("for(let i=0;i<5;i++)document.getElementById('jOk').click()");cek('ketuk lima kali tetap satu',wait("App.mode==='rak'",20) and js('App.list().length')==n)
  js("window.GAL=[];addEventListener('error',e=>GAL.push(e.message));addEventListener('unhandledrejection',e=>GAL.push(String(e.reason)));0")
  js("App.open(App.list().find(a=>a.title.startsWith('Sambutan')))");wait("App.mode==='baca'&&!Book.busy");klik('#rMenu');time.sleep(.3);klik('#rm-mimbar');time.sleep(.8);klik('#mPlay');time.sleep(3);shot('07-mimbar');cek('teks mimbar berjalan',js("document.getElementById('mBody').scrollTop>5"));kembali()
  time.sleep(.6);klik('#rMenu');time.sleep(.3);klik('#rm-bagi');wait("document.getElementById('out').open");klik('#ek-pdf');time.sleep(3);shot('08-atur');klik('#eGo');cek('PDF tersimpan',wait("document.getElementById('toast').innerText.includes('Download/Larik')",60),sh('adb shell ls -l /sdcard/Download/Larik'));time.sleep(1);shot('08-pdf')
  kembali();cek('kembali ke daftar bagikan',js("!!document.getElementById('ek-arsip')"));klik('#ek-arsip');time.sleep(4);kembali();time.sleep(.5);kembali();wait("App.mode==='rak'")
  # berkas .larik dari luar
  sh('adb shell "cat /sdcard/Download/Larik/*.larik" > hasil/kirim.larik');say('berkas larik',os.path.getsize('hasil/kirim.larik'))
  u=re.search(r'_id=(\d+)[^\n]*\.larik',sh('adb shell "content query --uri content://media/external/downloads --projection _id:_display_name"'))
  n=js('App.list().length');js("App.list().filter(a=>a.title.startsWith('Sambutan')).forEach(a=>Store.del('karya',a.id));0");sh(f'adb shell am force-stop {P}');time.sleep(1)
  if u: say(sh(f'adb shell am start -a android.intent.action.VIEW -t application/octet-stream -d content://media/external/downloads/{u.group(1)} --grant-read-uri-permission -n {P}/.MainActivity')[:160])
  time.sleep(4);sambung();wait("typeof App!=='undefined'&&App.siap");time.sleep(2);cek('berkas .larik masuk ke rak',js('App.list().length')==n,js('App.list().length'),n);shot('09-kiriman')
  # impor PDF: berkas dibuat oleh aplikasi sendiri, lalu dibuka dari luar seperti dari WhatsApp
  u=re.search(r'_id=(\d+)[^\n]*\.pdf',sh('adb shell "content query --uri content://media/external/downloads --projection _id:_display_name"'));n=js('App.list().length')
  if u: say(sh(f'adb shell am start -a android.intent.action.VIEW -t application/pdf -d content://media/external/downloads/{u.group(1)} --grant-read-uri-permission -n {P}/.MainActivity')[:160])
  cek('PDF dari luar terbuka untuk dibaca',wait("App.mode==='baca'&&!Book.busy&&App.list().some(a=>a.kind==='bacaan')",60),js("JSON.stringify((a=>a&&[a.title,a.asal,a.jml,a.teks,wordsOf(a)])(App.list().find(a=>a.kind==='bacaan')))"));time.sleep(1);shot('11-bacaan')
  klik('#rEdit');time.sleep(.6);klik('#set-halaman-asli');time.sleep(3);kembali();cek('halaman PDF asli tergambar',wait("App.mode==='baca'&&!Book.busy&&App.list().find(a=>a.kind==='bacaan').asli",20));time.sleep(1);shot('12-asli')
  klik('#rPita');time.sleep(1);klik('#count');time.sleep(.8);shot('13-arah');js("document.getElementById('aN').value='3'");klik('#aGo');cek('lompat ke halaman 3',wait('Book.page===2&&!Book.busy',12),js('Book.page'));kembali();wait("App.mode==='rak'")
  cek('pita tersimpan',js("App.list().find(a=>a.kind==='bacaan').tanda.length")==1)
  docx=js("(async()=>{const a=App.list().find(a=>a.title.startsWith('Sambutan'))||App.list()[0],b=await Share.docx(a),r=await Impor.dari(new File([b],'coba.docx'),{step(){}});return [a.title===r.judul,r.secs.length]})()");cek('Word ditulis dan dibaca ulang',bool(docx) and docx[0] is True,docx)
  for g in('jejer','punggung','daftar'): js(f"document.getElementById('gaya').click()");time.sleep(.4);js("[...document.querySelectorAll('#menu .mi')][%d].click()"%{'jejer':1,'punggung':2,'daftar':3}[g]);time.sleep(1);shot('14-'+g)
  klik('.br .dots');time.sleep(.4);js("[...document.querySelectorAll('#menu button')].find(b=>b.textContent==='Info').click()");time.sleep(1);cek('info tampil',js("document.getElementById('info').open&&document.querySelectorAll('#infB dt').length>5"));shot('15-info');kembali()
  # laci ide: teks dari aplikasi lain dan pintasan ikon
  sh(f"adb shell \"am start -a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT 'Ide dari luar' -n {P}/.MainActivity\"");time.sleep(2);cek('teks kiriman masuk laci',js("Ide.semua.some(i=>i.t==='Ide dari luar')"));sh(f'adb shell am start -a id.larik.app.IDE -n {P}/.MainActivity');cek('pintasan membuka laci',wait("document.getElementById('laci').open",8));time.sleep(4);cek('laci tidak tertutup papan ketik',js("document.documentElement.classList.contains('kb')&&document.getElementById('iSimpan').getBoundingClientRect().bottom<=innerHeight"),js("innerHeight+' '+JSON.stringify(document.getElementById('laci').getBoundingClientRect())"));shot('16-laci')
  for _ in range(3):
    if js("document.getElementById('laci').open"): kembali()
  # pemilih ayat: teks dimuat dari dalam APK
  js("window.AY=null;Quran.buka(null,r=>AY=r);0");cek('daftar surah tampil',wait("document.querySelectorAll('#qB .qs').length===114",20))
  js("(e=>{e.value='94:5-6';e.dispatchEvent(new Event('input'))})(document.getElementById('qC'))");cek('cari nomor ayat',wait("!!document.querySelector('#qB .qh')",10));klik('#qB .qh');time.sleep(1.2);shot('26-ayat');js("for(let i=0;i<5;i++)document.getElementById('qOk').click()")
  cek('ayat terambil',wait("AY&&AY.arab.includes('ٱلْعُسْرِ')&&AY.arti.includes('(6)')",5),js("JSON.stringify(AY)"));cek('pemilih tertutup',not js("document.getElementById('quran').open"))
  js("Quran.buka({surah:2},r=>AY=r);0");time.sleep(1.5);js("(e=>{e.value='159';e.dispatchEvent(new Event('input'))})(document.getElementById('qN'))");time.sleep(1);cek('langsung ke nomor ayat',js("(q=>Math.abs(q.children[159].getBoundingClientRect().top-q.getBoundingClientRect().top)<40)(document.getElementById('qB'))"));js("document.querySelectorAll('.qa')[158].click();document.querySelectorAll('.qa')[162].click();document.getElementById('qLagi').click();document.querySelectorAll('.qa')[159].click()");cek('beberapa ayat terpilih',js("document.getElementById('qP').textContent")=='Ayat 159, 161-163',js("document.getElementById('qP').textContent"));time.sleep(.8);shot('27-nomor');js("document.getElementById('quran').close()")
  js("Quran.buka(null,r=>AY=r);0");time.sleep(1);kembali();cek('kembali menutup pemilih',not js("document.getElementById('quran').open"))
  # ayat dan diary tersandi
  js("(async()=>{const a=App.list().find(a=>a.title==='Uji di Android');a.secs[0].t='Pembuka.\\n[Ayat]\\nفَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا\\nMaka sesungguhnya bersama kesulitan ada kemudahan.\\n(QS Asy-Syarh: 5)\\n[/Ayat]\\nPenutup.';await Store.put('karya',await Kunci.simpan(a));App.open(a)})()");wait("App.mode==='baca'&&!Book.busy");time.sleep(1);cek('huruf Arab dari dalam APK',js("document.fonts.check('20px \"Larik Arab\"')"));shot('17-ayat');kembali();wait("App.mode==='rak'")
  D="App.list().find(a=>a.kind==='diary')"
  js(f"App.tulis({D})");wait("App.mode==='tulis'");time.sleep(1);shot('22-diary')
  klik('#kePeta');time.sleep(1);cek('kalender diary',js("document.getElementById('kal').open&&document.querySelectorAll('.hr.ada').length>0"));shot('23-kalender');kembali();cek('kembali menutup kalender dulu',js("!document.getElementById('kal').open&&App.mode==='tulis'"))
  # dua foto dipilih sekaligus dari pemilih foto Android, masuk ke tempat kursor
  for k in 'ab': sh(f'adb shell "screencap -p /sdcard/Download/{k}.tmp && mv /sdcard/Download/{k}.tmp /sdcard/Pictures/{k}.png"');time.sleep(1.2) # dipindah setelah utuh, supaya ukurannya tercatat benar
  sh('adb shell content call --uri content://media --method scan_volume --arg external_primary');time.sleep(2)
  def layar(): sh('adb shell uiautomator dump /sdcard/u.xml',25);return [(t,d,c,*map(int,re.findall(r'\d+',b))) for t,c,d,b in re.findall(r'<node [^>]*?text="([^"]*)"[^>]*?class="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?bounds="([^"]*)"',sh('adb shell cat /sdcard/u.xml'))]
  tap=lambda n:(sh(f'adb shell input tap {(n[3]+n[5])//2} {(n[4]+n[6])//2}'),time.sleep(1.2))
  js("(t=>{t.focus();t.value='Atas bawah';t.dispatchEvent(new Event('input'));t.selectionStart=t.selectionEnd=5})(document.querySelector('.ar'))");klik('#kFoto');time.sleep(4);shot('24-pemilih')
  js("window.GF=[];window.FF=[];document.getElementById('files').addEventListener('change',e=>FF.push(...[...e.target.files].map(f=>[f.name,f.size,f.lastModified])),true);if(!window.C0){window.C0=createImageBitmap;window.createImageBitmap=(f,...z)=>C0(f,...z).catch(async e=>{GF.push([e.name,e.message,f.size,await f.arrayBuffer().then(b=>b.byteLength,x=>x.name)]);throw e})}0")
  js("Prefs.foto='hd';0")
  U=layar();F=[n for n in U if re.search(r'Photo taken|Media item|Foto',n[1])][:2]
  for n in F: tap(n)
  A=[n for n in layar() if re.match(r'(Add|Done|Select|Tambah|Selesai)',n[0])]
  if A: tap(A[-1])
  cek('dua foto masuk di kursor',wait("document.querySelectorAll('.gbr').length===2",15),js(f"(s=>s&&s.t.replace(/gambar:\\w+/g,'g'))({D}.secs.find(s=>s.d===hari()))"),'' if len(F)==2 and A else [n[:2] for n in U if n[0] or n[1]][:25],js('JSON.stringify(GF)'),sh('adb shell ls -l /sdcard/Pictures'));say('waktu berkas',js('JSON.stringify(FF)'),sh('adb shell stat -c "%n_%y" /sdcard/Pictures/a.png /sdcard/Pictures/b.png').replace('\n',' '));time.sleep(1);shot('25-foto')
  cek('foto HD menyimpan aslinya',js("Store.all('foto').then(l=>l.filter(f=>f.asli&&f.asli.size>0).length)")==2,js("Store.all('foto').then(l=>JSON.stringify(l.map(f=>[f.w,f.h,f.asli&&f.asli.size])))"))
  T0=js(f"{D}.secs.find(s=>s.d===hari()).t");klik('.gbr');time.sleep(.5);js("[...document.querySelectorAll('#menu .mi')].find(b=>b.textContent.includes('Potong')).click()");wait("document.getElementById('potong').open",10);time.sleep(1);js("[...document.querySelectorAll('#poR button')].find(b=>b.textContent.replace(/ /g,'')==='1:1').click()");time.sleep(.8);shot('29-potong');klik('#poOk')
  cek('foto terpotong',wait(f"/:1\\.000\\]\\]/.test({D}.secs.find(s=>s.d===hari()).t)",15) and js("document.querySelectorAll('.gbr').length")==2,T0,js(f"{D}.secs.find(s=>s.d===hari()).t"));time.sleep(1)
  A="[...document.querySelectorAll('.ar')].at(-1)";js(f"(t=>{{t.focus();t.selectionStart=t.selectionEnd=t.value.length}})({A})");time.sleep(1.5);klik('#kJam');time.sleep(.8);cek('jam masuk di awal paragraf',js(f"/(^|\\n)\\d\\d\\.\\d\\d\\n$/.test({A}.value)"),js(f"{A}.value.slice(-12)"));shot('28-jam')
  # 0x4000 = TYPE_TEXT_FLAG_CAP_SENTENCES
  T=re.findall(r'inputType=0x([0-9a-f]+)',sh('adb shell dumpsys input_method'));cek('papan ketik diminta memakai kapital awal kalimat',any(int(x,16)&0x4000 for x in T),T[:4]);klik('#eUndo');time.sleep(.6);cek('jam bisa diurungkan',not js(f"/\\d\\d\\.\\d\\d\\n$/.test({A}.value)"));js("document.activeElement.blur()");time.sleep(.8)
  if js("!document.hasFocus()"): kembali()
  klik('#eDone');wait("App.mode==='baca'&&!Book.busy");time.sleep(1)
  R0=js("[Book.rect.left,Book.rect.top,Book.rect.width,Book.page]");klik('#zBuka');time.sleep(1.5);klik('#zBesar');time.sleep(1.5);R1=js("[Book.rect.left,Book.rect.top,Book.rect.width,Book.page]")
  W,H=map(int,re.findall(r'(\d+)x(\d+)',sh('adb shell wm size'))[-1]);sh(f'adb shell input swipe {W*8//10} {H//2} {W*3//10} {H*4//10} 250');time.sleep(2);R2=js("[Book.rect.left,Book.rect.top,Book.rect.width,Book.page]")
  cek('diperbesar, usapan menggeser kertas',R1[2]>R0[2]*1.4 and R2[3]==R0[3] and R2[0]<R1[0]-20,R0,R1,R2);shot('30-perbesar');kembali();time.sleep(.8);cek('kembali menutup perbesaran dulu',js("App.mode==='baca'&&document.getElementById('zBar').hidden"));kembali();wait("App.mode==='rak'")
  js(f"Gembok.buat({D},()=>0)");time.sleep(1);shot('18-kunci')
  def pin(k):
    for x in k: js(f"[...document.querySelectorAll('#lPad button')].find(b=>b.textContent==='{x}').click()");time.sleep(.05)
    time.sleep(.5)
  pin('428159');pin('428159');klik('#lOk');time.sleep(.5);shot('19-kode');klik('#lOk');cek('diary disandikan',wait("!document.getElementById('lock').open",20));time.sleep(1.5)
  cek('isi diary tidak tersimpan terbuka',js(f"Store.get('karya',{D}.id).then(r=>r.secs.length===0&&!!r.isi&&{D}.secs.length===0)"))
  sh(f'adb shell am force-stop {P}');time.sleep(1);buka();time.sleep(3);sambung();wait("typeof App!=='undefined'&&App.siap");js("window.GAL=[];addEventListener('error',e=>GAL.push(e.message));addEventListener('unhandledrejection',e=>GAL.push(String(e.reason)));0")
  js(f"void App.open({D})");time.sleep(1);js("window.T=performance.now();0");pin('428159');cek('diary terbuka dengan PIN',wait("App.mode==='baca'",20),js("Math.round(performance.now()-T)"),'ms');wait('!Book.busy');tirai=lambda:any('SECURE' in x for x in re.findall(r'(?m)^\s*(?:mAttrs=|fl=).*',sh(f'adb shell dumpsys window windows | grep -A12 "{P}/{P}.MainActivity"')))
  cek('isi diary tertutup dari tangkapan layar',tirai(),sh(f'adb shell dumpsys window windows | grep -A12 "{P}/{P}.MainActivity" | grep fl=')[:300]);kembali();wait("App.mode==='rak'");time.sleep(1.5);cek('tirai lepas setelah diary ditutup',not tirai())
  klik('.brand button');time.sleep(.8);cek('versi tampil',js("document.getElementById('versi').open&&document.getElementById('vN').textContent"));shot('31-versi');kembali();cek('kembali menutup versi',not js("document.getElementById('versi').open"))
  # tulisan dari versi 0.5.0: narasi dan naskah menjadi Tulisan tanpa kehilangan isi
  js("(async()=>{const o={sub:'',cloth:1,motif:'kursi',desain:'medali',tf:'klasik',bf:'klasik',fs:'sedang',paper:'putih',foto:null,made:1,at:1,last:0,ord:9};await Store.put('karya',{...o,id:'l1',kind:'narasi',title:'Lama satu',secs:[{id:'a',h:'Adegan',t:'Isi lama satu'}]});await Store.put('karya',{...o,id:'l2',kind:'naskah',title:'Lama dua',secs:[{id:'b',h:'Pembuka',t:'Isi lama dua'}]})})()")
  sh(f'adb shell am force-stop {P}');time.sleep(1);buka();time.sleep(3);sambung();wait("typeof App!=='undefined'&&App.siap");cek('tulisan versi lama utuh',js("App.list().filter(a=>a.title.startsWith('Lama')&&a.kind==='tulisan').map(a=>a.secs[0].t).sort().join()")=='Isi lama dua,Isi lama satu')
  js("window.GAL=[];addEventListener('error',e=>GAL.push(e.message));addEventListener('unhandledrejection',e=>GAL.push(String(e.reason)));0")
  # memori: buku 60 ribu kata
  t=js("(async()=>{const k='Pasar itu hidup sebelum matahari dan lampu kecil digantung di tiang bambu. ',t=Array(60).fill(k.repeat(8)).join('\\n'),a={...App.list().find(a=>a.kind==='buku'),id:'uji',secs:Array.from({length:10},(_,i)=>({id:'s'+i,h:'Bab '+i,t}))};const s=performance.now(),v=await Tata.view(a);return Math.round(performance.now()-s)+' ms, '+v.pages.length+' halaman, '+wordsOf(a)+' kata'})()");say('menata buku tebal:',t)
  js("Prefs.tema='lampu';Prefs.mode='gelap';Prefs.save();Prefs.apply()");time.sleep(1);shot('10-gelap')
  cek('tidak ada galat',js('window.GAL?GAL.length:0') in (0,None),js('window.GAL&&GAL.join(" | ")'));say('memori:',sh(f'adb shell dumpsys meminfo {P} | grep "TOTAL PSS"'))
  cek('tidak ada tutup paksa','FATAL EXCEPTION' not in sh('adb logcat -d'))
except Exception as e: gagal+=1;say('BERHENTI',repr(e),'| emulator:',sh('adb devices',10).replace('\n',' '),'| proses qemu:',sh('pgrep -c qemu'));shot('99-berhenti')
say('JUMLAH GAGAL:',gagal);say(sh("adb logcat -d | grep -E 'Larik|chromium.*(ERROR|CONSOLE)' | tail -15"));raise SystemExit(gagal>0)
