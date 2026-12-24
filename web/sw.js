/* Seluruh aplikasi disimpan di perangkat, jadi tetap terbuka tanpa internet.
   Naikkan nomor VERSI setiap kali ada berkas yang berubah. */
const VERSI='larik-0.2.0';
const ISI=['./','index.html','app.css','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png',...['host','store','draw','book','ui','contoh','editor','baca','app'].map(n=>`js/${n}.js`),...['dmsans','lora','lora-i','cardo','cardo-i','ketik','santai'].map(n=>`fonts/${n}.woff`)];
addEventListener('install',e=>e.waitUntil(caches.open(VERSI).then(c=>c.addAll(ISI.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('larik-')&&n!==VERSI).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
