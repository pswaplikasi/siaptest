import { Jenjang, KisiKisiItem, QuestionType, SubjectId } from '../types';
import { TOPICS } from '../data/curriculum';
import { redactPiiFromText } from './security';
import { synthesizeItemContent } from './kisiKisiSynthesizer';

export interface ParsedKisiKisiResult {
  title: string;
  subjectId: SubjectId;
  kelasLabel?: string;
  examDateIso?: string;
  redactedPiiCount: number;
  items: KisiKisiItem[];
}

const SUBJECT_RULES: { id: SubjectId; exactPhrases: string[]; words: string[] }[] = [
  {
    id: 'bing',
    exactPhrases: [
      'bahasa inggris', 'b. inggris', 'b inggris', 'bhs inggris', 'bhs. inggris',
      'simple present', 'simple past', 'present continuous', 'passive voice',
      'narrative text', 'recount text', 'descriptive text', 'procedure text',
      'reading comprehension',
    ],
    words: ['inggris', 'english', 'bing', 'tense', 'tenses', 'vocabulary', 'grammar', 'pronoun', 'greeting'],
  },
  {
    id: 'bjawa',
    exactPhrases: ['bahasa jawa', 'basa jawa', 'b. jawa', 'bhs jawa', 'aksara jawa', 'gagrag lawas', 'gagrag anyar'],
    words: ['geguritan', 'prastawa', 'sandhangan', 'tembang', 'pacelathon', 'paribasan'],
  },
  {
    id: 'ppkn',
    exactPhrases: ['pendidikan pancasila', 'pancasila dan kewarganegaraan', 'bhinneka tunggal ika', 'uud 1945'],
    words: ['pancasila', 'ppkn', 'pkn', 'bpupki', 'kewarganegaraan', 'norma'],
  },
  {
    id: 'bindo',
    exactPhrases: [
      'bahasa indonesia', 'b. indonesia', 'bhs indonesia', 'bhs. indonesia',
      'ide pokok', 'kalimat efektif', 'teks eksplanasi', 'teks persuasi', 'teks deskripsi',
    ],
    words: ['majas', 'antonim', 'sinonim', 'imbuhan', 'paragraf', 'puisi', 'pantun'],
  },
  {
    id: 'informatika',
    exactPhrases: ['teknologi informasi', 'berpikir komputasional', 'sistem komputer'],
    words: ['informatika', 'tik', 'algoritma', 'pemrograman', 'coding', 'komputer', 'jaringan'],
  },
  {
    id: 'pai',
    exactPhrases: ['pendidikan agama', 'budi pekerti', 'agama islam', 'rukun iman', 'rukun islam'],
    words: ['pai', 'agama', 'akhlak', 'wudhu', 'shalat', 'sholat', 'zakat', 'tajwid', 'alquran'],
  },
  {
    id: 'pjok',
    exactPhrases: ['pendidikan jasmani', 'jasmani olahraga', 'gerak dasar', 'kebugaran jasmani'],
    words: ['pjok', 'olahraga', 'jasmani', 'atletik', 'senam', 'lokomotor'],
  },
  {
    id: 'seni',
    exactPhrases: ['seni budaya', 'seni rupa', 'seni musik', 'seni tari', 'seni teater'],
    words: ['sbdp', 'prakarya', 'melukis', 'patung', 'ritme', 'nada', 'tari'],
  },
  {
    id: 'ips',
    exactPhrases: ['ilmu pengetahuan sosial', 'pengetahuan sosial', 'kegiatan ekonomi', 'interaksi sosial'],
    words: ['ips', 'sejarah', 'geografi', 'ekonomi', 'sosiologi', 'peta', 'asean', 'proklamasi'],
  },
  {
    id: 'ipa',
    exactPhrases: [
      'ilmu pengetahuan alam', 'pengetahuan alam', 'siklus air', 'tata surya',
      'sistem pernapasan', 'sistem pencernaan', 'rangkaian listrik', 'rantai makanan',
    ],
    words: ['ipa', 'ipas', 'sains', 'biologi', 'fisika', 'kimia', 'ekosistem', 'fotosintesis', 'gaya', 'energi'],
  },
  {
    id: 'matematika',
    exactPhrases: ['matematika', 'bilangan cacah', 'bangun datar', 'bangun ruang', 'luas dan keliling', 'pecahan senilai'],
    words: ['mtk', 'aljabar', 'geometri', 'pecahan', 'desimal', 'persen', 'perkalian', 'pembagian', 'kelipatan'],
  },
];

function countRegexMatches(text: string, regex: RegExp): number {
  const matches = text.match(regex);
  return matches ? matches.length : 0;
}

function matchSubjectByText(text: string): SubjectId | null {
  const lower = text.toLowerCase();
  let bestId: SubjectId | null = null;
  let bestScore = 0;

  for (const rule of SUBJECT_RULES) {
    let score = 0;
    for (const phrase of rule.exactPhrases) {
      if (lower.includes(phrase)) {
        const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        score += 5 * Math.min(4, countRegexMatches(lower, new RegExp(escaped, 'g')));
      }
    }
    for (const word of rule.words) {
      const hits = countRegexMatches(lower, new RegExp(`\\b${word}\\b`, 'gi'));
      if (hits > 0) {
        score += 2 * Math.min(5, hits);
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = rule.id;
    }
  }

  return bestScore > 0 ? bestId : null;
}

export function detectSubject(text: string): SubjectId {
  // 1. Prioritaskan baris deklarasi eksplisit (Mata Pelajaran / Mapel / Subject)
  const headerMatches = text.match(/(?:mata\s+pelajaran|mapel|subject)\s*[:=\-]?\s*([^\r\n|]+)/gi);
  if (headerMatches) {
    for (const line of headerMatches) {
      const hit = matchSubjectByText(line);
      if (hit) return hit;
    }
  }

  // 2. Cocokkan keseluruhan teks & nama file menggunakan skor kata kunci yang aman
  return matchSubjectByText(text) ?? 'matematika';
}

export function extractKelasNumber(kelasLabel: string | undefined, fallbackKelas: number): number {
  if (!kelasLabel) return fallbackKelas;
  const numMatch = kelasLabel.match(/\b(1[0-2]|[1-9])\b/);
  if (numMatch) return Number(numMatch[1]);

  const romanMap: Record<string, number> = {
    xii: 12,
    xi: 11,
    x: 10,
    ix: 9,
    viii: 8,
    vii: 7,
    vi: 6,
    v: 5,
    iv: 4,
    iii: 3,
    ii: 2,
    i: 1,
  };
  const romanMatch = kelasLabel.toLowerCase().match(/\b(xii|xi|ix|viii|vii|vi|iv|iii|ii|x|v|i)\b/);
  if (romanMatch && romanMap[romanMatch[1]]) {
    return romanMap[romanMatch[1]];
  }
  return fallbackKelas;
}

export function detectQuestionType(raw: string): QuestionType {
  const lower = raw.toLowerCase();
  if (lower.includes('kompleks')) return 'pg_kompleks';
  if (lower.includes('jodoh') || lower.includes('pasang')) return 'menjodohkan';
  if ((lower.includes('benar') && lower.includes('salah')) || lower.includes('benar/soal') || lower.includes('b/s')) {
    return 'benar_salah';
  }
  if (lower.includes('isian')) return 'isian';
  if (lower.includes('uraian') || lower.includes('essay') || lower.includes('pemecahan masalah')) return 'uraian';
  return 'pg';
}

function matchTopicId(text: string, subjectId: SubjectId, jenjang: Jenjang): string | undefined {
  const lower = text.toLowerCase();
  const candidates = TOPICS.filter((t) => t.subjectId === subjectId && t.jenjang === jenjang);
  const pool = candidates.length > 0 ? candidates : TOPICS.filter((t) => t.subjectId === subjectId);

  let bestId = pool[0]?.id;
  let bestScore = 0;
  for (const t of pool) {
    const words = `${t.title} ${t.summary.intiMateri.join(' ')}`.toLowerCase().split(/[\s,()./-]+/);
    let score = 0;
    for (const w of words) {
      if (w.length > 3 && lower.includes(w)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = t.id;
    }
  }
  return bestId;
}

/**
 * Parses school Kisi-Kisi tables (with full support for vertically merged/empty cells)
 * or bulleted lists, and immediately synthesizes 1-to-1 Materi & Soal for every indicator row!
 */
export function parseKisiKisiText(
  rawText: string,
  fileNames: string[],
  jenjang: Jenjang
): ParsedKisiKisiResult {
  const { sanitized, redactedCount } = redactPiiFromText(rawText);
  const subjectId = detectSubject(`${sanitized}\n${fileNames.join(' ')}`);

  // Detect Kelas label if present
  const kelasMatch = sanitized.match(/kelas\s*[:=]?\s*([^\r\n|]+)/i);
  const kelasLabel = kelasMatch ? kelasMatch[1].trim().slice(0, 25) : undefined;

  // Detect Exam Date if present
  const isoMatch = sanitized.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  const dmyMatch = sanitized.match(/\b(\d{1,2})[/-](\d{1,2})[/-](20\d{2})\b/);
  let examDateIso: string | undefined;
  if (isoMatch) examDateIso = isoMatch[1];
  else if (dmyMatch) {
    const [, d, m, y] = dmyMatch;
    examDateIso = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  const lines = sanitized.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const rawItems: KisiKisiItem[] = [];

  const pipeRows = lines.filter((l) => l.startsWith('|') && l.endsWith('|') && !/^\|\s*[-:]+\s*\|/.test(l));

  if (pipeRows.length >= 2) {
    // Identify header row
    const headerCols = pipeRows[0]
      .slice(1, -1)
      .split('|')
      .map((c) => c.trim().toLowerCase());

    const idxElemen = headerCols.findIndex((h) => h === 'elemen' || h.startsWith('elemen'));
    const idxCp = headerCols.findIndex((h) => h.includes('capaian') || h.includes('cp'));
    const idxMateri = headerCols.findIndex((h) => h.includes('materi') || h.includes('tujuan'));
    const idxIndikator = headerCols.findIndex((h) => h.includes('indikator'));
    const idxLevel = headerCols.findIndex((h) => h.includes('level'));
    const idxBentuk = headerCols.findIndex((h) => h.includes('bentuk'));

    // Carry-forward state for vertically merged cells in Word/Excel tables
    let lastElemen = '';
    let lastCp = '';
    let lastMateriOrTujuan = '';

    for (let r = 1; r < pipeRows.length; r++) {
      const cols = pipeRows[r].slice(1, -1).split('|').map((c) => c.trim());
      if (cols.length < 3) continue;

      // Skip repeated table headers
      const firstColLower = (cols[0] ?? '').toLowerCase();
      if (firstColLower === 'no' || firstColLower === 'no.') continue;

      const rowElemen = idxElemen >= 0 ? cols[idxElemen] || '' : '';
      const rowCp = idxCp >= 0 ? cols[idxCp] || '' : '';
      const rowMateri = idxMateri >= 0 ? cols[idxMateri] || '' : '';
      const rowIndikator = idxIndikator >= 0 ? cols[idxIndikator] || '' : cols[cols.length - 3] || '';
      const rowLevel = idxLevel >= 0 ? cols[idxLevel] || '' : cols[cols.length - 2] || '';
      const rowBentuk = idxBentuk >= 0 ? cols[idxBentuk] || '' : cols[cols.length - 1] || 'PG';

      if (rowElemen) lastElemen = rowElemen;
      if (rowCp) lastCp = rowCp;
      if (rowMateri) lastMateriOrTujuan = rowMateri;

      const effectiveMateri = rowMateri || lastMateriOrTujuan || rowIndikator;
      const effectiveIndikator = rowIndikator || effectiveMateri;
      if (!effectiveIndikator) continue;

      const nomor = rawItems.length + 1;
      const combinedText = `${lastElemen} ${effectiveMateri} ${effectiveIndikator}`;

      rawItems.push({
        id: `kisi-tbl-${nomor}-${Date.now()}`,
        nomor,
        elemen: lastElemen || undefined,
        cp: lastCp || undefined,
        topicTitle: effectiveMateri.slice(0, 110),
        matchedTopicId: matchTopicId(combinedText, subjectId, jenjang),
        indikator: effectiveIndikator,
        cognitiveLevel: rowLevel || undefined,
        bentukSoalRaw: rowBentuk || 'PG',
        questionType: detectQuestionType(rowBentuk || 'PG'),
        questionCount: 1,
        status: 'belum_dilatih',
      });
    }
  } else {
    // Plain text / numbered list parser
    for (const line of lines) {
      if (
        /^(mata pelajaran|kelas|semester|nama|tanggal|tahun|kisi-kisi|jumlah soal|bentuk soal|pilihan ganda|menjodohkan|isian|uraian)/i.test(
          line
        ) &&
        !/^\d+[.)]\s+/.test(line)
      ) {
        continue;
      }
      const countMatch = line.match(/(\d+)\s*(?:soal|butir|nomor)/i);
      const bobotMatch = line.match(/bobot\s*[:=]?\s*(\d+)\s*%?/i);
      const cleanTitle = line
        .replace(/^\d+[.)]\s*/, '')
        .replace(/[-–|].*?(\d+\s*(?:soal|butir|nomor).*)$/i, '')
        .trim();

      if (cleanTitle.length >= 4) {
        const nomor = rawItems.length + 1;
        rawItems.push({
          id: `kisi-item-${nomor}-${Date.now()}`,
          nomor,
          topicTitle: cleanTitle.slice(0, 100),
          matchedTopicId: matchTopicId(cleanTitle, subjectId, jenjang),
          indikator: cleanTitle,
          bentukSoalRaw: detectQuestionType(line).toUpperCase(),
          questionType: detectQuestionType(line),
          questionCount: countMatch ? Math.min(10, Math.max(1, parseInt(countMatch[1], 10))) : 1,
          bobotNilai: bobotMatch ? parseInt(bobotMatch[1], 10) : undefined,
          status: 'belum_dilatih',
        });
      }
    }
  }

  // Synthesize 1-to-1 Material & Question for every item!
  const enrichedItems: KisiKisiItem[] = rawItems.slice(0, 40).map((item) => {
    const { material, question } = synthesizeItemContent(item, subjectId, jenjang);
    return {
      ...item,
      synthesizedMaterial: material,
      synthesizedQuestion: question,
    };
  });

  const subjectNames: Record<SubjectId, string> = {
    matematika: 'Matematika',
    ipa: 'IPA / IPAS',
    bindo: 'Bahasa Indonesia',
    bing: 'Bahasa Inggris',
    ppkn: 'Pendidikan Pancasila',
    bjawa: 'Bahasa Jawa',
    ips: 'IPS',
    pai: 'Pendidikan Agama & Budi Pekerti',
    pjok: 'PJOK',
    seni: 'Seni Budaya',
    informatika: 'Informatika / TIK',
  };

  return {
    title:
      fileNames[0] && fileNames[0] !== 'kisi-kisi-teks.txt'
        ? `Kisi-Kisi ${subjectNames[subjectId]} (${fileNames[0]})`
        : `Kisi-Kisi ${subjectNames[subjectId]}${kelasLabel ? ` - Kelas ${kelasLabel}` : ''}`,
    subjectId,
    kelasLabel,
    examDateIso,
    redactedPiiCount: redactedCount,
    items: enrichedItems,
  };
}

export const SAMPLE_KISI_BJAWA = `KISI-KISI SOAL ASESMEN AKHIR SEMESTER GASAL
TAHUN PELAJARAN 2026/2027
Mata Pelajaran : Bahasa Jawa
Kelas : IV (Empat)
| No. | Elemen | Capaian Pembelajaran (CP) | Tujuan Pembelajaran | Indikator Soal | Level Kognitif | Bentuk Soal |
| 1 | Membaca | Memahami pesan dan informasi berbahasa Jawa | Peserta didik mampu memahami informasi dalam teks prastawa | Disajikan teks prastawa, peserta didik dapat menentukan informasi utama dalam teks dengan tepat. | L1 | PG |
| 2 | | | Peserta didik mampu menganalisis informasi dalam teks prastawa. | Disajikan teks tentang suatu prastawa, peserta didik dapat menentukan kesimpulan yang tepat berdasarkan hubungan antarinformasi. | L3 | PG |
| 3 | | | Peserta didik mampu menentukan tindakan menjaga lingkungan | Disajikan teks prastawa, peserta didik dapat menentukan tindakan untuk menjaga lingkungan. | L2 | PG Kompleks |
| 4 | | | Peserta didik mampu memahami dampak yang terjadi akibat suatu tindakan. | Disajikan pernyataan, peserta didik dapat menganalisis akibat dari tindakan yang dilakukan. | L3 | Benar-Salah |
| 5 | | | Peserta didik mampu memahami isi dan pesan geguritan. | Disajikan teks geguritan, peserta didik dapat mengidentifikasi isi dan pesan yang terkandung di dalamnya. | L1 | PG |
| 6 | | | Peserta didik mampu menafsirkan perasaan tokoh dalam geguritan. | Disajikan teks geguritan, peserta didik dapat menentukan perasaan tokoh berdasarkan isi geguritan. | L2 | PG |
| 7 | | | Peserta didik mampu memahami teknik dalam membaca geguritan. | Disajikan pernyataan, peserta didik dapat menentukan teknik membaca geguritan | L2 | Isian Singkat |
| 8 | | | Peserta didik mampu mengidentifikasi jenis cerita rakyat berdasarkan karakteristiknya. | Disajikan teks cerita rakyat, peserta didik dapat mengidentifikasi jenis cerita berdasarkan karakteristiknya. | L1 | PG |
| 9 | | | Peserta didik mampu mengenali unsur-unsur cerita rakyat. | Disajikan kutipan cerita rakyat, peserta didik dapat menentukan tokoh utama dalam cerita. | L2 | PG |
| 10 | | | | Disajikan kutipan cerita rakyat, peserta didik dapat menentukan amanat yang terkandung dalam cerita | L2 | PG |
| 11 | | | | Disajikan pernyataan, peserta didik mampu menentukan jenis peran dalam cerita. | L2 | Menjodohkan |
| 12 | Menulis | Menulis teks narasi dan aksara Jawa | Peserta didik mampu menafsirkan amanat dan isi cerita rakyat. | Disajikan teks cerita rakyat, peserta didik dapat menentukan pernyataan yang sesuai dengan isi cerita. | L2 | PG Kompleks |
| 13 | | | Peserta didik mampu mengenali unsur-unsur cerita rakyat. | Disajikan pernyataan, peserta didik dapat menentukan tujuan amanat yang terkandung dalam cerita. | L2 | Benar – Salah |
| 14 | | | Peserta didik mampu mengenali bentuk dan nama sandhangan aksara Jawa. | Disajikan kalimat, mengidentifikasi nama sandhangan aksara Jawa dengan tepat. | L1 | PG |
| 15 | | | Peserta didik mampu mengidentifikasi fungsi sandhangan swara. | Disajikan pernyataan, peserta didik dapat memasangkan sandhangan swara dengan bunyi yang dihasilkan. | L2 | Menjodohkan |
| 16 | | | Peserta didik mampu mengalihaksarakan kata beraksara Jawa. | Disajikan kalimat dalam aksara latin, peserta didik dapat mengalihaksarakannya ke aksara Jawa dengan tepat | L2 | PG |
| 17 | | | Peserta didik mampu membedakan ciri geguritan gagrag lawas dan gagrag anyar | Disajikan pernyataan, peserta didik dapat menentukan ciri-ciri geguritan gagrag anyar yang tepat | L2 | PG Kompleks |
| 18 | | | | Disajikan kata dalam aksara latin, peserta didik dapat menentukan fungsi sandhangan | L2 | Benar Salah |
| 19 | | | Peserta didik mampu menggunakan sandhangan panyigeg wanda dalam penulisan aksara Jawa. | Disajikan kata sederhana, peserta didik dapat menuliskan kata tersebut menggunakan aksara Jawa dengan sandhangan panyigeg wanda yang sesuai | L3 | Isian Singkat |
| 20 | | | Peserta didik mampu menerapkan kaidah penulisan aksara Jawa. | Disajikan kata beraksara Jawa, peserta didik dapat mengubahnya ke dalam aksara latin dengan tepat. | L3 | Isian Singkat |
| 21 | | | Peserta didik mampu memahami unsur dan isi cerita rakyat secara menyeluruh. | Disajikan teks cerita rakyat, peserta didik dapat menjelaskan tokoh, watak, dan permasalahan yang dihadapi tokoh berdasarkan isi cerita. | L3 | Uraian Terstruktur |
| 22 | | | Peserta didik mampu mengidentifikasi amanat dan menghubungkannya dengan kehidupan sehari-hari. | Disajikan teks cerita rakyat, peserta didik dapat menjelaskan amanat cerita dan memberikan contoh penerapannya dalam kehidupan sehari-hari. | L3 | Uraian Terstruktur |
| 23 | | | Peserta didik mampu menerapkan kaidah aksara Jawa dalam menyelesaikan permasalahan penulisan. | Disajikan sebuah kalimat sederhana berbahasa Jawa huruf Latin, peserta didik dapat mengubahnya menjadi aksara Jawa secara utuh. | L3 | Uraian Pemecahan Masalah |`;

export const SAMPLE_KISI_MTK = `KISI-KISI PENYUSUNAN SOAL ASESMEN SUMATIF SEMESTER GANJIL SEKOLAH DASAR
TAHUN AJARAN 2026/2027
MATA PELAJARAN : MATEMATIKA
KELAS : 4
| NO | ELEMEN | CP ELEMEN | TUJUAN | INDIKATOR SOAL | LEVEL COGNITIF | BENTUK SOAL |
| 1. | Bilangan | Pemahaman bilangan cacah sampai 10.000 | Menentukan hasil perkalian bilangan cacah sampai 100 | Disajikan soal cerita, murid dapat menghitung perkalian bilangan cacah sampai 100 dengan benar | L2 | PG |
| | | | Membandingkan dua bilangan cacah sampai 10.000 | Disajikan bilangan, murid dapat membandingkan dua bilangan cacah sampai 10.000 dengan tepat | L1 | PG |
| | | | Menentukan hasil pembagian bilangan cacah sampai 100 | Disajikan soal cerita, murid dapat menyelesaikan masalah terkait pembagian bilangan cacah sampai 100 dengan benar | L3 | PG KOMPLEKS |
| | | | Menyelesaikan masalah berkaitan dengan kelipatan dan faktor | Disajikan teks perintah, murid dapat menemukan yang bukan faktor dari suatu bilangan cacah dengan tepat | L2 | Benar/Salah |
| | | | Menentukan faktor dari kelipatan bilangan cacah | Disajikan bilangan cacah, murid dapat menentukan faktor dari bilangan tersebut | L2 | Menjodohkan |
| | | | Menyelesaikan masalah sehari hari operasi perkalian dan pembagian sampai 100 | Disajikan soal cerita, murid dapat menyelesaikan masalah terkait pembagian bilangan cacah sampai 100 dengan benar | L2 | Isian Singkat |
| | | | Menentukan dan menggunakan nilai tempat, komposisi dan dekomposisi sampai 10.000 | Disajikan pernyataan, murid dapat menghitung bilangan dari komposisi bilangan | L2 | Isian Singkat |
| | | | Menyelesaikan masalah penjumlahan dan pengurangan bilangan cacah sampai 1.000 | Disajikan soal cerita, murid dapat menyelesaikan masalah terkait penjumlahan bilangan cacah sampai 1.000 | L3 | Uraian Pemecahan Masalah |
| 2. | Bilangan | Perbandingan dan pengurutan pecahan, desimal, persen | Mengenali pecahan dengan pembilang satu dan penyebut | Disajikan sebuah gambar/cerita tentang pecahan, murid dapat menentukan nilai pecahan dengan tepat | L1 | PG |
| | | | Mengubah pecahan biasa menjadi pecahan desimal | Disajikan teks perintah tentang pecahan, murid dapat mengubah menjadi pecahan desimal dengan benar | L2 | PG |
| | | | Mengubah pecahan desimal menjadi pecahan persen | Disajikan teks perintah tentang pecahan desimal murid dapat mengubah menjadi pecahan persen dengan benar | L2 | PG |
| | | | Mengurutkan nilai pecahan dari yang terkecil ke terbesar | Disajikan soal cerita tentang pecahan, murid dapat mengurutkan nilai pecahan dari terkecil ke terbesar dengan tepat | L1 | PG KOMPLEKS |
| | | | Menganalisa pecahan yang senilai | Disajikan pecahan, murid dapat menganalisa pecahan yang senilai dengan tepat | L3 | PG KOMPLEKS |
| | | | Menentukan pecahan sebagai desimal dan persen | Disajikan soal cerita, murid dapat menguraikan langkah mengubah pecahan sebagai desimal dan persen | L3 | Uraian Terstruktur |
| 3. | Aljabar | Pola gambar dan pola bilangan membesar dan mengecil | Membuat pola bilangan membesar mengecil | Disajikan empat pola bilangan, murid dapat menentukan pola bilangan mengecil | L2 | PG |
| | | | Mengembangkan pola bilangan membesar yang melibatkan penjumlahan | Disajikan pola bilangan, murid dapat menentukan selisih pola bilangan membesar dengan tepat | L1 | Benar/Salah |
| | | | Mengidentifikasi pola bilangan membesar dan mengecil | Disajikan pola bilangan, murid dapat mengidentifikasi pola bilangan mengecil dengan tepat | L2 | Menjodohkan |
| | | | Mengidentifikasi pola bilangan mengecil yang melibatkan pengurangan | Disajikan pola bilangan, murid dapat mengidentifikasi pola bilangan mengecil dengan tepat | L3 | Isian Singkat |`;

export const SAMPLE_KISI_PPKN = `KISI-KISI ASSESMEN SUMATIF AKHIR SEMESTER I
TAHUN PELAJARAN 2026/2027
MATA PELAJARAN : PENDIDIKAN PANCASILA
KELAS : 4 (Empat)
| No. | Materi | Indikator Soal | Level | Bentuk Soal |
| 1 | Makna Pancasila sebagai dasar negara | Peserta didik dapat menjelaskan makna Pancasila sebagai dasar negara. | C2 – LOTS | Pilihan ganda tunggal |
| 2 | Proses perumusan Pancasila | Peserta didik dapat menyebutkan tanggal sidang BPUPKI. | C1 – LOTS | Pilihan ganda tunggal |
| 3 | Tokoh perumus Pancasila | Peserta didik dapat mengenali tokoh yang menyampaikan gagasan dasar negara pada sidang BPUPKI. | C1 – LOTS | Pilihan ganda tunggal |
| 4 | Sikap sesuai sila Pancasila | Peserta didik dapat memilih tindakan yang sesuai dengan sila keempat dalam musyawarah. | C3 – MOTS | Pilihan ganda tunggal |
| 5 | Norma dan peraturan | Peserta didik dapat menjelaskan tujuan adanya norma di lingkungan. | C2 – LOTS | Pilihan ganda tunggal |
| 6 | Hak dan kewajiban | Peserta didik dapat membedakan contoh hak dan kewajiban di sekolah. | C3 – MOTS | Pilihan ganda tunggal |
| 7 | Keragaman budaya | Peserta didik dapat menentukan sikap tepat saat menjumpai perbedaan budaya. | C4 – MOTS | Pilihan ganda tunggal |
| 8 | Proses perumusan Pancasila | Peserta didik dapat memilih pernyataan benar tentang tahapan dan tokoh perumusan Pancasila. | C4 – MOTS | Pilihan ganda kompleks |
| 9 | Norma dan peraturan | Peserta didik dapat menilai benar atau salah contoh perilaku sesuai norma. | C3 – MOTS | Benar/Salah |
| 10 | Hak dan kewajiban | Peserta didik dapat mengidentifikasi pernyataan tentang hak dan kewajiban. | C2 – LOTS | Benar/Salah |
| 11 | Keragaman budaya | Peserta didik dapat menilai perilaku menghargai keberagaman. | C5 – HOTS | Benar/Salah |
| 12 | Tokoh perumus Pancasila | Peserta didik dapat memasangkan tokoh dengan peran atau gagasannya. | C1 – LOTS | Menjodohkan |
| 13 | Sila-sila Pancasila | Peserta didik dapat memasangkan sila dengan contoh perilaku yang sesuai. | C3 – MOTS | Menjodohkan |
| 14 | Norma dan peraturan | Peserta didik dapat memasangkan jenis lingkungan dengan contoh aturan yang sesuai. | C3 – MOTS | Menjodohkan |
| 15 | Makna Pancasila sebagai dasar negara | Peserta didik dapat menuliskan pengertian sederhana Pancasila sebagai dasar negara. | C2 – LOTS | Isian singkat |
| 16 | Proses perumusan Pancasila | Peserta didik dapat menuliskan nama badan yang membahas dasar negara. | C1 – LOTS | Isian singkat |
| 17 | Hak dan kewajiban | Peserta didik dapat menyebutkan istilah kewajiban sebagai peserta didik. | C3 – MOTS | Isian singkat |
| 18 | Sikap sesuai sila Pancasila | Peserta didik dapat menjelaskan hubungan sila Pancasila dengan tindakan dalam situasi tertentu. | C4 – MOTS | Uraian terstruktur |
| 19 | Mencintai sesama dalam keberagaman | Peserta didik dapat merancang penyelesaian masalah perundungan/penolakan karena perbedaan budaya. | C6 – HOTS | Uraian pemecahan masalah |`;
