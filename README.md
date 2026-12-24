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

## Menjalankan

Tidak ada proses build. Jalankan server statis apa saja di folder ini:

```sh
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`. Setelah dibuka sekali, aplikasi tersimpan di perangkat dan bisa dibuka tanpa internet. Untuk memasangnya di HP, letakkan folder ini di hosting HTTPS, buka di Chrome, lalu pilih "Tambahkan ke layar utama".

## Isi folder

| Berkas | Isi |
|---|---|
| `index.html`, `app.css` | Kerangka layar, empat tema, terang dan gelap |
| `js/store.js` | Penyimpanan IndexedDB dan foto |
| `js/draw.js` | Jenis tulisan, pertanyaan pemancing, sampul, dan penata halaman |
| `js/book.js` | Mesin buku 3D (WebGL2) |
| `js/editor.js` | Meja tulis |
| `js/baca.js` | Baca menggulir, mode mimbar, PDF, dan berkas `.larik` |
| `js/app.js` | Rak, pembuatan sampul, menu, kunci PIN, cadangan |
| `js/ui.js` | Pilihan bersegmen dan seret untuk mengurutkan |
| `js/contoh.js` | Contoh tulisan untuk pengguna baru |
| `js/host.js` | Simpan berkas ke perangkat dan mode offline |
| `sw.js` | Daftar berkas offline. Naikkan `VERSI` setiap ada perubahan |

## Mengubah atau menambah

- **Tema:** tambah satu blok `[data-tema=...]` di `app.css`, lalu daftarkan namanya di `TEMA` pada `js/app.js`.
- **Gambar sampul:** tambah satu entri di `MOTIF` pada `js/draw.js`. Kotak gambarnya 100 x 100 dengan titik tengah di 0,0.
- **Pertanyaan pemancing:** ubah `guide` atau `ask` di `KIND` pada `js/draw.js`.

## Yang perlu diketahui

- Tulisan hanya ada di perangkat. Menghapus data aplikasi ikut menghapusnya, jadi buat cadangan dari Pengaturan.
- PIN diary mencegah orang yang meminjam HP membukanya. Isinya tidak dienkripsi, termasuk di dalam berkas cadangan.

Huruf memakai SIL Open Font License, rinciannya di `fonts/LISENSI.txt`.
