# Ikut mengembangkan Larik

Terima kasih sudah ingin membantu. Larik dibuat dan dirawat oleh Mawlaya. Semua usulan ditinjau dulu sebelum masuk ke versi resmi.

## Melaporkan masalah atau mengusulkan fitur

Buka tab **Issues**, lalu tulis:

- versi Larik (Pengaturan, Tentang Larik), jenis HP, dan versi Android
- langkah yang dilakukan, apa yang terjadi, dan apa yang diharapkan
- tangkapan layar bila membantu. Tutupi dulu tulisan pribadi di dalamnya

Untuk perubahan besar, buat Issue lebih dulu supaya arahnya disepakati sebelum dikerjakan.

## Mengirim perubahan

1. Fork repositori ini, lalu buat branch baru.
2. Jalankan `cd web && python3 -m http.server 8000` dan buka `http://localhost:8000`.
3. Kerjakan satu hal dalam satu pull request, dan jelaskan alasannya.
4. Uji di layar HP (lebar 360 dan 393 piksel), mode terang dan gelap.
5. Pastikan `node --check` lolos untuk setiap berkas `.js` yang diubah.

Nomor versi dan `CHANGELOG.md` diatur saat rilis, jadi tidak perlu diubah.

## Yang dijaga di Larik

- **Tanpa internet.** Tidak ada izin internet, pelacak, iklan, atau berkas yang diambil dari luar.
- **Tulisan pengguna tidak boleh hilang.** Perubahan pada penyimpanan harus tetap bisa membaca data versi lama.
- **Tenang di mata.** Warna lembut, teks minimal 13 piksel, bidang sentuh minimal 44 piksel.
- **Bahasa sehari-hari.** Kalimat pendek, dan tombol menyebut hasilnya.
- **Ringan.** Tanpa kerangka kerja dan tanpa proses build untuk bagian web. Pustaka baru dibicarakan dulu.
- **Jalan di WebView lama.** Uji dasarnya memakai Chrome 113.

## Lisensi

Dengan mengirim perubahan, kamu setuju perubahan itu memakai lisensi MIT yang sama dengan Larik. Teks di `web/quran/` punya ketentuan sendiri dan tidak boleh diubah.

Bicaralah dengan sopan dan anggap orang lain berniat baik. Komentar yang merendahkan akan dihapus.
