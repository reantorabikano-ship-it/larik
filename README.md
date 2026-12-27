# Larik

Aplikasi menulis yang memperlakukan setiap tulisan sebagai benda: punya sampul, bisa dibuka, dan halamannya bisa dibalik. Tanpa akun, tanpa server, dan tetap jalan tanpa internet.

## Tiga bentuk

| Bentuk | Kegunaan | Pembeda |
|---|---|---|
| Tulisan | Cerita, esai, pidato, atau apa saja | Satu lembar yang mengalir, bagian yang namanya bebas, dan Mode tampil dengan teks berjalan |
| Diary | Catatan harian | Satu lembar per hari, kalender, cuaca hati, foto, kunci yang menyandikan isinya |
| Buku | Tulisan panjang | Bab yang bisa diseret, daftar isi otomatis, menjadikan tulisan lain sebagai bab |

Foto bisa disisipkan di mana saja dalam ketiganya, tanpa batas jumlah, lalu dipotong dan diputar kapan saja tanpa kehilangan foto utuhnya. Mode HD menyimpan ukuran aslinya untuk dicetak. Menulis tidak didahului pengaturan. Sampulnya dibuatkan setelah selesai, dan bisa diganti. Bentuknya juga bisa diubah belakangan.

Di luar itu ada **Bacaan**: PDF, Word (.docx), atau teks yang diimpor untuk dibaca. PDF bisa dibaca sebagai teks yang ditata ulang atau sebagai halaman aslinya. Salinannya bisa dijadikan Buku untuk disunting.

**Laci ide** menampung pikiran yang belum jelas akan jadi apa, lalu bisa dijadikan tulisan kapan saja.

Semuanya punya sampul yang bisa diatur, riwayat Urungkan, simpan otomatis, pita penanda, pencarian, ekspor PDF, Word, dan gambar, serta cadangan satu berkas.

**Ayat Al-Qur'an** bisa dipilih langsung dari dalam aplikasi: cari lewat nama surah, nomor seperti `94:5`, atau kata dalam artinya. Satu ayat atau lebih, berurutan maupun berjauhan, tanpa internet.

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
| `web/js/store.js` | Penyimpanan IndexedDB: tulisan, foto, sampul jadi, dan PDF asli |
| `web/js/draw.js` | Bentuk tulisan, pertanyaan pemancing, sampul, dan penata halaman |
| `web/js/book.js` | Mesin buku 3D (WebGL2) |
| `web/js/editor.js` | Lembar tulis, daftar bab, dan kalender diary |
| `web/js/kunci.js` | Penyandian diary, kode pemulihan, dan lembar kunci |
| `web/js/sisip.js` | Menyisipkan ayat, hadis, dan kutipan |
| `web/js/bunyi.js` | Bunyi kertas, dibuat dari derau dan digerakkan kecepatan lembarnya |
| `web/js/potong.js` | Memotong dan memutar foto |
| `web/js/quran.js` | Pemilih ayat: daftar surah, pencarian, dan rentang ayat |
| `web/quran/` | Teks Arab dan terjemahan, satu ayat per baris (`surah\|ayat\|teks`) |
| `web/js/ide.js` | Laci ide |
| `web/js/baca.js` | Baca menggulir dan Mode tampil |
| `web/js/arah.js` | Menuju bab, halaman, penanda, pencarian, dan lembar Info |
| `web/js/ekspor.js` | Ekspor PDF, Word, gambar, teks, dan berkas `.larik` |
| `web/js/impor.js` | Membaca PDF, Word, dan teks |
| `web/pustaka/` | pdf.js 6.2.108 (Apache 2.0) beserta huruf cadangannya, dimuat hanya saat membuka PDF |
| `web/js/app.js` | Rak, sampul, menu, mengubah bentuk, kunci PIN, cadangan |
| `web/js/ui.js` | Pilihan bersegmen, seret untuk mengurutkan, pemilih warna |
| `web/js/contoh.js` | Contoh tulisan untuk pengguna baru |
| `web/js/host.js` | Jembatan ke perangkat: simpan, kirim, salin |
| `tests/emulator.py` | Uji di Android |

## Mengubah atau menambah

- **Tema:** tambah satu blok `[data-tema=...]` beserta versi gelapnya di `web/app.css`, lalu daftarkan namanya di `TEMA` pada `web/js/app.js`.
- **Gambar sampul:** tambah satu entri di `MOTIF` pada `web/js/draw.js`. Kotak gambarnya 100 x 100 dengan titik tengah di 0,0.
- **Pertanyaan pemancing:** ubah `ask` di `KIND` pada `web/js/draw.js`.

## Yang perlu diketahui

- Tulisan hanya ada di perangkat. Menghapus data aplikasi ikut menghapusnya, jadi buat cadangan dari Pengaturan.
- Diary yang dikunci disandikan dengan AES-256-GCM. Kunci acaknya dibungkus dengan PIN atau kata sandi (PBKDF2-SHA256, 600.000 putaran) dan dengan kode pemulihan. Judul dan sampulnya tetap terlihat.
- PIN 6 angka masih mungkin ditebak oleh orang yang memegang berkas cadangannya dan punya alatnya. Kata sandi yang panjang jauh lebih kuat.
- Tanpa PIN, kata sandi, atau kode pemulihan, isi diary tidak bisa dibuka siapa pun.

## Sumber teks Al-Qur'an

| Berkas | Sumber | Ketentuan |
|---|---|---|
| `web/quran/arab.txt` | [Tanzil Project](https://tanzil.net), Uthmani 1.1 | Boleh disalin apa adanya dan tidak boleh diubah. Sumber dan tautannya wajib dicantumkan |
| `web/quran/terjemah.txt` | Terjemahan Kementerian Agama RI, edisi 2019, tanpa catatan kaki. Acuan resmi: [quran.kemenag.go.id](https://quran.kemenag.go.id) | Hak cipta Lajnah Pentashihan Mushaf Al-Qur'an, Kementerian Agama RI |

Kedua berkas itu **tidak termasuk dalam lisensi MIT**. Kalau memakai ulang kode Larik, minta izin LPMQ sendiri untuk terjemahannya, atau hapus berkasnya. Kalau menemukan perbedaan dengan sumber resminya, laporkan lewat Issues.

## Susunan ayat, hadis, dan kutipan

Blok ditulis sebagai teks biasa, jadi tetap terbaca bila disalin ke tempat lain:

```
[Ayat]
teks Arab
artinya
(QS Asy-Syarh: 5-6)
[/Ayat]
```

`[Hadis]` dan `[Kutipan]` memakai bentuk yang sama. Baris terakhir di dalam kurung menjadi sumbernya.

- Tempat baca dan pita disimpan sebagai alamat bagian dan kata, bukan nomor halaman, jadi tetap benar saat huruf atau ukuran diganti.
- PDF di atas 20 MB tidak ikut di berkas cadangan. Teksnya tetap ikut.

Huruf memakai SIL Open Font License, rinciannya di `web/fonts/LISENSI.txt`. Lisensi pustaka PDF ada di `web/pustaka/LISENSI-pdfjs.txt`.

APK resmi ditandatangani dengan kunci di GitHub Secrets (`LARIK_KUNCI` berisi PKCS12 dalam base64, `LARIK_KUNCI_SANDI` berisi sandinya). Build di komputer sendiri memakai kunci debug.

## Ikut mengembangkan

Laporan masalah, usulan, dan pull request diterima. Panduannya ada di [CONTRIBUTING.md](CONTRIBUTING.md).

## Lisensi

Larik dibuat oleh Mawlaya dan dibagikan dengan [lisensi MIT](LICENSE). Huruf dan pustaka PDF di dalamnya memakai lisensinya masing-masing.
