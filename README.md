# Larik

Aplikasi menulis yang memperlakukan setiap tulisan sebagai benda: punya sampul, bisa dibuka, dan halamannya bisa dibalik. Tanpa akun, tanpa server, dan tetap jalan tanpa internet.

## Empat jenis tulisan

| Jenis | Kegunaan | Pembeda |
|---|---|---|
| Narasi | Satu gagasan yang utuh | Dipandu dari pembuka sampai penutup, dengan halaman rujukan |
| Naskah | Ceramah, pidato, sambutan | Mode mimbar dengan teks berjalan, dan perkiraan durasi |
| Diary | Catatan harian | Satu halaman per hari, cuaca hati, foto, kunci PIN |
| Buku | Tulisan panjang | Bab, daftar isi otomatis, menjilid tulisan lain dari rak |

Semuanya punya sampul yang bisa diatur, riwayat Urungkan, simpan otomatis, ekspor PDF, dan cadangan satu berkas.

## Memasang di HP

Unduh `Larik-x.y.z.apk` dari halaman Releases, lalu buka di HP Android 8 ke atas. APK ini tidak meminta izin internet, jadi memang tidak bisa mengirim apa pun ke luar.

## Mencoba di komputer

```sh
cd web && python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`. Tidak ada proses build untuk bagian web.

## Merilis versi baru

1. Naikkan `larikVersion` dan `larikCode` di `gradle.properties`.
2. Samakan `VER` di `web/js/app.js` dan `VERSI` di `web/sw.js`.
3. Perbarui `CHANGELOG.md`, lalu push ke `main`.

GitHub Actions memeriksa ketiga nomor itu, membangun APK, dan membuat rilisnya. Untuk menguji di emulator Android 14, push ke branch `uji`. Hasil dan tangkapan layarnya masuk ke branch `uji-hasil`.

## Isi folder

| Berkas | Isi |
|---|---|
| `app/` | Pembungkus Android yang memuat `web/` dari dalam APK |
| `web/index.html`, `web/app.css` | Kerangka layar, empat tema, terang dan gelap |
| `web/js/store.js` | Penyimpanan IndexedDB: tulisan, foto, dan sampul jadi |
| `web/js/draw.js` | Jenis tulisan, pertanyaan pemancing, sampul, dan penata halaman |
| `web/js/book.js` | Mesin buku 3D (WebGL2) |
| `web/js/editor.js` | Meja tulis |
| `web/js/baca.js` | Baca menggulir, mode mimbar, PDF, dan berkas `.larik` |
| `web/js/app.js` | Rak, pembuatan sampul, menu, kunci PIN, cadangan |
| `web/js/ui.js` | Pilihan bersegmen, seret untuk mengurutkan, pemilih warna |
| `web/js/contoh.js` | Contoh tulisan untuk pengguna baru |
| `web/js/host.js` | Jembatan ke perangkat: simpan, kirim, salin |
| `tests/emulator.py` | Uji di Android |

## Mengubah atau menambah

- **Tema:** tambah satu blok `[data-tema=...]` beserta versi gelapnya di `web/app.css`, lalu daftarkan namanya di `TEMA` pada `web/js/app.js`.
- **Gambar sampul:** tambah satu entri di `MOTIF` pada `web/js/draw.js`. Kotak gambarnya 100 x 100 dengan titik tengah di 0,0.
- **Pertanyaan pemancing:** ubah `guide` atau `ask` di `KIND` pada `web/js/draw.js`.

## Yang perlu diketahui

- Tulisan hanya ada di perangkat. Menghapus data aplikasi ikut menghapusnya, jadi buat cadangan dari Pengaturan.
- PIN diary mencegah orang yang meminjam HP membukanya. Isinya tidak dienkripsi, termasuk di dalam berkas cadangan.

Huruf memakai SIL Open Font License, rinciannya di `fonts/LISENSI.txt`.

`signing/uji.p12` hanya kunci uji coba. Jangan jadikan repositori ini publik selama kunci itu masih ada, dan pakai kunci baru di GitHub Secrets sebelum masuk Play Store.
