/* Contoh karya untuk pengguna baru. Ditulis khusus untuk aplikasi ini. */
const CONTOH=()=>{
  const now=Date.now(),lalu=n=>{const d=new Date;d.setDate(d.getDate()-n);return hari(d)};
  const base={sub:'',tf:'klasik',bf:'klasik',fs:'sedang',paper:'putih',foto:null,made:now,at:now,last:0,demo:true};
  return[
  {...base,id:uid(),kind:'tulisan',title:'Tiga jam di kereta',cloth:0,motif:'kompas',desain:'medali',ord:0,secs:[
    {id:uid(),h:'',t:'Kereta berangkat pukul enam lewat sepuluh. Di sebelahku duduk seorang bapak dengan kardus di pangkuannya, diikat tali rafia dua kali.\n"Buat cucu," katanya, padahal aku belum bertanya.\nKami diam cukup lama. Di luar, sawah lewat satu per satu seperti halaman yang dibalik orang tidak sabar.'},
    {id:uid(),h:'Isi kardus itu',t:'Ternyata seekor ayam jago. Ia diam sepanjang jalan, seperti tahu sedang jadi kejutan.\n"Cucu saya minta sepeda," kata bapak itu. "Sepedanya tahun depan. Tahun ini ayam dulu, biar dia belajar menunggu."'},
    {id:uid(),h:'Turun duluan',t:'Di stasiun kecil ia pamit. Tangannya menepuk pundakku dua kali, sama banyaknya dengan ikatan rafia di kardus itu.\nAku tidak sempat bertanya namanya. Tapi sampai hari ini, setiap ingin cepat-cepat mendapatkan sesuatu, aku teringat ayam jago yang duduk tenang di dalam kardus.'}]},
  {...base,id:uid(),kind:'tulisan',title:'Sambutan untuk Rara dan Dimas',sub:'Dibacakan paman pengantin',cloth:3,motif:'amplop',desain:'separuh',bf:'bersih',ord:1,secs:[
    {id:uid(),h:'Salam',t:'Selamat siang, Bapak, Ibu, dan keluarga yang datang dari jauh. Terima kasih sudah memilih duduk di sini, padahal jalanan sedang macet-macetnya.'},
    {id:uid(),h:'Tentang Rara kecil',t:'Waktu umur enam tahun, Rara pernah menyimpan separuh kuenya sampai sore. Katanya, *"Nanti ada yang pulang belum makan."*\n//\nYang pulang sore itu ayahnya. Sejak hari itu kami tahu, anak ini pandai mengingat orang.'},
    {id:uid(),h:'Untuk kalian berdua',t:'Dimas, tolong jaga kebiasaan kecil itu. Rara, tetaplah menyisakan separuh kue.\nRumah yang hangat jarang dibangun dari hal besar. Biasanya dari seseorang yang ingat, siapa yang belum makan.'}]},
  {...base,id:uid(),kind:'diary',title:'Catatan malam',cloth:1,motif:'bulan',desain:'penuh',paper:'gading',bf:'klasik',ord:2,secs:[
    {id:uid(),d:lalu(5),m:'cerah',t:'Akhirnya berani menelepon Rani. Kami tertawa hampir satu jam, seperti tidak pernah lama diam.'},
    {id:uid(),d:lalu(3),m:'berawan',t:'Rapat dari pagi. Yang paling kuingat cuma satu: Pak Yusuf membawa pisang goreng untuk semua orang, tanpa alasan.'},
    {id:uid(),d:lalu(1),m:'hujan',t:'Hujan dari siang. Jemuran tidak terselamatkan, tetapi ada alasan untuk memasak mi dan menonton hujan dari jendela.\nMenelepon Bapak sebentar. Beliau bercerita soal pohon mangga lebih lama daripada soal kesehatannya. Mungkin itu juga cara menjawab.'}]},
  {...base,id:uid(),kind:'buku',title:'Jalan kecil ke pasar',sub:'Kumpulan cerita pendek',cloth:2,motif:'gunung',desain:'judul',ord:3,secs:[
    {id:uid(),h:'Berangkat sebelum terang',t:'Pasar itu hidup sebelum matahari. Lampu-lampu kecil digantung di tiang bambu, dan bau daun pisang basah sampai lebih dulu daripada suara orang.\nNenek berjalan di depan. Langkahnya pendek, tetapi tidak pernah ragu di persimpangan mana harus berbelok.'},
    {id:uid(),h:'Tawar-menawar',t:'"Kalau ditawar terlalu rendah, yang jatuh bukan harganya," kata Nenek. "Yang jatuh muka orangnya."\nSejak hari itu saya belajar menyebut angka yang membuat dua orang bisa pulang dengan tersenyum.'},
    {id:uid(),h:'Kembalian',t:'Pernah sekali Nenek menerima kembalian lebih. Kami sudah sampai di rumah ketika ia menghitungnya. Tanpa bicara, ia mengenakan lagi sandalnya.\n"Pasar itu jauh, Nek," kata saya.\n"Makanya berangkat sekarang," jawabnya.'}]}]};
