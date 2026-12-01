import { Question, Topic } from '../types';

export const EXTRA_TOPICS: Topic[] = [
  // ======================== MATEMATIKA KELAS 4 (BILANGAN CACAH & POLA) ========================
  {
    id: 'mtk-sd-bilangan-cacah',
    subjectId: 'matematika',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Bilangan Cacah (10.000), Perkalian, Pembagian, Faktor & Kelipatan',
    cpCode: 'CP-MTK-SD-B.1',
    summary: {
      intiMateri: [
        'Bilangan 4 angka punya 4 "kamar" nilai tempat dari kiri ke kanan: Ribuan (1.000), Ratusan (100), Puluhan (10), dan Satuan (1).',
        'Komposisi artinya menyatukan angka (7.000 + 300 + 0 + 9 = 7.309). Dekomposisi artinya menguraikan angka sesuai kamarnya.',
        'Faktor adalah "Bilangan Pembagi Habis" — angka-angka yang bisa membagi suatu bilangan tanpa sisa (contoh: Faktor 12 adalah 1, 2, 3, 4, 6, 12).',
        'Kelipatan adalah "Hasil Lompatan Perkalian" — hasil kali bilangan itu dengan 1, 2, 3, dst. (contoh: Kelipatan 4 adalah 4, 8, 12, 16, 20, ...).',
      ],
      rumusKunci: [
        { label: 'Trik Nilai Tempat', formula: 'Ribuan (4 angka) • Ratusan (3 angka) • Puluhan (2 angka) • Satuan (1 angka)' },
        { label: 'Jembatan Keledai Faktor vs Kelipatan', formula: 'FA-BA (Faktor = Bagi habis) • KE-KA (Kelipatan = Kali berulang)' },
      ],
      contohSingkat: {
        soal: 'Ibu membeli 6 kotak pensil. Setiap kotak berisi 12 pensil. Jika dibagikan rata kepada 8 anak, berapa pensil yang diterima setiap anak?',
        langkah: [
          'Langkah 1 (Cari total pensil): Ada 6 kotak × 12 pensil = 72 pensil.',
          'Langkah 2 (Bagi rata ke 8 anak): 72 ÷ 8 = 9 pensil.',
        ],
        hasil: '9 pensil untuk setiap anak',
      },
      kesalahanUmum: [
        'Tertukar antara Faktor (angkanya lebih kecil/sama) dan Kelipatan (angkanya makin besar).',
        'Lupa menulis angka 0 saat nilai tempat puluhan atau ratusan kosong (misal 7 ribuan + 3 ratusan + 9 satuan ditulis 739, padahal seharusnya 7.309).',
      ],
      tipsMengingat: [
        'Ingat: FA-BA (Faktor = Bagi), KE-KA (Kelipatan = Kali)!',
        'Saat membandingkan bilangan, mulut buaya (< atau >) selalu mangap/terbuka ke angka yang LEBIH BESAR.',
      ],
      sumberRujukan: 'Buku Matematika SD Kelas 4 – Kemdikbudristek (Kurikulum Merdeka)',
      diagramType: 'none',
    },
  },
  {
    id: 'mtk-sd-pola-bilangan',
    subjectId: 'matematika',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Pola Gambar & Pola Bilangan Membesar / Mengecil',
    cpCode: 'CP-MTK-SD-B.3',
    summary: {
      intiMateri: [
        'Pola bilangan itu seperti naik atau turun anak tangga dengan lompatan yang selalu sama.',
        'Pola Membesar: angkanya makin besar karena selalu DITAMBAH angka yang sama (contoh: 5, 9, 13, 17 → lompat +4).',
        'Pola Mengecil: angkanya makin kecil karena selalu DIKURANGI angka yang sama (contoh: 60, 54, 48, 42 → turun -6).',
      ],
      rumusKunci: [
        { label: 'Cara Cari Lompatan Pola', formula: 'Lompatan = Angka ke-2 dikurangi Angka ke-1' },
        { label: 'Mencari Angka Rumpang', formula: 'Kotak + a = b  ⇒  Kotak = b - a' },
      ],
      contohSingkat: {
        soal: 'Tentukan bilangan berikutnya pada pola: 64, 58, 52, 46, ...',
        langkah: [
          'Lihat dari 64 ke 58: angkanya turun sebanyak 64 - 58 = 6.',
          'Cek lagi 58 ke 52: turun 6 juga! Berarti aturannya selalu dikurangi 6.',
          'Kurangi angka terakhir dengan 6: 46 - 6 = 40.',
        ],
        hasil: '40',
      },
      kesalahanUmum: [
        'Salah hitung saat mengurangkan angka puluhan yang meminjam (misal 64 - 6).',
      ],
      tipsMengingat: [
        'Tulis angka lompatannya (misal "-6") di sela-sela tiap angka supaya tidak lupa!',
      ],
      sumberRujukan: 'Buku Matematika SD Kelas 4 – Kemdikbudristek',
      diagramType: 'none',
    },
  },

  // ======================== PENDIDIKAN PANCASILA ========================
  {
    id: 'ppkn-sd-pancasila-perumusan',
    subjectId: 'ppkn',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Makna Pancasila, BPUPKI & Tokoh Perumus Pancasila',
    cpCode: 'CP-PP-SD-B.1',
    summary: {
      intiMateri: [
        'Pancasila adalah Dasar Negara (pondasi bangunan negara Indonesia) dan Pandangan Hidup (kompas penunjuk arah sikap kita sehari-hari).',
        'BPUPKI (Badan Penyelidik Usaha-usaha Persiapan Kemerdekaan Indonesia) diketuai oleh Dr. Radjiman Wedyodiningrat dan bersidang pertama kali pada 29 Mei – 1 Juni 1945.',
        'Ada 3 tokoh yang berpidato mengusulkan dasar negara di Sidang BPUPKI I: Mohammad Yamin (29 Mei), Prof. Dr. Soepomo (31 Mei), dan Ir. Soekarno (1 Juni 1945 — memperkenalkan nama Pancasila).',
        'Panitia Sembilan menyusun Piagam Jakarta (22 Juni 1945), lalu PPKI mengesahkan Pancasila pada 18 Agustus 1945.',
      ],
      rumusKunci: [
        { label: 'Singkatan 3 Tokoh (YA-SO-SO)', formula: 'Yamin (29 Mei) → Soepomo (31 Mei) → Soekarno (1 Juni)' },
        { label: 'Bedakan BPUPKI vs PPKI', formula: 'BPUPKI = Merumuskan (Mei-Juni) • PPKI = Mengesahkan (18 Agustus 1945)' },
      ],
      contohSingkat: {
        soal: 'Siapakah tokoh yang mengusulkan nama "Pancasila" pada sidang BPUPKI tanggal 1 Juni 1945?',
        langkah: [
          'Ingat urutan YA-SO-SO: Yamin (29 Mei), Soepomo (31 Mei), Soekarno (1 Juni).',
          'Pada 1 Juni 1945, Ir. Soekarno mengusulkan 5 sila yang diberi nama Pancasila.',
        ],
        hasil: 'Ir. Soekarno',
      },
      kesalahanUmum: [
        'Tertukar antara tanggal lahir Pancasila (1 Juni 1945) dan tanggal pengesahan Pancasila (18 Agustus 1945).',
      ],
      tipsMengingat: [
        'Hafalkan jembatan keledai: "YA-SO-SO" (Yamin 29 Mei, Soepomo 31 Mei, Soekarno 1 Juni)!',
      ],
      sumberRujukan: 'Pendidikan Pancasila SD Kelas 4 – Kemdikbudristek',
      diagramType: 'none',
    },
  },
  {
    id: 'ppkn-sd-sila-norma-hak',
    subjectId: 'ppkn',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Sila Pancasila, Norma, Hak & Kewajiban, Keragaman Budaya',
    cpCode: 'CP-PP-SD-B.2',
    summary: {
      intiMateri: [
        '5 Lambang & Inti Sila Pancasila: (1) Bintang = Ibadah & Toleransi Agama, (2) Rantai = Menolong Sesama & Sopan Santun, (3) Pohon Beringin = Rukun & Cinta Tanah Air, (4) Kepala Banteng = Musyawarah & Menghargai Pendapat, (5) Padi Kapas = Adil & Hemat.',
        'Norma adalah aturan hidup bersama (Agama, Kesusilaan/Hati Nurani, Kesopanan, Hukum) supaya masyarakat tertib, aman, dan rukun.',
        'Kewajiban adalah tugas yang HARUS dikerjakan dulu (misal piket kelas, patuh aturan). Hak adalah sesuatu yang DITERIMA setelah kewajiban selesai (misal mendapat pelajaran, bermain saat istirahat).',
        'Keragaman budaya (suku, bahasa, pakaian adat, makanan) harus dihormati sesuai semboyan Bhinneka Tunggal Ika.',
      ],
      rumusKunci: [
        { label: 'Trik Bedakan Hak vs Kewajiban', formula: 'Kewajiban = KERJAKAN dulu • Hak = HASIL yang diterima' },
        { label: '5 Lambang Pancasila', formula: '1. Bintang • 2. Rantai • 3. Pohon Beringin • 4. Kepala Banteng • 5. Padi & Kapas' },
      ],
      contohSingkat: {
        soal: 'Di kelas akan dipilih ketua kelas. Cara penyelesaian yang sesuai Sila ke-4 Pancasila adalah...',
        langkah: [
          'Sila ke-4 berlambang Kepala Banteng dan berisi nilai kerakyatan serta musyawarah.',
          'Maka pemilihan dilakukan dengan bermusyawarah dan menghargai pendapat semua teman.',
        ],
        hasil: 'Bermusyawarah dengan rukun dan menerima keputusan bersama.',
      },
      kesalahanUmum: [
        'Mengira piket kelas atau memakai seragam adalah hak, padahal itu kewajiban siswa.',
      ],
      tipsMengingat: [
        'Ingat huruf depannya: KEwajiban = KErjakan; HAk = HAsil yang kita terima!',
      ],
      sumberRujukan: 'Pendidikan Pancasila SD Kelas 4 – Kemdikbudristek',
      diagramType: 'none',
    },
  },

  // ======================== BAHASA JAWA ========================
  {
    id: 'bjawa-sd-prastawa-geguritan',
    subjectId: 'bjawa',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Teks Prastawa, Geguritan & Cerita Rakyat',
    cpCode: 'CP-BJW-SD-B.1',
    summary: {
      intiMateri: [
        'Teks Prastawa = bacaan tentang peristiwa nyata (banjir, kerja bakti, gunung meletus). Cara cari intinya: Apa peristiwanya, di mana, dan mengapa terjadi.',
        'Geguritan = puisi bahasa Jawa. Gagrag Lawas (kuno) selalu diawali kata "Sun gegurit" dan terikat aturan baris. Gagrag Anyar (modern) bentuknya bebas.',
        'Teknik Membaca Geguritan (4W): Wicara (jelas ucapannya), Wirama (irama tinggi-rendah suara), Wirasa (penghayatan perasaan sedih/senang), Wiraga (gerak tubuh & ekspresi wajah).',
        'Cerita Rakyat punya jenis: Fabel (tokoh hewan, misal Kancil), Legenda (asal-usul tempat, misal Rawa Pening), Mite (cerita gaib/dewa), dan Sage (kepahlawanan).',
        'Peran tokoh cerita: Protagonis (watak becik/baik), Antagonis (watak ala/jahat), Tritagonis (penengah). Amanat = pesan kebaikan dari cerita.',
      ],
      rumusKunci: [
        { label: 'Jembatan Keledai 4W Geguritan', formula: 'Wi-CARA (Bicara) • Wi-RAMA (Irama) • Wi-RASA (Perasaan) • Wi-RAGA (Gerak Raga)' },
        { label: 'Trik Tokoh Cerita', formula: 'PRO-tagonis = PRO/Baik • ANTA-gonis = Lawan/Jahat' },
      ],
      contohSingkat: {
        soal: 'Teknik maca geguritan sing nggatekake penghayatan rasa sedhih utawa bungah diarani...',
        langkah: [
          'Perhatikan kata kuncinya: "penghayatan rasa".',
          'Ingat 4W: Rasa = Wirasa!',
        ],
        hasil: 'Wirasa',
      },
      kesalahanUmum: [
        'Tertukar antara Wirama (suara/irama) dan Wirasa (perasaan hati).',
        'Tertukar antara Fabel (cerita hewan) dan Legenda (asal-usul tempat).',
      ],
      tipsMengingat: [
        'Lihat akhiran katanya: Wira-MA = Ira-MA suara; Wira-SA = Ra-SA hati; Wira-GA = Ra-GA/badan!',
      ],
      sumberRujukan: 'Buku Basa Jawa SD Kelas 4 (Kurikulum Merdeka Muatan Lokal)',
      diagramType: 'none',
    },
  },
  {
    id: 'bjawa-sd-aksara-jawa',
    subjectId: 'bjawa',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Aksara Jawa (Legena, Sandhangan Swara, Panyigeg Wanda & Pasangan)',
    cpCode: 'CP-BJW-SD-B.2',
    summary: {
      intiMateri: [
        '20 Aksara Jawa Legena (huruf dasar berbunyi "a"): Ha Na Ca Ra Ka (ꦲ ꦤ ꦕ ꦫ ꦏ) • Da Ta Sa Wa La (ꦢ ꦠ ꦱ ꦮ ꦭ) • Pa Dha Ja Ya Nya (ꦥ ꦝ ꦗ ꦪ ꦚ) • Ma Ga Ba Tha Nga (ꦩ ꦒ ꦧ ꦛ ꦔ).',
        '5 Sandhangan Swara (pengubah huruf vokal): Wulu ꦶ = i (di atas), Suku ꦸ = u (di bawah), Pepet ꦼ = ê (di atas besar, misal "sega"), Taling ꦺ = é/è (di depan, misal "lele"), Taling Tarung ꦺꦴ = o (mengapit huruf, misal "soto").',
        '4 Sandhangan Panyigeg Wanda (penutup suku kata): Layar ꦂ = -r (di atas, misal "pasar"), Cecak ꦁ = -ng (di atas, misal "kacang"), Wignyan ꦃ = -h (di belakang, misal "gajah"), Pangkon ꧀ = mematikan huruf di akhir kalimat.',
        'Pasangan Aksara dipakai untuk mematikan vokal aksara di tengah kata/kalimat.',
      ],
      rumusKunci: [
        { label: 'Trik Hafal Sandhangan Swara', formula: 'Wulu = i (di atas) • Suku = u (di kaki/bawah) • Pepet = ê • Taling = é • Taling Tarung = o' },
        { label: 'Trik Hafal Panyigeg Wanda', formula: 'LayaR = -R • CecaK = -NG • WignyaH = -H • Pangkon = Mati di akhir' },
      ],
      contohSingkat: {
        soal: 'Tembung "buku" yen ditulis nganggo aksara Jawa mbutuhake sandhangan swara apa?',
        langkah: [
          'Kata "buku" memiliki vokal "u" pada suku kata "bu" dan "ku".',
          'Sandhangan untuk vokal "u" adalah Suku ( ꦸ ) di bawah aksara ba dan ka → ꦧꦸꦏꦸ.',
        ],
        hasil: 'Sandhangan Suku (swara u) → ꦧꦸꦏꦸ',
      },
      kesalahanUmum: [
        'Tertukar antara Wulu (i, di atas) dan Suku (u, di bawah).',
        'Tertukar antara Pepet (ê seperti pada kata "sega/elang") dan Taling (é seperti pada kata "lele/मेजा").',
      ],
      tipsMengingat: [
        'Suku artinya kaki → letaknya di BAWAH dan bunyinya "U" (Suku = U). Wulu artinya bulu kepala → letaknya di ATAS dan bunyinya "I"!',
        'LayaR berakhiran huruf R → bunyinya "-r"!',
      ],
      sumberRujukan: 'Pepak Basa Jawa & Modul Aksara Jawa Kelas 4 SD',
      diagramType: 'none',
    },
  },

  // ======================== IPS, PAI, PJOK, SENI BUDAYA ========================
  {
    id: 'ips-sd-kenampakan-alam',
    subjectId: 'ips',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Kenampakan Alam, Sumber Daya Alam & Kegiatan Ekonomi',
    cpCode: 'CP-IPS-SD-B.1',
    summary: {
      intiMateri: [
        'Kenampakan alam dibagi menjadi daratan (gunung, dataran tinggi, dataran rendah, pantai) dan perairan (sungai, danau, laut).',
        'Sumber Daya Alam (SDA) Dapat Diperbarui tidak akan habis jika dilestarikan (air, tumbuhan, hewan). SDA Tidak Dapat Diperbarui jumlahnya terbatas (minyak bumi, batu bara, emas).',
        '3 Kegiatan Ekonomi Utama: Produksi (membuat/menghasilkan barang), Distribusi (menyalurkan/mengirim barang), dan Konsumsi (memakai/menghabiskan barang).',
      ],
      rumusKunci: [
        { label: 'Urutan Kegiatan Ekonomi (P-D-K)', formula: 'Produksi (Buat) → Distribusi (Kirim) → Konsumsi (Pakai/Makan)' },
      ],
      contohSingkat: {
        soal: 'Petani menanam padi di sawah, lalu kurir mengantar beras ke pasar, dan ibu memasak nasi untuk keluarga. Siapakah yang melakukan kegiatan distribusi?',
        langkah: [
          'Petani menanam padi = Produksi (menghasilkan).',
          'Kurir mengantar beras = Distribusi (menyalurkan).',
          'Ibu dan keluarga makan nasi = Konsumsi (memakai).',
        ],
        hasil: 'Kurir yang mengantar beras ke pasar',
      },
      kesalahanUmum: [
        'Tertukar antara pelaku kegiatan (Produsen, Distributor, Konsumen) dan nama kegiatannya (Produksi, Distribusi, Konsumsi).',
      ],
      tipsMengingat: [
        'PRO-duksi = Buat produk; DIS-tribusi = Kirim ke sana-sini; KON-sumsi = Makan/pakai!',
      ],
      sumberRujukan: 'Buku IPAS SD Kelas 4 – Kemdikbudristek',
      diagramType: 'none',
    },
  },
  {
    id: 'pai-sd-akhlak-mulia',
    subjectId: 'pai',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Akhlak Mulia, Kejujuran, Amanah & Hormat kepada Orang Tua/Guru',
    cpCode: 'CP-PAI-SD-B.1',
    summary: {
      intiMateri: [
        'Jujur (Shiddiq) artinya berkata dan bertindak sesuai kenyataan, tidak berbohong dan tidak menyontek saat ujian.',
        'Amanah artinya dapat dipercaya dalam menjaga titipan atau menjalankan tugas yang diberikan.',
        'Hormat dan patuh kepada orang tua serta guru adalah kewajiban mulia: berbicara dengan sopan, mendengarkan nasihat, dan mendoakan kebaikan bagi mereka.',
      ],
      rumusKunci: [
        { label: '4 Sifat Teladan', formula: 'Shiddiq (Jujur) • Amanah (Dapat Dipercaya) • Tabligh (Menyampaikan) • Fathanah (Cerdas)' },
      ],
      contohSingkat: {
        soal: 'Ketika menemukan dompet milik teman yang terjatuh di halaman sekolah, sikap jujur dan amanah yang harus dilakukan adalah...',
        langkah: [
          'Tidak mengambil isinya karena bukan hak kita.',
          'Mengembalikan dompet tersebut kepada pemiliknya atau menyerahkannya kepada guru.',
        ],
        hasil: 'Mengembalikan langsung kepada teman atau melapor ke bapak/ibu guru.',
      },
      kesalahanUmum: [
        'Menganggap amanah hanya berlaku untuk titipan barang, padahal menjaga rahasia dan menjalankan tugas piket juga termasuk amanah.',
      ],
      tipsMengingat: [
        'Jujur = Berkata apa adanya; Amanah = Jaga kepercayaan!',
      ],
      sumberRujukan: 'Buku Pendidikan Agama dan Budi Pekerti Kelas 4 – Kemdikbudristek',
      diagramType: 'none',
    },
  },
  {
    id: 'pjok-sd-gerak-dasar',
    subjectId: 'pjok',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Gerak Dasar Lokomotor, Non-Lokomotor, Manipulatif & Kebugaran',
    cpCode: 'CP-PJOK-SD-B.1',
    summary: {
      intiMateri: [
        'Gerak Lokomotor adalah gerak berpindah tempat (contoh: berjalan, berlari, melompat, berguling).',
        'Gerak Non-Lokomotor adalah gerak TIDAK berpindah tempat (contoh: membungkuk, mengayun lengan, memutar pinggang saat pemanasan).',
        'Gerak Manipulatif adalah gerak menggunakan alat/benda di luar tubuh (contoh: menendang bola, melempar bola, memukul kok).',
        'Pemanasan sebelum olahraga penting untuk menaikkan suhu otot dan mencegah cedera/kram.',
      ],
      rumusKunci: [
        { label: 'Trik 3 Gerak Dasar', formula: 'Lokomotor = Pindah tempat • Non-Lokomotor = Diam di tempat • Manipulatif = Pakai bola/alat' },
      ],
      contohSingkat: {
        soal: 'Dalam permainan sepak bola, gerakan berlari mengejar bola termasuk gerak..., sedangkan gerakan menendang bola termasuk gerak...',
        langkah: [
          'Berlari membuat tubuh berpindah tempat = Lokomotor.',
          'Menendang menggunakan alat berupa bola = Manipulatif.',
        ],
        hasil: 'Lokomotor dan Manipulatif',
      },
      kesalahanUmum: [
        'Tertukar antara Non-Lokomotor (tanpa alat, diam di tempat) dan Manipulatif (memakai bola/alat).',
      ],
      tipsMengingat: [
        'Ingat kereta LOKOMOTIF yang berjalan pindah tempat → LOKOMOTOR = Pindah Tempat!',
      ],
      sumberRujukan: 'Buku PJOK SD Kelas 4 – Kemdikbudristek',
      diagramType: 'none',
    },
  },
  {
    id: 'seni-sd-rupa-musik',
    subjectId: 'seni',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Seni Rupa (2D & 3D, Warna Primer/Sekunder) & Tempo Lagu',
    cpCode: 'CP-SENI-SD-B.1',
    summary: {
      intiMateri: [
        'Warna Primer (warna pokok) ada 3: Merah, Kuning, Biru. Warna Sekunder adalah campuran 2 warna primer (Merah + Kuning = Oranye/Jingga; Biru + Kuning = Hijau; Merah + Biru = Ungu).',
        'Karya Seni 2 Dimensi (2D) hanya punya panjang dan lebar, dilihat dari satu arah (lukisan, gambar, batik). Karya 3 Dimensi (3D) punya volume/ruang dan bisa dilihat dari segala arah (patung, vas keramik, anyaman keranjang).',
        'Tempo lagu adalah cepat atau lambatnya lagu dinyanyikan: Allegro (cepat), Moderato (sedang), Largo/Andante (lambat).',
      ],
      rumusKunci: [
        { label: 'Campuran Warna Primer', formula: 'Merah+Kuning = Jingga • Biru+Kuning = Hijau • Merah+Biru = Ungu' },
        { label: '2D vs 3D', formula: '2D = Datar (Lukisan) • 3D = Berisi/Beruang (Patung/Vas)' },
      ],
      contohSingkat: {
        soal: 'Jika kita mencampurkan cat warna biru dan kuning dengan perbandingan sama, warna sekunder yang dihasilkan adalah...',
        langkah: [
          'Biru dan kuning adalah dua warna primer.',
          'Campuran biru + kuning menghasilkan warna hijau.',
        ],
        hasil: 'Hijau',
      },
      kesalahanUmum: [
        'Menganggap warna hijau adalah warna primer, padahal hijau adalah warna sekunder hasil campuran biru + kuning.',
      ],
      tipsMengingat: [
        'Warna Primer cuma 3: Me-Ku-Bi (Merah, Kuning, Biru)!',
      ],
      sumberRujukan: 'Buku Seni Rupa & Seni Musik SD Kelas 4 – Kemdikbudristek',
      diagramType: 'none',
    },
  },
  {
    id: 'tik-sd-berpikir-komputasional',
    subjectId: 'informatika',
    jenjang: 'SD',
    kelasRange: [1, 12],
    title: 'Berpikir Komputasional, Algoritma & Keamanan Digital',
    cpCode: 'CP-INF-UMUM-1',
    summary: {
      intiMateri: [
        'Dekomposisi artinya memecah masalah besar menjadi bagian-bagian kecil agar mudah diselesaikan.',
        'Algoritma adalah urutan langkah-langkah yang jelas dan logis untuk menyelesaikan suatu tugas (seperti resep memasak).',
        'Keamanan digital: jaga kerahasiaan kata sandi (password), jangan sembarangan mengklik tautan mencurigakan, dan bersikap sopan di internet.',
      ],
      rumusKunci: [
        { label: '4 Pilar Berpikir Komputasional', formula: 'Dekomposisi • Pengenalan Pola • Abstraksi • Algoritma' },
      ],
      contohSingkat: {
        soal: 'Langkah berurutan untuk membuat teh manis (siapkan gelas → masukkan teh & gula → tuang air panas → aduk) disebut...',
        langkah: ['Urutan langkah yang jelas dan terstruktur untuk menyelesaikan tugas disebut Algoritma.'],
        hasil: 'Algoritma',
      },
      kesalahanUmum: ['Mengira algoritma hanya untuk programmer komputer, padahal langkah sehari-hari yang terurut juga algoritma.'],
      tipsMengingat: ['Algoritma = Resep Langkah Berurutan!'],
      sumberRujukan: 'Buku Informatika Kurikulum Merdeka – Kemdikbudristek',
      diagramType: 'none',
    },
  },
];

export const EXTRA_QUESTIONS: Question[] = [
  {
    id: 'q-mtk4-cacah-1',
    topicId: 'mtk-sd-bilangan-cacah',
    subjectId: 'matematika',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg',
    difficulty: 'mudah',
    cognitiveLevel: 'L1',
    prompt: 'Manakah perbandingan dua bilangan cacah yang TEPAT di bawah ini?',
    options: ['6.450 > 6.540', '7.205 < 7.250', '8.100 = 8.010', '4.999 > 5.001'],
    correctAnswer: '7.205 < 7.250',
    explanation: {
      singkat: {
        jawabanBenar: '7.205 < 7.250',
        langkah: [
          'Bandingkan mulai dari angka ribuan (sama-sama 7), ratusan (sama-sama 2).',
          'Lihat puluhannya: 0 lebih kecil daripada 5, jadi 7.205 < 7.250.',
        ],
        alasanSalah: '6.450 lebih kecil dari 6.540 karena ratusannya 4 < 5.',
        tips: 'Selalu bandingkan dari angka paling kiri (ribuan → ratusan → puluhan → satuan).',
      },
      mudah: {
        analogi: 'Tanda "<" seperti mulut buaya yang terbuka ke arah bilangan yang lebih besar (7.250).',
        langkahRinci: ['7.205 dan 7.250 sama-sama 7 ribuan 2 ratusan, tapi 05 lebih kecil dari 50.'],
      },
      kemungkinanError: 'Kurang Teliti',
    },
    sourceLabel: 'Kisi-Kisi Matematika Kelas 4 SD',
  },
  {
    id: 'q-mtk4-cacah-2',
    topicId: 'mtk-sd-bilangan-cacah',
    subjectId: 'matematika',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg_kompleks',
    difficulty: 'sedang',
    cognitiveLevel: 'L3',
    prompt: 'Pilih SEMUA pernyataan pembagian bilangan cacah yang benar! (Jawaban lebih dari satu)',
    options: ['72 ÷ 8 = 9', '84 ÷ 7 = 12', '96 ÷ 6 = 14', '100 ÷ 4 = 25'],
    correctAnswer: '72 ÷ 8 = 9, 84 ÷ 7 = 12, 100 ÷ 4 = 25',
    correctAnswers: ['72 ÷ 8 = 9', '84 ÷ 7 = 12', '100 ÷ 4 = 25'],
    explanation: {
      singkat: {
        jawabanBenar: '72 ÷ 8 = 9, 84 ÷ 7 = 12, dan 100 ÷ 4 = 25',
        langkah: [
          '9 × 8 = 72 (Benar).',
          '12 × 7 = 84 (Benar).',
          '14 × 6 = 84, bukan 96 (seharusnya 96 ÷ 6 = 16).',
          '25 × 4 = 100 (Benar).',
        ],
        alasanSalah: '96 ÷ 6 = 16, bukan 14.',
        tips: 'Uji hasil pembagian dengan mengalikannya kembali!',
      },
      mudah: {
        analogi: 'Pembagian adalah kebalikan perkalian. Cek satu-satu dengan perkalian balik.',
        langkahRinci: ['8×9=72 (benar), 7×12=84 (benar), 6×14=84 (salah), 4×25=100 (benar).'],
      },
      kemungkinanError: 'Salah Hitung',
    },
    sourceLabel: 'Kisi-Kisi Matematika Kelas 4 SD',
  },
  {
    id: 'q-mtk4-pola-1',
    topicId: 'mtk-sd-pola-bilangan',
    subjectId: 'matematika',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'isian',
    difficulty: 'sedang',
    cognitiveLevel: 'L3',
    prompt: 'Perhatikan pola bilangan mengecil berikut: 95, 88, 81, 74, ... Bilangan berikutnya adalah ...',
    correctAnswer: '67',
    explanation: {
      singkat: {
        jawabanBenar: '67',
        langkah: [
          'Setiap langkah berkurang 7 (95 - 88 = 7, 88 - 81 = 7).',
          '74 - 7 = 67.',
        ],
        alasanSalah: 'Pastikan mengurangi dengan selisih yang tepat (7).',
        tips: 'Hitung selisih dua angka berdekatan terlebih dahulu.',
      },
      mudah: {
        analogi: 'Seperti menuruni tangga 7 anak tangga setiap langkah: dari 74 turun 7 menjadi 67.',
        langkahRinci: ['74 - 7 = 67.'],
      },
      kemungkinanError: 'Salah Hitung',
    },
    sourceLabel: 'Kisi-Kisi Matematika Kelas 4 SD',
  },
  {
    id: 'q-ppkn4-1',
    topicId: 'ppkn-sd-pancasila-perumusan',
    subjectId: 'ppkn',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg',
    difficulty: 'mudah',
    cognitiveLevel: 'C1',
    prompt: 'Sidang pertama BPUPKI untuk membahas dasar negara Indonesia dilaksanakan pada tanggal ...',
    options: ['17 Agustus 1945', '29 Mei – 1 Juni 1945', '22 Juni 1945', '18 Agustus 1945'],
    correctAnswer: '29 Mei – 1 Juni 1945',
    explanation: {
      singkat: {
        jawabanBenar: '29 Mei – 1 Juni 1945',
        langkah: [
          'Sidang BPUPKI I berlangsung 29 Mei – 1 Juni 1945 membahas dasar negara.',
          '1 Juni 1945 diperingati sebagai Hari Lahir Pancasila.',
        ],
        alasanSalah: '18 Agustus 1945 adalah sidang PPKI (pengesahan UUD 1945 dan Pancasila).',
        tips: 'Ingat: BPUPKI I = akhir Mei sampai 1 Juni 1945.',
      },
      mudah: {
        analogi: 'Sebelum merdeka pada 17 Agustus, para pendiri bangsa berkumpul dulu di akhir Mei–1 Juni untuk merancang dasar negara.',
        langkahRinci: ['29 Mei (Moh. Yamin), 31 Mei (Soepomo), 1 Juni (Ir. Soekarno).'],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Kisi-Kisi Pendidikan Pancasila Kelas 4',
  },
  {
    id: 'q-ppkn4-2',
    topicId: 'ppkn-sd-sila-norma-hak',
    subjectId: 'ppkn',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg_kompleks',
    difficulty: 'sedang',
    cognitiveLevel: 'C4',
    prompt: 'Pilih SEMUA contoh perilaku yang mencerminkan Sila Kedua dan Keempat Pancasila di sekolah!',
    options: [
      'Menjenguk teman sekelas yang sedang sakit',
      'Memaksakan pendapat sendiri saat diskusi kelompok',
      'Bermusyawarah menentukan jadwal piket kelas',
      'Menghargai teman yang berbeda pendapat saat rapat kelas',
    ],
    correctAnswer:
      'Menjenguk teman sekelas yang sedang sakit, Bermusyawarah menentukan jadwal piket kelas, Menghargai teman yang berbeda pendapat saat rapat kelas',
    correctAnswers: [
      'Menjenguk teman sekelas yang sedang sakit',
      'Bermusyawarah menentukan jadwal piket kelas',
      'Menghargai teman yang berbeda pendapat saat rapat kelas',
    ],
    explanation: {
      singkat: {
        jawabanBenar: 'Menjenguk teman sakit (Sila 2), Bermusyawarah (Sila 4), dan Menghargai perbedaan pendapat (Sila 4)',
        langkah: [
          'Menjenguk teman sakit adalah wujud kemanusiaan (Sila 2).',
          'Bermusyawarah dan menghargai pendapat adalah wujud Sila 4.',
        ],
        alasanSalah: 'Memaksakan kehendak tidak sesuai nilai musyawarah.',
        tips: 'Sila 2 = peduli sesama manusia; Sila 4 = musyawarah & hormati pendapat.',
      },
      mudah: {
        analogi: 'Pilih tindakan yang rukun, peduli teman, dan adil saat berdiskusi.',
        langkahRinci: ['Tiga pilihan positif benar; memaksakan pendapat salah.'],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Kisi-Kisi Pendidikan Pancasila Kelas 4',
  },
  {
    id: 'q-bjawa4-1',
    topicId: 'bjawa-sd-prastawa-geguritan',
    subjectId: 'bjawa',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'isian',
    difficulty: 'sedang',
    cognitiveLevel: 'L2',
    prompt: 'Teknik maca geguritan kang magepokan karo ekspresi utawa penghayatan rasa (sedhih, seneng, semangat) diarani ...',
    correctAnswer: 'Wirasa',
    explanation: {
      singkat: {
        jawabanBenar: 'Wirasa',
        langkah: [
          'Wirasa asale saka tembung "rasa" (penghayatan isi lan perasaan geguritan).',
          'Wirama = intonasi/swara; Wiraga = obahing awak (gerak tubuh).',
        ],
        alasanSalah: 'Wiraga kanggo gerak awak, Wirama kanggo swara.',
        tips: 'Rasa = Wirasa!',
      },
      mudah: {
        analogi: 'Nek maca puisi sedhih kudu katon raine melu sedhih, iku jenenge nganggo "rasa" (Wirasa).',
        langkahRinci: ['Penghayatan perasaan = Wirasa.'],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Kisi-Kisi Bahasa Jawa Kelas 4',
  },
  {
    id: 'q-bjawa4-3',
    topicId: 'bjawa-sd-aksara-jawa',
    subjectId: 'bjawa',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg',
    difficulty: 'mudah',
    cognitiveLevel: 'L1',
    prompt: 'Sandhangan swara ing aksara Jawa kang fungsine ngowahi swara dadi "i" (kayata ing tembung "siji") yaiku ...',
    options: ['Suku', 'Wulu', 'Taling', 'Pepet'],
    correctAnswer: 'Wulu',
    explanation: {
      singkat: {
        jawabanBenar: 'Wulu',
        langkah: [
          'Wulu manggon ing ndhuwur aksara, swarane "i".',
          'Suku = "u", Taling = "é", Pepet = "ê".',
        ],
        alasanSalah: 'Suku kanggo swara "u", dudu "i".',
        tips: 'Wulu (bunder cilik ing ndhuwur) = i.',
      },
      mudah: {
        analogi: 'Ing tembung "siji", huruf "i" ana ing ndhuwur kaya titik/bunderan cilik (wulu).',
        langkahRinci: ['Swara "i" = Wulu.'],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Kisi-Kisi Bahasa Jawa Kelas 4',
  },
  {
    id: 'q-ips-sd-1',
    topicId: 'ips-sd-kenampakan-alam',
    subjectId: 'ips',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg',
    difficulty: 'mudah',
    prompt: 'Kegiatan menyalurkan atau mengantarkan beras dari petani di desa ke toko-toko di kota disebut kegiatan ...',
    options: ['Produksi', 'Distribusi', 'Konsumsi', 'Koperasi'],
    correctAnswer: 'Distribusi',
    explanation: {
      singkat: {
        jawabanBenar: 'Distribusi',
        langkah: [
          'Produksi = menghasilkan barang; Distribusi = menyalurkan barang; Konsumsi = memakai barang.',
        ],
        alasanSalah: 'Produksi dilakukan oleh petani saat menanam padi.',
        tips: 'Ingat P-D-K: Produksi (Buat), Distribusi (Kirim), Konsumsi (Makan/Pakai).',
      },
      mudah: {
        analogi: 'Kurir paket yang mengantar barang dari penjual ke pembeli sedang melakukan Distribusi.',
        langkahRinci: ['Mengantar/menyalurkan barang = Distribusi.'],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Bank Soal IPAS/IPS SiapTes',
  },
  {
    id: 'q-pai-sd-1',
    topicId: 'pai-sd-akhlak-mulia',
    subjectId: 'pai',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg',
    difficulty: 'mudah',
    prompt: 'Sikap menjaga barang titipan teman dengan baik dan mengembalikannya secara utuh disebut sikap ...',
    options: ['Amanah', 'Takabur', 'Hasad', 'Riya'],
    correctAnswer: 'Amanah',
    explanation: {
      singkat: {
        jawabanBenar: 'Amanah',
        langkah: ['Amanah artinya dapat dipercaya dalam menjaga titipan maupun tanggung jawab.'],
        alasanSalah: 'Takabur = sombong; Hasad = dengki; Riya = pamer.',
        tips: 'Amanah = Dapat dipercaya (menjaga titipan dengan aman).',
      },
      mudah: {
        analogi: 'Kata "Amanah" mirip kata "Aman": barang yang dititipkan pada orang amanah pasti aman!',
        langkahRinci: ['Menjaga titipan dengan dapat dipercaya = Amanah.'],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Bank Soal PAI SiapTes',
  },
  {
    id: 'q-pjok-sd-1',
    topicId: 'pjok-sd-gerak-dasar',
    subjectId: 'pjok',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg',
    difficulty: 'mudah',
    prompt: 'Gerakan berlari dan melompat dalam olahraga termasuk jenis gerak dasar ... karena tubuh berpindah tempat.',
    options: ['Lokomotor', 'Non-lokomotor', 'Manipulatif', 'Statis'],
    correctAnswer: 'Lokomotor',
    explanation: {
      singkat: {
        jawabanBenar: 'Lokomotor',
        langkah: ['Gerak lokomotor adalah gerak yang menyebabkan tubuh berpindah dari satu titik ke titik lain.'],
        alasanSalah: 'Non-lokomotor dilakukan di tempat tanpa berpindah.',
        tips: 'Ingat kereta Lokomotif yang bergerak pindah tempat → Lokomotor!',
      },
      mudah: {
        analogi: 'Kalau kakimu melangkah pindah posisi (jalan, lari, lompat), itu pasti Lokomotor.',
        langkahRinci: ['Berpindah tempat = Lokomotor.'],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Bank Soal PJOK SiapTes',
  },
  {
    id: 'q-seni-sd-1',
    topicId: 'seni-sd-rupa-musik',
    subjectId: 'seni',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg',
    difficulty: 'mudah',
    prompt: 'Manakah di bawah ini yang termasuk kelompok tiga Warna Primer (warna pokok)?',
    options: [
      'Merah, Kuning, Biru',
      'Hijau, Ungu, Jingga',
      'Hitam, Putih, Abu-abu',
      'Merah, Hijau, Cokelat',
    ],
    correctAnswer: 'Merah, Kuning, Biru',
    explanation: {
      singkat: {
        jawabanBenar: 'Merah, Kuning, Biru',
        langkah: ['Warna primer adalah warna dasar yang tidak dihasilkan dari campuran warna lain, yaitu Merah, Kuning, dan Biru.'],
        alasanSalah: 'Hijau, Ungu, dan Jingga adalah warna sekunder.',
        tips: 'Ingat singkatan Me-Ku-Bi (Merah, Kuning, Biru)!',
      },
      mudah: {
        analogi: 'Dari 3 cat dasar Me-Ku-Bi (Merah, Kuning, Biru), kamu bisa mencampur dan membuat warna-warna lainnya!',
        langkahRinci: ['Warna primer = Merah, Kuning, Biru.'],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Bank Soal Seni Budaya SiapTes',
  },
];
