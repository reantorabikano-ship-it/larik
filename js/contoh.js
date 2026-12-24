/* Contoh karya untuk pengguna baru. Ditulis khusus untuk aplikasi ini. */
const CONTOH=()=>{
  const now=Date.now(),kem=new Date;kem.setDate(kem.getDate()-1);
  const G=(k,t)=>KIND[k].guide.map(([h],i)=>({id:uid(),h,t:t[i]||'',...(h==='Catatan rujukan'?{ref:true}:{})}));
  const base={sub:'',tf:'klasik',bf:'klasik',fs:'sedang',paper:'putih',foto:null,made:now,at:now,last:0,demo:true};
  return[
  {...base,id:uid(),kind:'narasi',title:'Kursi yang selalu kosong',sub:'Tentang memberi tempat',cloth:0,motif:'kursi',desain:'medali',ord:0,secs:G('narasi',[
    'Di meja makan rumah ibu ada enam kursi, dan kami hanya berlima. Kursi keenam tidak pernah dipindahkan. Kalau ada yang bertanya, ibu cuma menjawab, *"Siapa tahu ada yang datang."*',
    'Kursi kosong biasanya kita baca sebagai kekurangan. Ada yang tidak hadir, ada yang pergi. Di rumah ibu artinya terbalik. Kursi itu adalah undangan yang belum disebut namanya.',
    'Sejak itu saya suka memperhatikan orang yang menyisakan tempat. Penjual nasi yang selalu menanak sepiring lebih banyak. Teman yang berhenti bicara sebentar, supaya yang pendiam sempat masuk.',
    'Hari-hari kita sekarang penuh sampai ke tepinya. Jadwal rapat menempel satu sama lain, dan layar mengisi setiap jeda sebelum sempat terasa sepi. Kita jadi pandai menerima pesan, tetapi canggung menerima tamu.',
    'Orang tua dulu punya kebiasaan menaruh kendi air di depan rumah untuk siapa saja yang lewat. Mereka tidak menunggu seseorang. Mereka hanya menyiapkan kemungkinan.',
    'Di dalam hari saya yang sesak ini, masih adakah satu kursi untuk orang yang datang tanpa janji? Atau untuk diri saya sendiri, yang sudah lama berdiri di depan pintu?',
    'Kemarin saya pulang. Kursi keenam masih di sana, sandarannya sedikit pudar kena matahari. Ibu sedang menyendok nasi. Tanpa menoleh ia berkata, "Duduk situ saja."',
    'Seluruh isi narasi ini contoh, bukan kisah nyata.'])},
  {...base,id:uid(),kind:'naskah',title:'Kata yang kita titipkan',sub:'Sambutan perpisahan sekolah',cloth:2,motif:'burung',desain:'separuh',bf:'bersih',ord:1,secs:G('naskah',[
    'Selamat pagi, Bapak dan Ibu guru, orang tua, dan teman-teman yang hari ini duduk lebih rapi dari biasanya.',
    'Saya hanya ingin bicara tentang satu hal: *kata-kata yang kita titipkan kepada orang lain.*',
    'Ada kalimat guru yang masih kita ingat, padahal beliau mungkin sudah lupa. Ada ejekan yang dianggap bercanda, padahal ada yang membawanya pulang.\n//\nKata itu kecil. Tetapi ia dititipkan, dan orang yang menerimanya bisa menyimpannya bertahun-tahun.',
    'Waktu kelas satu, saya pernah salah membaca puisi di depan kelas. Semua tertawa. Seorang teman lalu berbisik, "Suaramu enak didengar." Hari ini saya berani berdiri di sini karena bisikan itu.',
    'Sebelum pulang nanti, carilah satu orang. Titipkan satu kalimat baik yang selama ini hanya kita simpan.',
    'Terima kasih sudah menitipkan begitu banyak kata baik kepada kami. Kami akan menjaganya. Selamat pagi.'])},
  {...base,id:uid(),kind:'diary',title:'Catatan malam',sub:'',cloth:1,motif:'bulan',desain:'penuh',paper:'gading',bf:'anggun',ord:2,secs:[
    {id:uid(),d:hari(kem),m:'hujan',t:'Hujan dari siang. Jemuran tidak terselamatkan, tetapi ada alasan untuk memasak mi dan menonton hujan dari jendela.\nMenelepon Bapak sebentar. Beliau bercerita soal pohon mangga lebih lama daripada soal kesehatannya. Mungkin itu juga cara menjawab.'}]},
  {...base,id:uid(),kind:'buku',title:'Jalan kecil ke pasar',sub:'Kumpulan cerita pendek',cloth:5,motif:'gunung',desain:'judul',ord:3,secs:[
    {id:uid(),h:'Berangkat sebelum terang',t:'Pasar itu hidup sebelum matahari. Lampu-lampu kecil digantung di tiang bambu, dan bau daun pisang basah sampai lebih dulu daripada suara orang.\nNenek berjalan di depan. Langkahnya pendek, tetapi tidak pernah ragu di persimpangan mana harus berbelok.'},
    {id:uid(),h:'Tawar-menawar',t:'"Kalau ditawar terlalu rendah, yang jatuh bukan harganya," kata Nenek. "Yang jatuh muka orangnya."\nSejak hari itu saya belajar menyebut angka yang membuat dua orang bisa pulang dengan tersenyum.'}]}]};
