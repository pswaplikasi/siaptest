import { SubjectId, Topic, Question } from '../types';
import { EXTRA_TOPICS, EXTRA_QUESTIONS } from './extraCurriculum';

export const SUBJECTS: {
  id: SubjectId;
  name: string;
  shortName: string;
  color: string;
  bgLight: string;
  description: string;
}[] = [
  {
    id: 'matematika',
    name: 'Matematika',
    shortName: 'MTK',
    color: '#2563EB',
    bgLight: '#EFF6FF',
    description: 'Berhitung, logika, pecahan, aljabar, dan geometri.',
  },
  {
    id: 'ipa',
    name: 'Ilmu Pengetahuan Alam',
    shortName: 'IPA',
    color: '#059669',
    bgLight: '#ECFDF5',
    description: 'Alam sekitar, energi, makhluk hidup, fisika, dan biologi.',
  },
  {
    id: 'bindo',
    name: 'Bahasa Indonesia',
    shortName: 'B. Indo',
    color: '#D97706',
    bgLight: '#FFFBEB',
    description: 'Membaca pemahaman, ide pokok, ejaan, dan sastra.',
  },
  {
    id: 'bing',
    name: 'Bahasa Inggris',
    shortName: 'B. Ing',
    color: '#7C3AED',
    bgLight: '#F5F3FF',
    description: 'Kosakata, tata bahasa (grammar), dan pemahaman bacaan.',
  },
  {
    id: 'ppkn',
    name: 'Pendidikan Pancasila',
    shortName: 'Pancasila',
    color: '#DC2626',
    bgLight: '#FEF2F2',
    description: 'Nilai Pancasila, perumusan dasar negara, norma, hak & kewajiban.',
  },
  {
    id: 'bjawa',
    name: 'Bahasa Jawa',
    shortName: 'B. Jawa',
    color: '#0D9488',
    bgLight: '#F0FDFA',
    description: 'Teks prastawa, geguritan, cerita rakyat, dan aksara Jawa.',
  },
  {
    id: 'ips',
    name: 'Ilmu Pengetahuan Sosial (IPS/IPAS)',
    shortName: 'IPS',
    color: '#EA580C',
    bgLight: '#FFF7ED',
    description: 'Sejarah, geografi, ekonomi, sosial, dan budaya nusantara.',
  },
  {
    id: 'pai',
    name: 'Pendidikan Agama & Budi Pekerti',
    shortName: 'PAI',
    color: '#16A34A',
    bgLight: '#F0FDF4',
    description: 'Akhlak mulia, ibadah, sejarah, dan pemahaman kitab suci.',
  },
  {
    id: 'pjok',
    name: 'PJOK (Olahraga & Kesehatan)',
    shortName: 'PJOK',
    color: '#0284C7',
    bgLight: '#F0F9FF',
    description: 'Gerak dasar, kebugaran jasmani, olahraga, dan pola hidup sehat.',
  },
  {
    id: 'seni',
    name: 'Seni Budaya & Prakarya',
    shortName: 'Seni',
    color: '#DB2777',
    bgLight: '#FDF2F8',
    description: 'Seni rupa, seni musik, seni tari, dan keterampilan prakarya.',
  },
  {
    id: 'informatika',
    name: 'Informatika / TIK',
    shortName: 'TIK',
    color: '#0891B2',
    bgLight: '#ECFEFF',
    description: 'Logika komputer, berpikir komputasional, algoritma, dan literasi digital.',
  },
];

export const TOPICS: Topic[] = [
  ...EXTRA_TOPICS,
  // ======================== MATEMATIKA ========================
  {
    id: 'mtk-sd-pecahan',
    subjectId: 'matematika',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Pecahan, Desimal, dan Persen',
    cpCode: 'CP-MTK-SD-C.1',
    summary: {
      intiMateri: [
        'Pecahan menunjukkan bagian dari keseluruhan yang sama besar. Angka di atas disebut pembilang, angka di bawah disebut penyebut.',
        'Untuk menjumlah atau mengurang pecahan, penyebut harus disamakan terlebih dahulu (cari KPK-nya).',
        'Persen (%) artinya per seratus. Jadi 25% sama dengan 25/100 atau 1/4.',
      ],
      rumusKunci: [
        { label: 'Penjumlahan Beda Penyebut', formula: 'a/b + c/d = (a×d + c×b) / (b×d)' },
        { label: 'Perkalian Pecahan', formula: 'a/b × c/d = (a×c) / (b×d)', note: 'Langsung kalikan atas dengan atas, bawah dengan bawah.' },
        { label: 'Ubah ke Persen', formula: 'Pecahan × 100%' },
      ],
      contohSingkat: {
        soal: 'Hitung hasil dari 1/2 + 1/4!',
        langkah: [
          'Penyebutnya adalah 2 dan 4. KPK dari 2 dan 4 adalah 4.',
          'Ubah 1/2 menjadi 2/4 (kalikan pembilang dan penyebut dengan 2).',
          'Jumlahkan pembilangnya: 2/4 + 1/4 = 3/4.',
        ],
        hasil: '3/4',
      },
      kesalahanUmum: [
        'Langsung menjumlahkan penyebut: 1/2 + 1/4 ditulis 2/6 (SALAH!).',
        'Lupa menyederhanakan pecahan akhir, misalnya 4/8 seharusnya disederhanakan menjadi 1/2.',
      ],
      tipsMengingat: [
        'Bayangkan pizza! 1/2 pizza ditambah 1/4 pizza pasti jadi 3/4 pizza, bukan 2/6.',
        'Ingat: penyebut = teman bawah yang harus akur (sama) sebelum ditambah atau dikurang.',
      ],
      sumberRujukan: 'Buku Matematika Kelas 6 SD – Kemdikbudristek (Kurikulum Merdeka)',
      diagramType: 'pecahan',
    },
  },
  {
    id: 'mtk-sd-bangun-ruang',
    subjectId: 'matematika',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Bangun Ruang (Kubus, Balok, Tabung)',
    cpCode: 'CP-MTK-SD-C.2',
    summary: {
      intiMateri: [
        'Bangun ruang adalah bangun 3 dimensi yang memiliki isi (volume) dan luas permukaan.',
        'Kubus memiliki 6 sisi berbentuk persegi yang ukurannya sama persis.',
        'Balok memiliki 3 pasang sisi berbentuk persegi panjang (panjang, lebar, tinggi).',
      ],
      rumusKunci: [
        { label: 'Volume Kubus', formula: 'V = s × s × s = s³' },
        { label: 'Volume Balok', formula: 'V = p × l × t' },
        { label: 'Volume Tabung', formula: 'V = π × r² × t', note: 'π = 22/7 atau 3,14' },
      ],
      contohSingkat: {
        soal: 'Sebuah akuarium balok panjang 10 cm, lebar 5 cm, tinggi 4 cm. Berapa volumenya?',
        langkah: [
          'Gunakan rumus V = p × l × t.',
          'Masukkan angka: V = 10 × 5 × 4.',
          '10 × 5 = 50, lalu 50 × 4 = 200.',
        ],
        hasil: '200 cm³',
      },
      kesalahanUmum: [
        'Tertukar antara rumus luas permukaan dan rumus volume.',
        'Lupa menulis satuan kubik (cm³) untuk volume.',
      ],
      tipsMengingat: [
        'Volume hampir selalu: Luas Alas × Tinggi!',
      ],
      sumberRujukan: 'BSE Matematika SD Kelas 6 – Kemdikbudristek',
      diagramType: 'bangun_ruang',
    },
  },
  {
    id: 'mtk-smp-aljabar',
    subjectId: 'matematika',
    jenjang: 'SMP',
    kelasRange: [7, 9],
    title: 'Persamaan Linear & Aljabar Dasar',
    cpCode: 'CP-MTK-SMP-D.1',
    summary: {
      intiMateri: [
        'Aljabar menggunakan huruf (variabel, misalnya x atau y) untuk mewakili nilai yang belum diketahui.',
        'Suku sejenis adalah suku yang memiliki variabel dan pangkat yang sama (contoh: 3x dan 5x bisa dijumlahkan menjadi 8x).',
        'Dalam persamaan linear satu variabel (PLSV), kedua ruas harus selalu seimbang seperti timbangan.',
      ],
      rumusKunci: [
        { label: 'Bentuk Umum PLSV', formula: 'ax + b = c  ⇒  x = (c - b) / a' },
        { label: 'Sifat Distributif', formula: 'a(b + c) = ab + ac' },
      ],
      contohSingkat: {
        soal: 'Tentukan nilai x dari 3x + 5 = 20.',
        langkah: [
          'Kurangi kedua ruas dengan 5: 3x = 20 - 5.',
          'Didapat 3x = 15.',
          'Bagi kedua ruas dengan 3: x = 15 / 3 = 5.',
        ],
        hasil: 'x = 5',
      },
      kesalahanUmum: [
        'Lupa mengubah tanda (+ menjadi -, atau - menjadi +) saat memindahkan suku ke ruas lain.',
        'Menjumlahkan suku tidak sejenis, misalnya 2x + 3 ditulis 5x (SALAH!).',
      ],
      tipsMengingat: [
        'Anggap tanda "=" seperti jembatan: yang menyeberang jembatan tandanya berubah!',
      ],
      sumberRujukan: 'Buku Matematika SMP Kelas 7 & 8 – Kemdikbudristek',
      diagramType: 'aljabar',
    },
  },
  {
    id: 'mtk-smp-pythagoras',
    subjectId: 'matematika',
    jenjang: 'SMP',
    kelasRange: [7, 9],
    title: 'Teorema Pythagoras',
    cpCode: 'CP-MTK-SMP-D.2',
    summary: {
      intiMateri: [
        'Teorema Pythagoras hanya berlaku pada segitiga siku-siku.',
        'Sisi miring (hipotenusa) selalu berada di depan sudut siku-siku dan merupakan sisi terpanjang.',
        'Tripel Pythagoras yang sering keluar di tes: (3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25).',
      ],
      rumusKunci: [
        { label: 'Mencari Sisi Miring (c)', formula: 'c² = a² + b²' },
        { label: 'Mencari Sisi Tegak (a)', formula: 'a² = c² - b²' },
      ],
      contohSingkat: {
        soal: 'Segitiga siku-siku memiliki sisi alas 6 cm dan tinggi 8 cm. Berapa sisi miringnya?',
        langkah: [
          'c² = 6² + 8² = 36 + 64 = 100.',
          'c = √100 = 10.',
        ],
        hasil: '10 cm',
      },
      kesalahanUmum: [
        'Menjumlahkan kuadrat sisi miring dan sisi tegak padahal yang dicari sisi tegak.',
        'Lupa menarik akar kuadrat di langkah terakhir.',
      ],
      tipsMengingat: [
        'Hafalkan kelipatan (3, 4, 5) seperti (6, 8, 10) dan (9, 12, 15) agar cepat menjawab soal pilihan ganda!',
      ],
      sumberRujukan: 'Buku Matematika SMP Kelas 8 – Kemdikbudristek',
      diagramType: 'none',
    },
  },
  {
    id: 'mtk-sma-turunan',
    subjectId: 'matematika',
    jenjang: 'SMA',
    kelasRange: [10, 12],
    title: 'Limit & Turunan Fungsi Aljabar',
    cpCode: 'CP-MTK-SMA-F.1',
    summary: {
      intiMateri: [
        'Turunan pertama f\'(x) menyatakan laju perubahan sesaat atau gradien garis singgung kurva di titik x.',
        'Untuk fungsi pangkat f(x) = axⁿ, turunan pertamanya menurunkan pangkat ke depan dan mengurangi pangkatnya dengan 1.',
        'Titik stasioner (maksimum/minimum lokal) tercapai ketika f\'(x) = 0.',
      ],
      rumusKunci: [
        { label: 'Aturan Pangkat', formula: 'f(x) = axⁿ  ⇒  f\'(x) = a·n·xⁿ⁻¹' },
        { label: 'Turunan Konstanta', formula: 'f(x) = c  ⇒  f\'(x) = 0' },
      ],
      contohSingkat: {
        soal: 'Tentukan turunan pertama dari f(x) = 3x² + 4x - 7.',
        langkah: [
          'Turunan 3x² adalah 3·2·x²⁻¹ = 6x.',
          'Turunan 4x adalah 4·1·x⁰ = 4.',
          'Turunan konstanta -7 adalah 0.',
        ],
        hasil: 'f\'(x) = 6x + 4',
      },
      kesalahanUmum: [
        'Lupa bahwa turunan konstanta adalah 0, bukan tetap ditulis.',
        'Salah mengurangi pangkat pada pangkat negatif atau pecahan.',
      ],
      tipsMengingat: [
        'Prinsip "Turun Pangkat": pangkat turun jadi pengali, lalu pangkat berkurang 1.',
      ],
      sumberRujukan: 'Matematika Tingkat Lanjut SMA Kelas 11 – Kemdikbudristek',
      diagramType: 'none',
    },
  },

  // ======================== IPA ========================
  {
    id: 'ipa-sd-siklus-air',
    subjectId: 'ipa',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Siklus Air & Pelestarian Lingkungan',
    cpCode: 'CP-IPA-SD-C.1',
    summary: {
      intiMateri: [
        'Siklus air (daur air) adalah perputaran air secara terus-menerus dari bumi ke atmosfer dan kembali ke bumi.',
        'Tahapan utama: Evaporasi (penguapan dari laut/sungai), Transpirasi (penguapan dari tumbuhan), Kondensasi (pembentukan awan), dan Presipitasi (turunnya hujan).',
        'Infiltrasi adalah meresapnya air hujan ke dalam pori-pori tanah menjadi air tanah.',
      ],
      rumusKunci: [
        { label: 'Evaporasi', formula: 'Air cair + panas matahari → Uap air' },
        { label: 'Kondensasi', formula: 'Uap air + suhu dingin → Titik-titik air (awan)' },
      ],
      contohSingkat: {
        soal: 'Proses berubahnya uap air menjadi awan di langit disebut...',
        langkah: [
          'Uap air naik ke udara yang lebih dingin.',
          'Uap air mengembun menjadi titik-titik air kecil membentuk awan.',
          'Proses mengembun disebut kondensasi.',
        ],
        hasil: 'Kondensasi',
      },
      kesalahanUmum: [
        'Tertukar antara Evaporasi (menguap) dan Kondensasi (mengembun/jadi awan).',
      ],
      tipsMengingat: [
        'E-K-P: Evaporasi (naik), Kondensasi (kumpul jadi awan), Presipitasi (pulang jadi hujan).',
      ],
      sumberRujukan: 'IPAS Kelas 5 SD – Kemdikbudristek (Kurikulum Merdeka)',
      diagramType: 'siklus_air',
    },
  },
  {
    id: 'ipa-smp-gaya',
    subjectId: 'ipa',
    jenjang: 'SMP',
    kelasRange: [7, 9],
    title: 'Gaya, Gerak & Hukum Newton',
    cpCode: 'CP-IPA-SMP-D.1',
    summary: {
      intiMateri: [
        'Gaya adalah tarikan atau dorongan yang dapat mengubah bentuk, arah, atau kecepatan benda.',
        'Hukum I Newton (Kelembaman): benda diam tetap diam, benda bergerak lurus beraturan tetap bergerak jika resultan gaya = 0.',
        'Hukum II Newton: percepatan benda berbanding lurus dengan gaya dan berbanding terbalik dengan massanya.',
      ],
      rumusKunci: [
        { label: 'Hukum II Newton', formula: 'F = m × a', note: 'F = gaya (N), m = massa (kg), a = percepatan (m/s²)' },
        { label: 'Gaya Berat', formula: 'w = m × g', note: 'g ≈ 10 m/s² atau 9,8 m/s²' },
      ],
      contohSingkat: {
        soal: 'Benda bermassa 4 kg didorong dengan percepatan 3 m/s². Berapa gayanya?',
        langkah: [
          'Diketahui m = 4 kg, a = 3 m/s².',
          'Gunakan rumus F = m × a = 4 × 3 = 12.',
        ],
        hasil: '12 Newton (N)',
      },
      kesalahanUmum: [
        'Tertukar antara massa (kg) dan berat (Newton).',
        'Lupa menjumlahkan/mengurangkan gaya yang berlawanan arah sebelum menghitung percepatan.',
      ],
      tipsMengingat: [
        'Ingat segitiga rumus F = m × a. Jika mencari a, tutup a → F dibagi m!',
      ],
      sumberRujukan: 'IPA SMP Kelas 8 – Kemdikbudristek',
      diagramType: 'none',
    },
  },
  {
    id: 'ipa-sma-sel',
    subjectId: 'ipa',
    jenjang: 'SMA',
    kelasRange: [10, 12],
    title: 'Struktur Sel & Organel',
    cpCode: 'CP-BIO-SMA-F.1',
    summary: {
      intiMateri: [
        'Sel adalah unit struktural dan fungsional terkecil penyusun makhluk hidup.',
        'Sel prokariotik (bakteri) tidak memiliki membran inti, sedangkan sel eukariotik (hewan/tumbuhan) memiliki membran inti.',
        'Mitokondria berperan menghasilkan energi (ATP) melalui respirasi seluler.',
      ],
      rumusKunci: [
        { label: 'Respirasi Sel (Mitokondria)', formula: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP' },
      ],
      contohSingkat: {
        soal: 'Organel sel tumbuhan yang tidak dimiliki sel hewan adalah...',
        langkah: [
          'Sel tumbuhan memiliki dinding sel (selulosa), kloroplas (untuk fotosintesis), dan vakuola besar.',
          'Sel hewan tidak memiliki dinding sel maupun kloroplas.',
        ],
        hasil: 'Dinding sel dan kloroplas',
      },
      kesalahanUmum: [
        'Mengira sentriol hanya ada di tumbuhan, padahal sentriol khas pada sel hewan.',
      ],
      tipsMengingat: [
        'Mitokondria = "Mesin Pembangkit Listrik" sel; Ribosom = "Pabrik Protein".',
      ],
      sumberRujukan: 'Biologi SMA Kelas 11 – Kemdikbudristek',
      diagramType: 'none',
    },
  },

  // ======================== BAHASA INDONESIA ========================
  {
    id: 'bindo-sd-idepokok',
    subjectId: 'bindo',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Ide Pokok & Kalimat Utama Paragraf',
    cpCode: 'CP-IND-SD-C.1',
    summary: {
      intiMateri: [
        'Ide pokok adalah gagasan utama yang menjadi inti pembahasan dalam sebuah paragraf.',
        'Kalimat utama adalah kalimat yang memuat ide pokok. Letaknya bisa di awal (deduktif) atau di akhir (induktif).',
        'Kalimat penjelas berfungsi mendukung atau memberi contoh dari kalimat utama.',
      ],
      rumusKunci: [
        { label: 'Paragraf Deduktif', formula: 'Kalimat Utama di AWAL paragraf' },
        { label: 'Paragraf Induktif', formula: 'Kalimat Utama di AKHIR paragraf' },
      ],
      contohSingkat: {
        soal: 'Tentukan kalimat utama: "Sarapan sangat penting bagi anak sekolah. Dengan sarapan, otak mendapat energi untuk berkonsentrasi. Anak yang sarapan juga tidak mudah lemas saat belajar."',
        langkah: [
          'Kalimat pertama menyatakan inti: sarapan sangat penting.',
          'Kalimat kedua dan ketiga menjelaskan alasannya.',
        ],
        hasil: 'Sarapan sangat penting bagi anak sekolah.',
      },
      kesalahanUmum: [
        'Memilih kalimat penjelas yang panjang sebagai ide pokok.',
      ],
      tipsMengingat: [
        'Tanyakan pada dirimu: "Paragraf ini sedang membicarakan apa secara garis besar?"',
      ],
      sumberRujukan: 'Bahasa Indonesia SD Kelas 5 & 6 – Kemdikbudristek',
      diagramType: 'none',
    },
  },
  {
    id: 'bindo-smp-majas',
    subjectId: 'bindo',
    jenjang: 'SMP',
    kelasRange: [7, 9],
    title: 'Majas & Teks Eksposisi',
    cpCode: 'CP-IND-SMP-D.1',
    summary: {
      intiMateri: [
        'Majas adalah gaya bahasa kiasan untuk memperindah kalimat dan memperkuat makna.',
        'Majas Personifikasi mengumpamakan benda mati seolah-olah hidup seperti manusia.',
        'Teks eksposisi bertujuan memaparkan informasi dan argumen secara objektif dan logis.',
      ],
      rumusKunci: [
        { label: 'Personifikasi', formula: 'Benda mati bertingkah seperti manusia (cth: angin berbisik)' },
        { label: 'Hiperbola', formula: 'Melebih-lebihkan kenyataan (cth: suaranya menggelegar membelah langit)' },
      ],
      contohSingkat: {
        soal: '"Daun-daun kelapa melambai-lambai menyambut kedatangan kami." Kalimat tersebut menggunakan majas...',
        langkah: [
          'Daun kelapa adalah tumbuhan (bukan manusia).',
          '"Melambai-lambai menyambut" adalah perilaku manusia.',
        ],
        hasil: 'Majas Personifikasi',
      },
      kesalahanUmum: [
        'Tertukar antara metafora (perbandingan langsung) dan simile (memakai kata bagai/seperti).',
      ],
      tipsMengingat: [
        'Person = orang → Personifikasi = benda dibuat seperti orang!',
      ],
      sumberRujukan: 'Bahasa Indonesia SMP Kelas 8 – Kemdikbudristek',
      diagramType: 'none',
    },
  },
  {
    id: 'bindo-sma-efektif',
    subjectId: 'bindo',
    jenjang: 'SMA',
    kelasRange: [10, 12],
    title: 'Kalimat Efektif & Penalaran Bacaan',
    cpCode: 'CP-IND-SMA-F.1',
    summary: {
      intiMateri: [
        'Kalimat efektif memiliki struktur jelas (minimal Subjek dan Predikat), hemat kata (tidak pleonasme), dan logis.',
        'Hindari penggunaan kata depan ("di", "bagi", "untuk") di awal subjek karena membuat kalimat kehilangan subjeknya.',
        'Kata baku mengikuti KBBI dan PUEBI/EYD V.',
      ],
      rumusKunci: [
        { label: 'Syarat Kalimat Efektif', formula: 'Minimal S + P, Hemat, Paralel, Logis' },
      ],
      contohSingkat: {
        soal: 'Perbaiki kalimat: "Para siswa-siswa diharapkan agar supaya hadir tepat waktu."',
        langkah: [
          '"Para siswa-siswa" bermakna jamak ganda (tidak hemat) → cukup "Para siswa".',
          '"agar supaya" bersinonim ganda → cukup "agar".',
        ],
        hasil: 'Para siswa diharapkan hadir tepat waktu.',
      },
      kesalahanUmum: [
        'Menganggap kalimat panjang selalu lebih baik, padahal kehematan kata adalah kunci kalimat efektif.',
      ],
      tipsMengingat: [
        'Cek 3 hal: Ada Subjek-Predikat? Ada kata dobel makna? Kata bakunya benar?',
      ],
      sumberRujukan: 'Bahasa Indonesia SMA Kelas 11 – Kemdikbudristek & EYD V',
      diagramType: 'none',
    },
  },

  // ======================== BAHASA INGGRIS ========================
  {
    id: 'bing-sd-present',
    subjectId: 'bing',
    jenjang: 'SD',
    kelasRange: [4, 6],
    title: 'Simple Present Tense & Daily Activities',
    cpCode: 'CP-ENG-SD-C.1',
    summary: {
      intiMateri: [
        'Simple Present Tense digunakan untuk kebiasaan sehari-hari (daily routines) dan fakta umum.',
        'Jika subjeknya He, She, It (tunggal), kata kerja ditambah -s atau -es.',
        'Untuk kalimat negatif, gunakan "do not (don\'t)" untuk I/You/We/They dan "does not (doesn\'t)" untuk He/She/It.',
      ],
      rumusKunci: [
        { label: 'Positif (He/She/It)', formula: 'Subject + Verb-s/es + Object' },
        { label: 'Positif (I/You/We/They)', formula: 'Subject + Verb 1 + Object' },
      ],
      contohSingkat: {
        soal: 'Lengkapi: "Rina ___ (go) to school every morning."',
        langkah: [
          'Subjek adalah "Rina" (sama dengan She, orang ketiga tunggal).',
          'Kata kerja "go" ditambah -es menjadi "goes".',
        ],
        hasil: 'goes',
      },
      kesalahanUmum: [
        'Menulis "She doesn\'t goes" — setelah doesn\'t, kata kerja kembali ke bentuk dasar (go).',
      ],
      tipsMengingat: [
        'He, She, It suka huruf "S"! Kalau sudah ada "does", huruf S pindah ke "does", jadi verb-nya polos lagi.',
      ],
      sumberRujukan: 'My Next Words Grade 6 – Kemdikbudristek',
      diagramType: 'none',
    },
  },
  {
    id: 'bing-smp-past',
    subjectId: 'bing',
    jenjang: 'SMP',
    kelasRange: [7, 9],
    title: 'Simple Past Tense & Recount Text',
    cpCode: 'CP-ENG-SMP-D.1',
    summary: {
      intiMateri: [
        'Simple Past Tense menceritakan kejadian yang sudah selesai di masa lampau (yesterday, last week, two days ago).',
        'Kalimat positif memakai Verb 2 (regular: +ed seperti walked; irregular: went, ate, saw).',
        'Kalimat negatif dan tanya memakai "did" dan kata kerja kembali ke Verb 1.',
      ],
      rumusKunci: [
        { label: 'Kalimat Positif', formula: 'Subject + Verb 2 + Object' },
        { label: 'Kalimat Negatif', formula: 'Subject + did not (didn\'t) + Verb 1' },
      ],
      contohSingkat: {
        soal: 'Ubah ke bentuk lampau: "We visit Bali last holiday."',
        langkah: [
          'Penanda waktu adalah "last holiday" (lampau).',
          'Verb 2 dari "visit" (regular verb) adalah "visited".',
        ],
        hasil: 'We visited Bali last holiday.',
      },
      kesalahanUmum: [
        'Memakai Verb 2 setelah kata "did" atau "didn\'t" (contoh salah: Did you went?).',
      ],
      tipsMengingat: [
        '"Did" itu sudah masa lalu, jadi kata kerjanya cukup Verb 1 saja!',
      ],
      sumberRujukan: 'English for Nusantara SMP Kelas 8 – Kemdikbudristek',
      diagramType: 'none',
    },
  },
  {
    id: 'bing-sma-passive',
    subjectId: 'bing',
    jenjang: 'SMA',
    kelasRange: [10, 12],
    title: 'Passive Voice & Reading Inference',
    cpCode: 'CP-ENG-SMA-F.1',
    summary: {
      intiMateri: [
        'Passive Voice menekankan pada objek yang dikenai tindakan, bukan pelakunya.',
        'Pola wajib kalimat pasif adalah: to be (sesuai tenses) + Verb 3 (Past Participle).',
        'Reading inference menuntut pembaca menyimpulkan informasi tersirat berdasarkan petunjuk teks.',
      ],
      rumusKunci: [
        { label: 'Present Passive', formula: 'Subject + is/am/are + Verb 3' },
        { label: 'Past Passive', formula: 'Subject + was/were + Verb 3' },
      ],
      contohSingkat: {
        soal: 'Ubah ke pasif: "The chef cooked the soup."',
        langkah: [
          'Objek "The soup" menjadi subjek di depan.',
          'Kalimat aktif berbentuk Past Tense ("cooked"), sehingga to be lampau untuk "the soup" adalah "was".',
          'Verb 3 dari cook adalah "cooked".',
        ],
        hasil: 'The soup was cooked by the chef.',
      },
      kesalahanUmum: [
        'Menggunakan Verb 1 atau Verb-ing setelah "to be" pada kalimat pasif.',
      ],
      tipsMengingat: [
        'Pasif = BE + V3. Tidak ada V3, bukan pasif!',
      ],
      sumberRujukan: 'Bahasa Inggris SMA Kelas 11 – Kemdikbudristek',
      diagramType: 'none',
    },
  },
];

export const STATIC_QUESTIONS: Question[] = [
  ...EXTRA_QUESTIONS,
  // Matematika SD
  {
    id: 'q-mtk-sd-1',
    topicId: 'mtk-sd-pecahan',
    subjectId: 'matematika',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg',
    difficulty: 'mudah',
    prompt: 'Hasil paling sederhana dari 2/8 + 3/8 adalah ...',
    options: ['5/16', '5/8', '6/8', '1/2'],
    correctAnswer: '5/8',
    explanation: {
      singkat: {
        jawabanBenar: '5/8',
        langkah: [
          'Penyebut kedua pecahan sudah sama, yaitu 8.',
          'Jumlahkan pembilangnya saja: 2 + 3 = 5.',
          'Jadi hasilnya adalah 5/8 (sudah paling sederhana).',
        ],
        alasanSalah: '5/16 salah karena ikut menjumlahkan penyebut (8 + 8).',
        tips: 'Kalau penyebut sudah sama, penyebutnya tetap, jangan dijumlahkan!',
      },
      mudah: {
        analogi: 'Bayangkan kue dipotong jadi 8 bagian sama besar. Kamu makan 2 potong, lalu makan lagi 3 potong. Totalnya kamu makan 5 dari 8 potong kue (5/8).',
        langkahRinci: [
          'Langkah 1: Cek angka di bawah garis (penyebut). Keduanya sama-sama 8.',
          'Langkah 2: Tambahkan angka di atas garis: 2 + 3 = 5.',
          'Langkah 3: Tulis hasilnya dengan penyebut 8 → 5/8.',
        ],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes (Kurikulum Merdeka)',
  },
  {
    id: 'q-mtk-sd-2',
    topicId: 'mtk-sd-pecahan',
    subjectId: 'matematika',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg',
    difficulty: 'sedang',
    prompt: 'Bentuk persen dari pecahan 3/4 adalah ...',
    options: ['34%', '50%', '75%', '80%'],
    correctAnswer: '75%',
    explanation: {
      singkat: {
        jawabanBenar: '75%',
        langkah: [
          'Kalikan pecahan dengan 100%: (3/4) × 100%.',
          '100 dibagi 4 sama dengan 25.',
          '3 × 25 = 75, jadi 75%.',
        ],
        alasanSalah: '34% salah karena hanya menggabungkan angka 3 dan 4.',
        tips: 'Hafalkan pasangan cepat: 1/4 = 25%, 2/4 = 50%, 3/4 = 75%.',
      },
      mudah: {
        analogi: 'Jika uang Rp100 dibagi 4 bagian sama rata, setiap bagian nilainya Rp25. Karena pembilangnya 3, ambil 3 bagian: 25 + 25 + 25 = 75 (75%).',
        langkahRinci: [
          'Ubah penyebut 4 menjadi 100 dengan mengalikan 25.',
          'Pembilang 3 juga harus dikalikan 25 → 3 × 25 = 75.',
          '75/100 artinya 75%.',
        ],
      },
      kemungkinanError: 'Salah Hitung',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },
  {
    id: 'q-mtk-sd-3',
    topicId: 'mtk-sd-bangun-ruang',
    subjectId: 'matematika',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg',
    difficulty: 'mudah',
    prompt: 'Sebuah kubus memiliki panjang rusuk 5 cm. Volume kubus tersebut adalah ...',
    options: ['25 cm³', '75 cm³', '125 cm³', '150 cm³'],
    correctAnswer: '125 cm³',
    explanation: {
      singkat: {
        jawabanBenar: '125 cm³',
        langkah: [
          'Rumus volume kubus adalah V = s × s × s.',
          'V = 5 × 5 × 5 = 25 × 5 = 125 cm³.',
        ],
        alasanSalah: '25 cm³ adalah luas satu sisi (5 × 5), bukan volume. 150 cm³ adalah luas permukaan (6 × 25).',
        tips: 'Kubus punya 3 dimensi (panjang, lebar, tinggi sama), jadi kalikan rusuknya 3 kali!',
      },
      mudah: {
        analogi: 'Bayangkan menyusun dadu kecil 1 cm: 5 ke samping, 5 ke belakang (jadi 25 di lantai dasar), lalu ditumpuk 5 tingkat ke atas → 25 × 5 = 125 dadu.',
        langkahRinci: [
          'Hitung alasnya dulu: 5 × 5 = 25.',
          'Kalikan dengan tingginya 5: 25 × 5 = 125.',
        ],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },
  {
    id: 'q-mtk-sd-4',
    topicId: 'mtk-sd-bangun-ruang',
    subjectId: 'matematika',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'benar_salah',
    difficulty: 'mudah',
    prompt: 'Pernyataan: Jumlah sisi pada bangun ruang balok adalah 6 buah.',
    options: ['Benar', 'Salah'],
    correctAnswer: 'Benar',
    explanation: {
      singkat: {
        jawabanBenar: 'Benar',
        langkah: [
          'Balok memiliki sisi atas, bawah, kiri, kanan, depan, dan belakang.',
          'Total sisinya berjumlah 6 buah.',
        ],
        alasanSalah: 'Kubus dan balok sama-sama memiliki 6 sisi, 12 rusuk, dan 8 titik sudut.',
        tips: 'Ingat kotak sepatu atau dadu: ada 6 permukaan.',
      },
      mudah: {
        analogi: 'Lihat kotak pasta gigi: ada tutup atas, alas bawah, sisi depan, belakang, kiri, dan kanan. Semuanya 6 sisi.',
        langkahRinci: ['Hitung 2 sisi datar (atas-bawah) + 4 sisi tegak = 6 sisi.'],
      },
      kemungkinanError: 'Kurang Teliti',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },

  // Matematika SMP
  {
    id: 'q-mtk-smp-1',
    topicId: 'mtk-smp-aljabar',
    subjectId: 'matematika',
    jenjang: 'SMP',
    kelasRange: [7, 9],
    type: 'pg',
    difficulty: 'mudah',
    prompt: 'Bentuk sederhana dari 5x + 3y - 2x + 4y adalah ...',
    options: ['3x + 7y', '7x + 7y', '3x + y', '10xy'],
    correctAnswer: '3x + 7y',
    explanation: {
      singkat: {
        jawabanBenar: '3x + 7y',
        langkah: [
          'Kelompokkan suku sejenis: (5x - 2x) + (3y + 4y).',
          '5x - 2x = 3x, dan 3y + 4y = 7y.',
          'Hasilnya: 3x + 7y.',
        ],
        alasanSalah: '10xy salah karena suku x dan y tidak boleh digabung dengan penjumlahan.',
        tips: 'Satukan yang hurufnya sama persis!',
      },
      mudah: {
        analogi: 'Anggap x adalah apel dan y adalah jeruk. 5 apel dikurangi 2 apel sisa 3 apel (3x). 3 jeruk ditambah 4 jeruk jadi 7 jeruk (7y).',
        langkahRinci: [
          'Gabungkan x dengan x: 5x - 2x = 3x.',
          'Gabungkan y dengan y: 3y + 4y = 7y.',
        ],
      },
      kemungkinanError: 'Kurang Teliti',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },
  {
    id: 'q-mtk-smp-2',
    topicId: 'mtk-smp-pythagoras',
    subjectId: 'matematika',
    jenjang: 'SMP',
    kelasRange: [7, 9],
    type: 'pg',
    difficulty: 'sedang',
    prompt: 'Sebuah tangga sepanjang 13 meter disandarkan ke tembok. Jarak ujung bawah tangga ke tembok adalah 5 meter. Tinggi tembok yang dicapai tangga adalah ...',
    options: ['8 meter', '10 meter', '12 meter', '18 meter'],
    correctAnswer: '12 meter',
    explanation: {
      singkat: {
        jawabanBenar: '12 meter',
        langkah: [
          'Tangga = sisi miring (c = 13 m), jarak = alas (a = 5 m).',
          'b² = c² - a² = 13² - 5² = 169 - 25 = 144.',
          'b = √144 = 12 meter.',
        ],
        alasanSalah: '8 meter salah karena langsung mengurangkan 13 - 5 tanpa dikuadratkan.',
        tips: 'Ingat tripel Pythagoras (5, 12, 13)!',
      },
      mudah: {
        analogi: 'Tangga yang bersandar di tembok membentuk segitiga siku-siku. Sisi miringnya 13 m (paling panjang). Untuk cari tingginya, kurangi kuadrat miring dengan kuadrat alas.',
        langkahRinci: [
          '13 × 13 = 169.',
          '5 × 5 = 25.',
          '169 - 25 = 144. Bilangan berapa yang dikali dirinya sendiri hasilnya 144? Jawabannya 12!',
        ],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },

  // Matematika SMA
  {
    id: 'q-mtk-sma-1',
    topicId: 'mtk-sma-turunan',
    subjectId: 'matematika',
    jenjang: 'SMA',
    kelasRange: [10, 12],
    type: 'pg',
    difficulty: 'sedang',
    prompt: 'Diketahui f(x) = 2x³ - 5x² + 4x - 9. Turunan pertama f\'(x) adalah ...',
    options: ['6x² - 10x + 4', '6x² - 5x + 4', '2x² - 10x + 4', '6x² - 10x - 9'],
    correctAnswer: '6x² - 10x + 4',
    explanation: {
      singkat: {
        jawabanBenar: '6x² - 10x + 4',
        langkah: [
          'Turunan 2x³ = 2·3·x² = 6x².',
          'Turunan -5x² = -5·2·x¹ = -10x.',
          'Turunan 4x = 4, turunan -9 = 0.',
        ],
        alasanSalah: '6x² - 10x - 9 salah karena lupa menurunkan konstanta -9 menjadi 0.',
        tips: 'Setiap suku berderajat n diturunkan menjadi n·xⁿ⁻¹, dan konstanta selalu hilang (0).',
      },
      mudah: {
        analogi: 'Turunan seperti menggeser pangkat ke depan untuk dikalikan koefisiennya, lalu pangkatnya turun 1 tingkat.',
        langkahRinci: [
          '2x³ → pangkat 3 maju: 2×3 = 6, pangkat turun jadi 2 → 6x².',
          '-5x² → pangkat 2 maju: -5×2 = -10, pangkat turun jadi 1 → -10x.',
          '4x → pangkat 1 hilang tinggal 4. Angka -9 tanpa x hilang jadi 0.',
        ],
      },
      kemungkinanError: 'Kurang Teliti',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },

  // IPA SD, SMP, SMA
  {
    id: 'q-ipa-sd-1',
    topicId: 'ipa-sd-siklus-air',
    subjectId: 'ipa',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg',
    difficulty: 'mudah',
    prompt: 'Pada siklus air, proses penguapan air laut akibat panas sinar matahari disebut ...',
    options: ['Kondensasi', 'Presipitasi', 'Evaporasi', 'Infiltrasi'],
    correctAnswer: 'Evaporasi',
    explanation: {
      singkat: {
        jawabanBenar: 'Evaporasi',
        langkah: [
          'Evaporasi adalah penguapan air dari permukaan bumi (laut, sungai, danau) karena panas matahari.',
          'Kondensasi adalah pembentukan awan, presipitasi adalah hujan, infiltrasi adalah peresapan ke tanah.',
        ],
        alasanSalah: 'Kondensasi adalah kebalikannya (uap menjadi titik air/awan).',
        tips: 'Ingat kata bahasa Inggris "Vapor" (uap) → E-vapor-asi = penguapan.',
      },
      mudah: {
        analogi: 'Seperti air yang direbus lalu keluar asap uapnya. Di alam, matahari yang memanaskan laut sehingga airnya menguap ke langit (evaporasi).',
        langkahRinci: [
          'Panas matahari → air laut menjadi uap → naik ke langit → disebut Evaporasi.',
        ],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },
  {
    id: 'q-ipa-sd-2',
    topicId: 'ipa-sd-siklus-air',
    subjectId: 'ipa',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg',
    difficulty: 'sedang',
    prompt: 'Mengapa penebangan hutan secara liar dapat mengganggu siklus air dan menyebabkan banjir?',
    options: [
      'Akar pohon berkurang sehingga daya serap air tanah (infiltrasi) menurun',
      'Pohon menghabiskan terlalu banyak uap air di udara',
      'Sinar matahari tidak bisa menyinari tanah lagi',
      'Air hujan tidak mau turun di daerah tanpa pohon',
    ],
    correctAnswer: 'Akar pohon berkurang sehingga daya serap air tanah (infiltrasi) menurun',
    explanation: {
      singkat: {
        jawabanBenar: 'Akar pohon berkurang sehingga daya serap air tanah (infiltrasi) menurun',
        langkah: [
          'Akar tumbuhan membantu menahan air hujan agar meresap ke dalam tanah (infiltrasi).',
          'Jika hutan gundul, air langsung mengalir deras di permukaan tanah dan memicu banjir.',
        ],
        alasanSalah: 'Pohon justru membantu proses infiltrasi dan menjaga cadangan air tanah.',
        tips: 'Pohon = spons alami yang menyerap air hujan ke dalam tanah.',
      },
      mudah: {
        analogi: 'Bayangkan menuang air ke atas spons (tanah berhutan) vs ke atas lantai keramik (tanah gundul). Di lantai keramik, air langsung menggenang dan meluap!',
        langkahRinci: [
          'Hutan gundul → akar hilang → air tidak bisa masuk ke tanah → meluap menjadi banjir.',
        ],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },
  {
    id: 'q-ipa-smp-1',
    topicId: 'ipa-smp-gaya',
    subjectId: 'ipa',
    jenjang: 'SMP',
    kelasRange: [7, 9],
    type: 'pg',
    difficulty: 'sedang',
    prompt: 'Sebuah peti bermassa 10 kg didorong ke kanan dengan gaya 45 N dan ditarik ke kiri dengan gaya 15 N. Percepatan peti tersebut adalah ...',
    options: ['3 m/s² ke kanan', '6 m/s² ke kanan', '3 m/s² ke kiri', '30 m/s² ke kanan'],
    correctAnswer: '3 m/s² ke kanan',
    explanation: {
      singkat: {
        jawabanBenar: '3 m/s² ke kanan',
        langkah: [
          'Hitung resultan gaya: ΣF = 45 N (kanan) - 15 N (kiri) = 30 N ke kanan.',
          'Gunakan Hukum II Newton: a = ΣF / m = 30 / 10 = 3 m/s² ke kanan.',
        ],
        alasanSalah: '6 m/s² salah karena menjumlahkan gaya berlawanan arah (45 + 15).',
        tips: 'Gaya searah ditambah, gaya berlawanan arah dikurangi!',
      },
      mudah: {
        analogi: 'Seperti tarik tambang: 45 tenaga ke kanan melawan 15 tenaga ke kiri. Yang menang adalah arah kanan dengan selisih tenaga 30 N. Lalu bagi dengan berat benda (10 kg).',
        langkahRinci: [
          '45 - 15 = 30 N (arah kanan lebih kuat).',
          'Percepatan = 30 ÷ 10 = 3 m/s².',
        ],
      },
      kemungkinanError: 'Kurang Teliti',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },
  {
    id: 'q-ipa-sma-1',
    topicId: 'ipa-sma-sel',
    subjectId: 'ipa',
    jenjang: 'SMA',
    kelasRange: [10, 12],
    type: 'pg',
    difficulty: 'mudah',
    prompt: 'Organel sel yang berfungsi sebagai tempat respirasi seluler dan penghasil energi (ATP) adalah ...',
    options: ['Ribosom', 'Mitokondria', 'Badan Golgi', 'Lisosom'],
    correctAnswer: 'Mitokondria',
    explanation: {
      singkat: {
        jawabanBenar: 'Mitokondria',
        langkah: [
          'Mitokondria dikenal sebagai "powerhouse of the cell" karena menghasilkan ATP.',
          'Ribosom = sintesis protein; Badan Golgi = sekresi; Lisosom = pencernaan intrasel.',
        ],
        alasanSalah: 'Ribosom berfungsi membuat protein, bukan energi ATP.',
        tips: 'Mito-kondria = Mesin energi (ATP).',
      },
      mudah: {
        analogi: 'Jika sel adalah sebuah pabrik, Mitokondria adalah ruang genset/listrik yang menyalakan seluruh mesin pabrik.',
        langkahRinci: ['Mitokondria mengubah glukosa + oksigen menjadi energi ATP.'],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },

  // Bahasa Indonesia
  {
    id: 'q-bindo-sd-1',
    topicId: 'bindo-sd-idepokok',
    subjectId: 'bindo',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg',
    difficulty: 'mudah',
    prompt: 'Bacalah paragraf berikut: "Sampah plastik sangat berbahaya bagi lingkungan. Plastik sulit terurai oleh tanah sehingga mencemari air dan membahayakan hewan laut." Ide pokok paragraf tersebut adalah ...',
    options: [
      'Hewan laut suka memakan plastik',
      'Sampah plastik berbahaya bagi lingkungan',
      'Tanah tidak memiliki bakteri pengurai',
      'Semua sampah harus dibakar',
    ],
    correctAnswer: 'Sampah plastik berbahaya bagi lingkungan',
    explanation: {
      singkat: {
        jawabanBenar: 'Sampah plastik berbahaya bagi lingkungan',
        langkah: [
          'Kalimat pertama adalah kalimat utama yang merangkum keseluruhan isi paragraf.',
          'Kalimat kedua menjelaskan alasan mengapa plastik berbahaya.',
        ],
        alasanSalah: 'Pilihan lain hanya sebagian detail atau tidak ada di teks.',
        tips: 'Cek kalimat pertama dan terakhir terlebih dahulu untuk menemukan ide pokok.',
      },
      mudah: {
        analogi: 'Ide pokok itu seperti judul kecil untuk satu paragraf. Kalimat pertama sudah langsung memberi tahu topik utamanya.',
        langkahRinci: [
          'Baca kalimat 1: "Sampah plastik sangat berbahaya bagi lingkungan."',
          'Baca kalimat 2: menjelaskan buktinya (sulit terurai, mencemari air). Jadi intinya kalimat 1.',
        ],
      },
      kemungkinanError: 'Kurang Teliti',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },
  {
    id: 'q-bindo-smp-1',
    topicId: 'bindo-smp-majas',
    subjectId: 'bindo',
    jenjang: 'SMP',
    kelasRange: [7, 9],
    type: 'pg',
    difficulty: 'mudah',
    prompt: '"Ombak di pantai itu berlarian mengejar langkah kaki kami." Kalimat tersebut mengandung majas ...',
    options: ['Hiperbola', 'Personifikasi', 'Ironi', 'Litotes'],
    correctAnswer: 'Personifikasi',
    explanation: {
      singkat: {
        jawabanBenar: 'Personifikasi',
        langkah: [
          'Kata "berlarian mengejar" adalah aktivitas makhluk hidup/manusia yang dilekatkan pada benda mati (ombak).',
        ],
        alasanSalah: 'Hiperbola adalah melebih-lebihkan, sedangkan ini memanusiakan benda.',
        tips: 'Person = manusia. Benda bertindak seperti manusia = Personifikasi.',
      },
      mudah: {
        analogi: 'Ombak tidak punya kaki untuk berlari, tetapi penulis menggambarkannya seolah-olah ombak itu manusia yang berlari.',
        langkahRinci: ['Cari benda mati/alam ("ombak") + kata kerja manusia ("berlarian mengejar").'],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },
  {
    id: 'q-bindo-sma-1',
    topicId: 'bindo-sma-efektif',
    subjectId: 'bindo',
    jenjang: 'SMA',
    kelasRange: [10, 12],
    type: 'pg',
    difficulty: 'sedang',
    prompt: 'Manakah di antara kalimat berikut yang merupakan kalimat efektif?',
    options: [
      'Bagi para hadirin dimohon berdiri sejenak.',
      'Rapat itu membicarakan tentang rencana study tour.',
      'Pemerintah membangun jembatan penyeberangan di jalan utama.',
      'Dia masuk ke dalam ruangan kelas dengan sangat tergesa-gesa sekali.',
    ],
    correctAnswer: 'Pemerintah membangun jembatan penyeberangan di jalan utama.',
    explanation: {
      singkat: {
        jawabanBenar: 'Pemerintah membangun jembatan penyeberangan di jalan utama.',
        langkah: [
          'Kalimat tersebut memiliki Subjek (Pemerintah), Predikat (membangun), Objek (jembatan penyeberangan), dan Keterangan (di jalan utama) tanpa pemborosan kata.',
        ],
        alasanSalah: '"Bagi para hadirin" membuat subjek hilang; "membicarakan tentang" dan "sangat... sekali" boros kata.',
        tips: 'Hindari kata depan (bagi/untuk/di) sebelum subjek dan hindari pengulangan makna (sangat + sekali).',
      },
      mudah: {
        analogi: 'Kalimat efektif itu seperti tas sekolah yang rapi: isinya lengkap (ada S dan P), tapi tidak membawa barang dobel yang memberatkan.',
        langkahRinci: [
          'Cek opsi A: ada kata "Bagi" di depan → salah.',
          'Cek opsi B: "membicarakan tentang" → dobel makna.',
          'Cek opsi D: "sangat ... sekali" → boros.',
        ],
      },
      kemungkinanError: 'Kurang Teliti',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },

  // Bahasa Inggris
  {
    id: 'q-bing-sd-1',
    topicId: 'bing-sd-present',
    subjectId: 'bing',
    jenjang: 'SD',
    kelasRange: [4, 6],
    type: 'pg',
    difficulty: 'mudah',
    prompt: 'My father ___ coffee every morning before going to work.',
    options: ['drink', 'drinks', 'drinking', 'drank'],
    correctAnswer: 'drinks',
    explanation: {
      singkat: {
        jawabanBenar: 'drinks',
        langkah: [
          '"Every morning" menandakan kebiasaan rutin (Simple Present Tense).',
          'Subjek "My father" (tunggal / He), sehingga kata kerja ditambah -s menjadi "drinks".',
        ],
        alasanSalah: '"drink" dipakai untuk subjek jamak/I/You. "drank" untuk masa lampau.',
        tips: 'Subjek tunggal (1 orang seperti Father, Mother, Budi) → Verb + s!',
      },
      mudah: {
        analogi: 'Karena Ayah hanya 1 orang (He), kata kerjanya butuh teman huruf "s" di belakangnya: drink + s = drinks.',
        langkahRinci: [
          'Cek waktu: "every morning" (rutin).',
          'Cek subjek: "My father" (1 orang) → pilih yang ada akhiran -s → "drinks".',
        ],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },
  {
    id: 'q-bing-smp-1',
    topicId: 'bing-smp-past',
    subjectId: 'bing',
    jenjang: 'SMP',
    kelasRange: [7, 9],
    type: 'pg',
    difficulty: 'sedang',
    prompt: 'Siti did not ___ to the library yesterday because she was sick.',
    options: ['went', 'goes', 'go', 'going'],
    correctAnswer: 'go',
    explanation: {
      singkat: {
        jawabanBenar: 'go',
        langkah: [
          'Dalam kalimat negatif Simple Past Tense (ada kata "did not"), kata kerja harus kembali ke bentuk dasar (Verb 1).',
          'Verb 1 dari "went" adalah "go".',
        ],
        alasanSalah: '"went" adalah Verb 2 dan tidak boleh dipakai bersamaan dengan "did".',
        tips: 'Rumus cepat: did / didn\'t + Verb 1 polos!',
      },
      mudah: {
        analogi: 'Kata "did" sudah bertugas membawa tanda masa lalu. Jadi kata kerja di belakangnya tidak perlu berubah lagi, cukup pakai bentuk asli "go".',
        langkahRinci: ['Lihat kata "did not" → langsung pilih Verb 1 ("go").'],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },
  {
    id: 'q-bing-sma-1',
    topicId: 'bing-sma-passive',
    subjectId: 'bing',
    jenjang: 'SMA',
    kelasRange: [10, 12],
    type: 'pg',
    difficulty: 'sedang',
    prompt: 'The new science laboratory ___ by the principal last week.',
    options: ['opened', 'was opened', 'is opened', 'has opening'],
    correctAnswer: 'was opened',
    explanation: {
      singkat: {
        jawabanBenar: 'was opened',
        langkah: [
          'Subjek "The new science laboratory" dikenai tindakan (pasif), bukan pelaku.',
          'Penanda waktu "last week" menunjukkan Past Tense, dan subjeknya tunggal → "was + Verb 3 (opened)".',
        ],
        alasanSalah: '"opened" saja bermakna aktif (laboratorium membuka sesuatu, tidak logis). "is opened" untuk present tense.',
        tips: 'Cek dua hal: Siapa subjeknya (pelaku atau dikenai?) dan kapan waktunya (lampau = was/were).',
      },
      mudah: {
        analogi: 'Laboratorium tidak punya tangan untuk membuka dirinya sendiri, jadi laboratorium "dibuka" (pasif). Karena terjadi minggu lalu (last week), gunakan "was opened".',
        langkahRinci: [
          'Kalimat pasif butuh to be + Verb 3.',
          'Waktu lampau ("last week") + subjek tunggal → "was opened".',
        ],
      },
      kemungkinanError: 'Salah Konsep',
    },
    sourceLabel: 'Bank Soal Orisinal SiapTes',
  },
];
