/* Seluruh aplikasi disimpan di perangkat, jadi tetap terbuka tanpa internet.
   Naikkan nomor VERSI setiap kali ada berkas yang berubah. */
const VERSI='larik-0.9.1';
const PUSTAKA=['FoxitDingbats.pfb','FoxitFixed.pfb','FoxitFixedBold.pfb','FoxitFixedBoldItalic.pfb','FoxitFixedItalic.pfb','FoxitSerif.pfb','FoxitSerifBold.pfb','FoxitSerifBoldItalic.pfb','FoxitSerifItalic.pfb','FoxitSymbol.pfb','LiberationSans-Bold.ttf','LiberationSans-BoldItalic.ttf','LiberationSans-Italic.ttf','LiberationSans-Regular.ttf','jbig2.wasm','openjpeg.wasm','pdf.min.js','pekerja.js','tambal.js','pdf.worker.min.js','qcms_bg.wasm'];
const ISI=['./','index.html','app.css','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png',...['host','store','kunci','draw','bunyi','book','ui','contoh','quran','potong','sisip','ide','editor','baca','arah','ekspor','impor','app'].map(n=>`js/${n}.js`),...['dmsans','lora','lora-i','cardo','cardo-i','ketik','santai','arab'].map(n=>`fonts/${n}.woff`),'quran/arab.txt','quran/terjemah.txt',...PUSTAKA.map(n=>`pustaka/${n}`)];
addEventListener('install',e=>e.waitUntil(caches.open(VERSI).then(c=>c.addAll(ISI.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('larik-')&&n!==VERSI).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
