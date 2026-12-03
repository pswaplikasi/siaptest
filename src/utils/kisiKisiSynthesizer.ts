import {
  Difficulty,
  Jenjang,
  KisiKisiItem,
  MatchingPair,
  Question,
  SubjectId,
  SynthesizedItemMaterial,
} from '../types';

interface RuleBlueprint {
  match: (text: string, subjectId: SubjectId) => boolean;
  material: Omit<SynthesizedItemMaterial, 'bahasaAnak' | 'trikHafal'> & {
    bahasaAnak?: string;
    trikHafal?: string;
  };
  buildQuestion: (item: KisiKisiItem, subjectId: SubjectId, jenjang: Jenjang) => Partial<Question>;
}

/**
 * Converts a base question blueprint into the exact QuestionType requested by the Kisi-Kisi row
 * (PG, PG Kompleks, Benar/Salah, Menjodohkan, Isian Singkat, or Uraian) if the blueprint didn't
 * already provide that specific shape.
 */
function adaptToQuestionType(
  base: Partial<Question>,
  item: KisiKisiItem,
  subjectId: SubjectId,
  jenjang: Jenjang
): Question {
  const qType = item.questionType;
  const diff: Exclude<Difficulty, 'campuran'> =
    item.cognitiveLevel?.includes('3') ||
    item.cognitiveLevel?.includes('4') ||
    item.cognitiveLevel?.includes('5') ||
    item.cognitiveLevel?.includes('6') ||
    item.cognitiveLevel?.toUpperCase().includes('HOTS')
      ? 'sulit'
      : item.cognitiveLevel?.includes('2') || item.cognitiveLevel?.toUpperCase().includes('MOTS')
      ? 'sedang'
      : 'mudah';

  const id = `synth-${subjectId}-${item.nomor}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const langkah = base.explanation?.singkat.langkah ?? [
    `Perhatikan kata kunci pada indikator: "${item.indikator}".`,
    `Jawaban yang tepat sesuai konsep "${item.topicTitle}" adalah: ${base.correctAnswer ?? ''}.`,
  ];

  // Ensure shape matches qType
  let options = base.options;
  let correctAnswer = base.correctAnswer ?? '';
  let correctAnswers = base.correctAnswers;
  let matchingPairs = base.matchingPairs;
  let keywords = base.keywords;

  if (qType === 'benar_salah' && (!options || options.length !== 2)) {
    options = ['Benar', 'Salah'];
    if (correctAnswer !== 'Benar' && correctAnswer !== 'Salah') {
      correctAnswer = 'Benar';
    }
  } else if (qType === 'pg_kompleks' && (!correctAnswers || correctAnswers.length === 0)) {
    const opts = options && options.length >= 4
      ? options
      : [
          correctAnswer || `Pernyataan yang sesuai dengan ${item.topicTitle}`,
          `Sesuai dengan prinsip: ${item.indikator}`,
          'Pernyataan yang bertentangan dengan isi bacaan/konsep',
          'Bukan termasuk contoh atau ciri yang tepat',
        ];
    options = opts;
    correctAnswers = [opts[0], opts[1]];
    correctAnswer = `${opts[0]}, ${opts[1]}`;
  } else if (qType === 'menjodohkan' && (!matchingPairs || matchingPairs.length === 0)) {
    matchingPairs = [
      { left: item.topicTitle, right: correctAnswer || 'Konsep utama yang tepat' },
      { left: 'Tujuan Pembelajaran', right: item.indikator.slice(0, 70) },
    ];
    correctAnswer = matchingPairs.map((p) => `${p.left} → ${p.right}`).join('; ');
  } else if (qType === 'uraian' && (!keywords || keywords.length === 0)) {
    keywords = correctAnswer
      .toLowerCase()
      .split(/[\s,.;/()-]+/)
      .filter((w) => w.length >= 4)
      .slice(0, 4);
  } else if (qType === 'pg' && (!options || options.length < 2)) {
    options = [
      correctAnswer || 'Jawaban yang tepat sesuai konsep',
      'Pilihan pengecoh yang kurang tepat',
      'Pilihan yang bertentangan dengan materi',
      'Pilihan yang tidak sesuai konteks soal',
    ];
  }

  return {
    id,
    topicId: item.matchedTopicId ?? `kisi-topic-${item.nomor}`,
    subjectId,
    jenjang,
    kelasRange: [4, 6],
    type: qType,
    bentukSoalLabel: item.bentukSoalRaw || qType.toUpperCase(),
    difficulty: diff,
    stimulus: base.stimulus,
    prompt: base.prompt ?? `Berdasarkan indikator "${item.indikator}", jawablah pertanyaan berikut!`,
    options,
    correctAnswer,
    correctAnswers,
    matchingPairs,
    keywords,
    cognitiveLevel: item.cognitiveLevel,
    indicatorText: item.indikator,
    kisiItemNumber: item.nomor,
    explanation: base.explanation ?? {
      singkat: {
        jawabanBenar: correctAnswer,
        langkah,
        alasanSalah: 'Pilihan atau jawaban lain belum memenuhi indikator soal yang diminta.',
        tips: `Ingat konsep kunci pada materi "${item.topicTitle}".`,
      },
      mudah: {
        analogi: `Fokus pada inti yang ditanyakan di kisi-kisi nomor ${item.nomor}: ${item.topicTitle}.`,
        langkahRinci: langkah,
      },
      kemungkinanError: 'Kurang Teliti',
    },
    sourceLabel: `Sesuai Kisi-Kisi No. ${item.nomor} (${item.bentukSoalRaw || qType.toUpperCase()})`,
    fromKisiKisi: true,
  };
}

// ============================================================================
// COMPREHENSIVE CURRICULUM BLUEPRINTS (1-TO-1 WITH SCHOOL KISI-KISI INDICATORS)
// ============================================================================
const BLUEPRINTS: RuleBlueprint[] = [
  // -------------------- BAHASA JAWA: TEKS PRASTAWA --------------------
  {
    match: (t, s) => s === 'bjawa' && t.includes('prastawa') && (t.includes('informasi utama') || t.includes('memahami informasi')),
    material: {
      bahasaAnak:
        'Teks Prastawa itu seperti berita di TV tentang kejadian nyata (misalnya kerja bakti atau banjir). Cara cari informasi utamanya: lihat kalimat paling awal dan jawab "Sedang ada kejadian apa, di mana, dan siapa yang terlibat?"',
      trikHafal: 'Jembatan Keledai: "A-S-I-K" (Apa kedadeyane, Sapa warge, Ing ngendi, Kapan)!',
      ringkasan:
        'Teks Prastawa yaiku teks kang nyritakake kedadeyan utawa peristiwa nyata (kayata banjir, kerja bakti, tanah longsor). Informasi utama bisa ditemokake kanthi njawab pitakon 5W+1H: Apa (kedadeyan apa), Sapa, Ing ngendi, Kapan, Kenangapa, lan Kepriye.',
      poinKunci: [
        'Prastawa = kedadeyan nyata sing ana ing masyarakat utawa alam.',
        'Informasi utama biasane ana ing ukara pokok paragraf kapisan.',
        'Gunakake pitakon: Apa kedadeyane, ing ngendi, lan kapan dumadine.',
      ],
      contohPenerapan:
        'Teks: "Dina Minggu esuk, warga Desa Sukamaju nindakake kerja bakti ngresiki kalen supaya ora banjir." → Informasi utamane: Warga Desa Sukamaju kerja bakti ngresiki kalen.',
      tipsMenjawab: 'Wacanen ukara kapisan lan kapindho ing teks prastawa kanggo nemokake inti kedadeyane.',
    },
    buildQuestion: () => ({
      stimulus:
        'Wacanen teks prastawa ing ngisor iki!\n"Dina Minggu kepungkur, warga Desa Karanganyar nganakake kerja bakti ngresiki kalen lan nandur wit-witan ing pinggir dalan. Kegiatan iki ditindakake supaya desa tetep asri lan ora kebanjiran nalika mangsa rendheng teka."',
      prompt: 'Informasi utama kang trep karo isine teks prastawa ing dhuwur yaiku ...',
      options: [
        'Warga Desa Karanganyar kerja bakti ngresiki kalen lan nandur wit kanggo nyegah banjir',
        'Desa Karanganyar kebanjiran gedhe nalika mangsa ketiga',
        'Warga desa padha liburan menyang kutha nalika dina Minggu',
        'Wit-witan ing pinggir dalan ditebangi dening warga desa',
      ],
      correctAnswer: 'Warga Desa Karanganyar kerja bakti ngresiki kalen lan nandur wit kanggo nyegah banjir',
    }),
  },
  {
    match: (t, s) => s === 'bjawa' && t.includes('prastawa') && (t.includes('kesimpulan') || t.includes('menganalisis informasi')),
    material: {
      ringkasan:
        'Kesimpulan saka teks prastawa yaiku dudutan (ringkesan akhir) kang nggabungake sebab lan akibat saka kedadeyan ing jero wacan.',
      poinKunci: [
        'Dudutan (kesimpulan) kudu nyakup hubungan sebab-akibat ing teks.',
        'Aja milih dudutan sing mung nyritakake sebagian cilik utawa ora ana ing teks.',
      ],
      contohPenerapan:
        'Sebab: Udan deres sedina muput lan kalen kebak sampah. Akibat: Banyu mbludag dadi banjir. → Kesimpulan: Banjir dumadi amarga udan deres lan kalen sing tersumbat sampah.',
      tipsMenjawab: 'Golekana hubungan "amarga..." (sebab) lan "saengga..." (akibat) ing wacan!',
    },
    buildQuestion: () => ({
      stimulus:
        'Wacanen teks prastawa iki!\n"Udan deres ngguyur kutha wiwit sore nganti esuk. Amarga akeh warga sing isih mbuwang sampah plastik ing kali, aliran banyu dadiampet lan mbludag nggenangi omah-omah warga."',
      prompt: 'Kesimpulan kang paling trep adhedhasar hubungan informasi ing teks prastawa kasebut yaiku ...',
      options: [
        'Banjir nggenangi omah warga amarga udan deres lan kali sing ampet dening sampah plastik',
        'Udan deres ing wayah sore mesthi nggawe warga seneng',
        'Sampah plastik ing kali bisa ngresiki banyu udan kanthi alami',
        'Omah warga kebanjiran amarga ora ana udan babar pisan',
      ],
      correctAnswer: 'Banjir nggenangi omah warga amarga udan deres lan kali sing ampet dening sampah plastik',
    }),
  },
  {
    match: (t, s) => s === 'bjawa' && t.includes('prastawa') && t.includes('lingkungan'),
    material: {
      ringkasan:
        'Njaga kelestarian lingkungan ing teks prastawa bisa ditindakake kanthi cara: mbuwang sampah ing panggonane, ngresiki selokan/kalen, reboisasi (nandur wit-witan), lan ngurangi sampah plastik.',
      poinKunci: [
        'Tindakan positif: kerja bakti, nandur wit (reboisasi), mbuwang sampah ing tempat sampah.',
        'Tindakan negatif sing kudu disingkiri: mbuwang sampah ing kali, nebang alas sembarangan.',
      ],
      contohPenerapan: 'Kanggo nyegah banjir lan tanah longsor, warga kudu rajin ngresiki kalen lan nandur wit ing lemah gundhul.',
      tipsMenjawab: 'Ing soal PG Kompleks, pilih kabeh tumindak sing becik kanggo njaga keresikan lan kelestarian alam.',
    },
    buildQuestion: () => ({
      stimulus:
        'Wacanen teks iki!\n"Mangsa rendheng wis teka. Supaya lingkungan sekolah lan desa tetep sehat sarta bebas saka banjir lan penyakit demam berdarah, kabeh warga kudu tumindak njaga lingkungan."',
      prompt: 'Pilih SEMUA tumindak kang trep kanggo njaga lingkungan adhedhasar teks ing dhuwur! (PG Kompleks)',
      options: [
        'Ngresiki kalen utawa selokan supaya banyu mili lancar',
        'Mbuwang sampah plastik lan godhong ing kali',
        'Nandur wit-witan ing pekarangan supaya nyerep banyu udan',
        'Nglumpukake lan mbuwang sampah ing panggonan sampah',
      ],
      correctAnswers: [
        'Ngresiki kalen utawa selokan supaya banyu mili lancar',
        'Nandur wit-witan ing pekarangan supaya nyerep banyu udan',
        'Nglumpukake lan mbuwang sampah ing panggonan sampah',
      ],
      correctAnswer: 'Ngresiki kalen, Nandur wit-witan, lan Mbuwang sampah ing panggonane',
    }),
  },
  {
    match: (t, s) => s === 'bjawa' && (t.includes('dampak') || (t.includes('akibat') && t.includes('tindakan'))),
    material: {
      ringkasan:
        'Saben tumindak marang alam mesthi ana akibate (dampak). Tumindak becik ndadekake lingkungan sehat lan aman, dene tumindak ala (nebang wit liar, mbuwang sampah ing kali) nyebabake bencana banjir lan tanah longsor.',
      poinKunci: [
        'Nebang wit ing alas kanthi liar → tanah longsor lan banjir bandhang.',
        'Ngresiki lingkungan kanthi rutin → lingkungan sehat lan bebas penyakit.',
      ],
      contohPenerapan: 'Pernyataan: "Nebang wit-witan ing lereng gunung bisa nyegah tanah longsor" → SALAH (amarga oyod wit justru nahan lemah).',
      tipsMenjawab: 'Pikirake hubungan sebab-akibat: apa akibate yen tumindak iku terus dilakoni?',
    },
    buildQuestion: () => ({
      prompt:
        'Pernyataan: "Yen warga desa terus-terusan nebang wit-witan ing pereng gunung tanpa nandur maneh, akibate lemah dadi gampang longsor nalika udan deres."',
      options: ['Benar', 'Salah'],
      correctAnswer: 'Benar',
    }),
  },

  // -------------------- BAHASA JAWA: GEGURITAN --------------------
  {
    match: (t, s) => s === 'bjawa' && t.includes('geguritan') && (t.includes('isi') || t.includes('pesan') || t.includes('oesan')),
    material: {
      ringkasan:
        'Geguritan yaiku puisi Jawa. Isi lan pesen (amanat) ing geguritan yaiku piwulang becik sing pengin diaturake pangripta (penulis) marang sing maca, kayata bekti marang wong tuwa lan guru, sregep sinau, utawa tresna lingkungan.',
      poinKunci: [
        'Isi geguritan: babagan apa sing dirembug ing saben pada (bait).',
        'Pesen/amanat: ajakan utawa piwulang luhur ing jero geguritan.',
      ],
      contohPenerapan:
        'Geguritan bab "Guruku": Ngemu pesen supaya murid tansah ngajeni lan nggatekake piwulange bapak/ibu guru.',
      tipsMenjawab: 'Golekana tembung-tembung kunci ing saben larik geguritan kanggo ngerteni piwulange.',
    },
    buildQuestion: () => ({
      stimulus:
        'Wacanen geguritan ing ngisor iki!\n"Ibu...\nWiwit esuk nganti wengi panjenengan rekasa\nNggulawenthah putra kanthi sabar lan tresna\nDonga tulusmu tansah ngiringi lakuku"',
      prompt: 'Isi lan pesen kang kakandhut ing pethikan geguritan kasebut yaiku ...',
      options: [
        'Kita kudu tansah bekti lan matur nuwun marang pangorbanan sarta katresnane Ibu',
        'Bocah sekolah kudu dolan wiwit esuk nganti wengi',
        'Ibu tansah duka marang putrane saben dina',
        'Sinau iku mung perlu yen arep ujian wae',
      ],
      correctAnswer: 'Kita kudu tansah bekti lan matur nuwun marang pangorbanan sarta katresnane Ibu',
    }),
  },
  {
    match: (t, s) => s === 'bjawa' && t.includes('geguritan') && t.includes('perasaan'),
    material: {
      ringkasan:
        'Perasaan tokoh ing geguritan bisa awujud: bungah (seneng), sedhih/nelangsa (susah), mongkog (bangga), utawa trenyuh (terharu), gumantung saka tetembungan sing dipilih ing geguritan.',
      poinKunci: [
        'Bungah = seneng/gembira (contone: ngguyu, sumringah).',
        'Sedhih/Nelangsa = susah (contone: nangis, eluh tumetes).',
        'Trenyuh/Bekti = terharu lan ngajeni.',
      ],
      contohPenerapan: 'Yen ing geguritan ana ukara "Eluhku tumetes kelingan kanca sing lunga", rasa tokone yaiku sedhih/kangen.',
      tipsMenjawab: 'Gatekna tembung sing nggambarake swasana ati (bungah, sedhih, trenyuh, utawa semangat).',
    },
    buildQuestion: () => ({
      stimulus:
        'Wacanen pethikan geguritan iki!\n"Atiku sumringah nyawang srengenge esuk\nManuk-manuk ngoceh rame ing pang wit-witan\nAku mlaku menyang sekolah kanthi esem manis"',
      prompt: 'Rasa pangrasane tokoh "Aku" ing geguritan kasebut yaiku ...',
      options: ['Bungah lan semangat', 'Sedhih lan nelangsa', 'Nesu lan kuciwa', 'Wedi lan bingung'],
      correctAnswer: 'Bungah lan semangat',
    }),
  },
  {
    match: (t, s) => s === 'bjawa' && t.includes('teknik') && t.includes('geguritan'),
    material: {
      bahasaAnak:
        'Saat membaca puisi Jawa (geguritan), ada 4 hal yang dinilai: suara jelas (Wicara), nada naik-turun (Wirama), penghayatan perasaan hati (Wirasa), dan gerak tangan/ekspresi wajah (Wiraga).',
      trikHafal: 'Hafal 5 Detik: Wi-CARA = Bicara • Wi-RAMA = Irama • Wi-RASA = Rasa Hati • Wi-RAGA = Gerak Raga/Badan!',
      ringkasan:
        'Teknik maca geguritan sing becik ana 4W: Wicara (pocapan/artikulasi cetha), Wirama (intonasi/irama swara munggah-mudhun), Wirasa (penghayatan rasa/jiwa), lan Wiraga (obahing awak lan ekspresi pasuryan/mimik).',
      poinKunci: [
        'Wicara = cethane pangucapan aksara lan tembung.',
        'Wirama = dhuwur-cendheke lan alon-cepete swara (intonasi).',
        'Wirasa = penghayatan perasaan (sedhih, bungah, gagah).',
        'Wiraga = obahing awak lan polatan (ekspresi wajah).',
      ],
      contohPenerapan: 'Teknik maca geguritan kang magepokan karo penghayatan rasa diarani Wirasa.',
      tipsMenjawab: 'Elinga tembung dhasare: Rasa → Wirasa, Irama → Wirama, Raga (awak) → Wiraga, Wicara (omongan) → Wicara.',
    },
    buildQuestion: () => ({
      prompt:
        'Teknik maca geguritan kang nggatekake penghayatan rasa utawa jiwaning geguritan (bungah, sedhih, utawa semangat) diarani ... (Wirasa / Wirama / Wiraga)',
      correctAnswer: 'Wirasa',
    }),
  },
  {
    match: (t, s) => s === 'bjawa' && (t.includes('gagrag lawas') || t.includes('gagrag anyar')),
    material: {
      ringkasan:
        'Geguritan dibagi dadi 2: (1) Gagrag Lawas (kuno): diwiwiti tembung "Sun gegurit", kaiket guru gatra, guru wilangan, lan guru lagu. (2) Gagrag Anyar (modern): wujude bebas, ora kaiket aturan guru gatra/wilangan/lagu, lan ora diwiwiti "Sun gegurit".',
      poinKunci: [
        'Gagrag Lawas: diwiwiti "Sun gegurit", gatrane paling sithik 4 larik, tibaning swara (guru lagu) runtut.',
        'Gagrag Anyar: bebas jumlah barise, ora kaiket guru wilangan/lagu, nganggo basa Jawa modern sing endah.',
      ],
      contohPenerapan: 'Puisi Jawa modern sing sering dilombakake ing sekolah kalebu geguritan gagrag anyar.',
      tipsMenjawab: 'Ing soal PG Kompleks, pilih kabeh ciri sing nuduhake kebebasan bentuk (ora kaiket aturan baku).',
    },
    buildQuestion: () => ({
      prompt: 'Pilih SEMUA pernyataan kang nuduhake ciri-ciri geguritan gagrag anyar! (PG Kompleks)',
      options: [
        'Ora kaiket guru gatra, guru wilangan, lan guru lagu',
        'Wujude bebas lan pilihan tembunge mentes sarta endah',
        'Tansah diwiwiti nganggo tembung "Sun gegurit"',
        'Saben pada kudu duwe tibaning swara (rima) sing padha persis',
      ],
      correctAnswers: [
        'Ora kaiket guru gatra, guru wilangan, lan guru lagu',
        'Wujude bebas lan pilihan tembunge mentes sarta endah',
      ],
      correctAnswer: 'Ora kaiket guru gatra/wilangan/lagu lan wujude bebas',
    }),
  },

  // -------------------- BAHASA JAWA: CERITA RAKYAT --------------------
  {
    match: (t, s) => s === 'bjawa' && t.includes('cerita rakyat') && (t.includes('jenis') || t.includes('karakteristik')),
    material: {
      ringkasan:
        'Jenis-jenis cerita rakyat Jawa: (1) Fabel: paragane kewan sing bisa ngomong kaya manungsa (Kancil lan Baya). (2) Legenda: asal-usul panggonan (Asal-usul Rawa Pening, Tangkuban Perahu). (3) Mite: magepokan karo makhluk halus/dewa (Nyi Roro Kidul). (4) Sage: cerita kepahlawanan/sejarah.',
      poinKunci: [
        'Fabel = cerita kewan.',
        'Legenda = asal-usul dumadine sawijining panggonan/kutha.',
        'Mite = kapercayan gaib/dewa; Sage = kepahlawanan.',
      ],
      contohPenerapan: 'Cerita "Dumadine Rawa Pening" utawa "Asal-usul Kutha Surabaya" kalebu jenis Legenda.',
      tipsMenjawab: 'Delengen paragane: yen kewan = Fabel; yen nyritakake asal-usul panggonan = Legenda.',
    },
    buildQuestion: () => ({
      stimulus:
        'Wacanen pethikan cerita iki!\n"Ing jaman biyen, ana naga gedhe aran Baru Klinthing. Saka tilas cabutan lidi ing desa iku banjur metu sumber banyu gedhe sing suwe-suwe dadi tlaga kang diarani Rawa Pening."',
      prompt: 'Adhedhasar karakteristik isine kang nyritakake asal-usul panggonan, cerita rakyat kasebut kalebu jenis ...',
      options: ['Legenda', 'Fabel', 'Geguritan', 'Tembang Macapat'],
      correctAnswer: 'Legenda',
    }),
  },
  {
    match: (t, s) => s === 'bjawa' && t.includes('cerita rakyat') && t.includes('tokoh utama'),
    material: {
      ringkasan:
        'Tokoh utama (paraga utama) yaiku tokoh sing paling kerep dicritakake wiwit wiwitan nganti pungkasan cerita lan dadi pusat kedadeyan.',
      poinKunci: [
        'Tokoh utama = paling sering muncul lan ngalami konflik utama.',
        'Tokoh tambahan (figuran) = mung muncul sedhela kanggo ndhukung cerita.',
      ],
      contohPenerapan: 'Ing cerita "Kancil lan Baya", tokoh utamane yaiku Kancil.',
      tipsMenjawab: 'Golekana jeneng paraga sing dadi pusat masalah lan solusi ing pethikan cerita.',
    },
    buildQuestion: () => ({
      stimulus:
        'Wacanen kutipan cerita rakyat iki!\n"Jaka Tarub iku nom-noman kang sregep megawe ing desa. Sawijining dina, Jaka Tarub lunga menyang alas lan weruh ana widodari lagi adus ing sendhang."',
      prompt: 'Tokoh utama ing pethikan cerita rakyat kasebut yaiku ...',
      options: ['Jaka Tarub', 'Pak Lurah', 'Prabu Siliwangi', 'Raden Gatotkaca'],
      correctAnswer: 'Jaka Tarub',
    }),
  },
  {
    match: (t, s) => s === 'bjawa' && t.includes('cerita rakyat') && (t.includes('amanat') || t.includes('isi cerita') || t.includes('unsur')),
    material: {
      ringkasan:
        'Unsur intrinsik cerita rakyat meliputi: Tema, Paraga (tokoh), Watak (penokohan), Latar (panggonan, wektu, swasana), Alur, lan Amanat (piwulang luhur/pesan moral supaya tumindak jujur, sabar, tetulung, lan ora sombong).',
      poinKunci: [
        'Amanat = piwulang becik sing bisa dituladhani ing urip saben dina.',
        'Tujuan amanat yaiku supaya pamaca nindakake kabecikan lan nyingkiri watak ala.',
      ],
      contohPenerapan:
        'Amanat cerita Baru Klinthing: Kita kudu seneng tetulung marang wong sing kesusahan lan ora pareng sombong utawa ngina wong liya.',
      tipsMenjawab: 'Pilih piwulang sing ngajak marang tumindak jujur, andhap asor (rendah hati), lan seneng tetulung.',
    },
    buildQuestion: (item) => {
      if (item.questionType === 'benar_salah') {
        return {
          prompt:
            'Pernyataan: "Tujuan anane amanat ing jero cerita rakyat yaiku menehi piwulang luhur supaya pamaca bisa nuladhani tumindak becik lan nyingkiri watak ala."',
          options: ['Benar', 'Salah'],
          correctAnswer: 'Benar',
        };
      }
      if (item.questionType === 'pg_kompleks') {
        return {
          stimulus:
            'Wacanen cerita iki!\n"Mbok Randha Dhadhapan seneng banget tetulung. Nalika ana bocah cilik sing keluwen njaluk mangan, Mbok Randha kanthi ikhlas menehi sega lan lawuh, sanajan dheweke uga urip prasaja."',
          prompt: 'Pilih SEMUA pernyataan kang trep karo isine cerita rakyat ing dhuwur! (PG Kompleks)',
          options: [
            'Mbok Randha Dhadhapan duwe watak loma (dermawan) lan seneng tetulung',
            'Mbok Randha menehi mangan marang bocah sing keluwen kanthi ikhlas',
            'Mbok Randha nundhung bocah cilik mau kanthi kasar',
            'Mbok Randha urip kanthi sombong lan pelit marang tangga',
          ],
          correctAnswers: [
            'Mbok Randha Dhadhapan duwe watak loma (dermawan) lan seneng tetulung',
            'Mbok Randha menehi mangan marang bocah sing keluwen kanthi ikhlas',
          ],
          correctAnswer: 'Mbok Randha watake loma lan menehi mangan kanthi ikhlas',
        };
      }
      if (item.questionType === 'uraian') {
        const isAmanatHidup = item.indikator.toLowerCase().includes('kehidupan sehari-hari');
        return {
          stimulus:
            'Wacanen cerita rakyat iki!\n"Timun Mas iku bocah wadon kang sregep, kendel (pemberani), lan bekti marang Mbok Srini. Nalika ngadhepi Buta Ijo sing jahat lan arep nyekel dheweke, Timun Mas ora gampang nyerah lan nggunakake akale kanthi wicaksana nganti bisa slamet."',
          prompt: isAmanatHidup
            ? 'Jlentrehna amanat saka cerita Timun Mas ing dhuwur lan wenehana 1 tuladha penerapane ing urip saben dina!'
            : 'Sebutna sapa paragane, kepriye watake, lan apa masalah kang diadhepi paraga ing cerita kasebut!',
          correctAnswer: isAmanatHidup
            ? 'Amanate: Kita kudu kendel, bekti marang wong tuwa, lan ora gampang nyerah. Tuladha: Tetep semangat sinau lan mbiyantu wong tuwa ing omah.'
            : 'Paraga: Timun Mas (watake kendel, bekti) lan Buta Ijo (watake jahat/serakah). Masalahe: Timun Mas dioyak Buta Ijo lan kudu nylametake awake.',
          keywords: isAmanatHidup ? ['amanat', 'kendel', 'bekti', 'nyerah', 'tuladha'] : ['timun', 'watak', 'kendel', 'buta', 'masalah'],
        };
      }
      return {
        stimulus:
          'Wacanen kutipan cerita iki!\n"Kancil rumangsa paling pinter lan ngina Kura-kura sing mlakune alon. Nalika lomba mlayu, Kancil malah turu ing ngisor wit amarga ngeremehake Kura-kura. Akhire Kura-kura sing tekun mlaku bisa menang."',
        prompt: 'Amanat kang bisa dijupuk saka kutipan cerita kasebut yaiku ...',
        options: [
          'Aja sombong lan aja seneng ngeremehake wong liya, amarga ketekunan bakal nggawa kasil',
          'Yen lomba mlayu luwih becik turu ing ngisor wit',
          'Kita kudu tansah pamer kepinteran marang kanca',
          'Kura-kura menang amarga numpak kendaraan',
        ],
        correctAnswer: 'Aja sombong lan aja seneng ngeremehake wong liya, amarga ketekunan bakal nggawa kasil',
      };
    },
  },
  {
    match: (t, s) => s === 'bjawa' && (t.includes('peran dalam cerita') || t.includes('jenis peran')),
    material: {
      ringkasan:
        'Miturut perane lan watake, paraga ing cerita dibagi dadi 3: (1) Protagonis: paraga sing watake becik (baik). (2) Antagonis: paraga sing watake ala (jahat/penentang). (3) Tritagonis: paraga penengah utawa pambiyantu.',
      poinKunci: [
        'Protagonis = watak becik, jujur, seneng tetulung.',
        'Antagonis = watak ala, serakah, seneng gawe rusuh.',
        'Tritagonis = paraga penengah sing ngrukunake.',
      ],
      contohPenerapan: 'Ing cerita Bawang Merah lan Bawang Putih: Bawang Putih = Protagonis, Bawang Merah = Antagonis.',
      tipsMenjawab: 'Pasangna Protagonis karo watak becik, lan Antagonis karo watak ala!',
    },
    buildQuestion: () => ({
      prompt: 'Pasangna jenis peran paraga ing cerita rakyat karo katrangan watake sing trep!',
      matchingPairs: [
        { left: 'Paraga Protagonis', right: 'Paraga kang nduweni watak becik, jujur, lan seneng tetulung' },
        { left: 'Paraga Antagonis', right: 'Paraga kang nduweni watak ala, serakah, lan dadi mungsuh' },
        { left: 'Paraga Tritagonis', right: 'Paraga penengah kang mbiyantu ngrampungake masalah' },
      ] as MatchingPair[],
      correctAnswer: 'Protagonis → Watak becik; Antagonis → Watak ala; Tritagonis → Paraga penengah',
    }),
  },

  // -------------------- BAHASA JAWA: AKSARA JAWA --------------------
  {
    match: (t, s) => s === 'bjawa' && (t.includes('sandhangan') || t.includes('aksara jawa') || t.includes('mengalihaksarakan')),
    material: {
      bahasaAnak:
        'Huruf dasar Aksara Jawa (Legena) semuanya berbunyi "a" (Ha Na Ca Ra Ka...). Supaya bisa berbunyi i, u, é, ê, o atau mati -r, -ng, -h, kita beri "topi/sepatu" yang disebut Sandhangan!',
      trikHafal:
        'Wulu = i (topi kecil di atas) • Suku = u (sepatu di kaki/bawah) • Pepet = ê (topi besar di atas) • Taling = é (di depan) • Taling Tarung = o (mengapit) • LayaR = -R • CecaK = -NG • WignyaH = -H!',
      ringkasan:
        'Aksara Jawa Legena ana 20 (Ha Na Ca Ra Ka, Da Ta Sa Wa La, Pa Dha Ja Ya Nya, Ma Ga Ba Tha Nga). Sandhangan Swara kanggo ngowahi vokal: Wulu (i), Suku (u), Taling (é/è), Pepet (ê), Taling Tarung (o). Sandhangan Panyigeg Wanda kanggo mateni konsonan ing akhir suku kata: Wignyan (-h), Layar (-r), Cecak (-ng), lan Pangkon (mateni ing akhir ukara).',
      poinKunci: [
        'Sandhangan Swara: Wulu (i), Suku (u), Pepet (ê), Taling (é), Taling Tarung (o).',
        'Sandhangan Panyigeg Wanda: Wignyan (-h), Layar (-r), Cecak (-ng), Pangkon (paten akhir).',
        'Pasangan Aksara digunakake kanggo mateni aksara ing tengah tembung/ukara.',
      ],
      contohPenerapan:
        'Tembung "siji" = sa + wulu (ꦱꦶ) lan ja + wulu (ꦗꦶ) → ꦱꦶꦗꦶ. Tembung "pasar" = pa (ꦥ) + sa + layar (ꦱꦂ) → ꦥꦱꦂ.',
      tipsMenjawab: 'Elinga: Wulu=i, Suku=u, Pepet=ê, Taling=é, Taling Tarung=o, Layar=-r, Cecak=-ng, Wignyan=-h.',
    },
    buildQuestion: (item) => {
      const ind = item.indikator.toLowerCase();
      if (item.questionType === 'menjodohkan') {
        return {
          prompt: 'Pasangna jeneng Sandhangan Swara Aksara Jawa ing sisih kiwa karo unine (swara vokal) ing sisih tengen!',
          matchingPairs: [
            { left: 'Sandhangan Wulu ( ꦶ )', right: 'Menehi swara vokal "i" (tuladha: siji)' },
            { left: 'Sandhangan Suku ( ꦸ )', right: 'Menehi swara vokal "u" (tuladha: buku)' },
            { left: 'Sandhangan Pepet ( ꦼ )', right: 'Menehi swara vokal "ê" (tuladha: sega)' },
            { left: 'Sandhangan Taling Tarung ( ꦺꦴ )', right: 'Menehi swara vokal "o" (tuladha: soto)' },
          ],
          correctAnswer: 'Wulu → i; Suku → u; Pepet → ê; Taling Tarung → o',
        };
      }
      if (item.questionType === 'benar_salah') {
        return {
          prompt:
            'Pernyataan: "Kanggo nulis tembung \'kacang\' ing aksara Jawa, ing aksara \'ca\' diwenehi sandhangan panyigeg wanda Cecak ( ꦁ ) kanggo menehi uni paten -ng."',
          options: ['Benar', 'Salah'],
          correctAnswer: 'Benar',
        };
      }
      if (item.questionType === 'isian' && ind.includes('panyigeg')) {
        return {
          prompt:
            'Kanggo nulis tembung "pasar" nganggo aksara Jawa (ꦥꦱꦂ), sandhangan panyigeg wanda kang digunakake kanggo mateni aksara "r" ing pungkasan tembung yaiku sandhangan ... (Layar / Cecak / Wignyan)',
          correctAnswer: 'Layar',
        };
      }
      if (item.questionType === 'isian') {
        return {
          prompt: 'Tembung aksara Jawa "ꦧꦸꦏꦸ" (ba + suku, ka + suku) yen ditulis nganggo aksara Latin diwaca ...',
          correctAnswer: 'buku',
        };
      }
      if (item.questionType === 'uraian') {
        return {
          prompt:
            'Owahan ukara prasaja "tuku buku" menyang aksara Jawa lan terangna aksara legena sarta sandhangan apa wae sing digunakake!',
          correctAnswer:
            'ꦠꦸꦏꦸꦧꦸꦏꦸ (Menggunakan aksara legena ta, ka, ba, ka yang masing-masing diberi sandhangan swara Suku untuk bunyi u).',
          keywords: ['suku', 'ta', 'ka', 'ba'],
        };
      }
      if (ind.includes('mengalihaksarakan') || ind.includes('latin')) {
        return {
          prompt: 'Tembung "sapa" yen ditulis nganggo aksara Jawa legena kang bener yaiku ...',
          options: ['ꦱꦥ (sa lan pa)', 'ꦲꦤ (ha lan na)', 'ꦕꦫ (ca lan ra)', 'ꦩꦔ (ma lan nga)'],
          correctAnswer: 'ꦱꦥ (sa lan pa)',
        };
      }
      return {
        prompt: 'Ing panulisan aksara Jawa "ꦱꦶꦗꦶ" (siji), sandhangan kang manggon ing dhuwur aksara kanggo ngasilake swara "i" arane ...',
        options: ['Wulu', 'Suku', 'Layar', 'Wignyan'],
        correctAnswer: 'Wulu',
      };
    },
  },

  // -------------------- MATEMATIKA KELAS 4: BILANGAN CACAH, FAKTOR, PECAHAN, POLA --------------------
  {
    match: (t, s) => s === 'matematika' && t.includes('membandingkan dua bilangan cacah'),
    material: {
      ringkasan:
        'Membandingkan dua bilangan cacah sampai 10.000 dilakukan dengan melihat angka dari nilai tempat tertinggi (paling kiri): ribuan → ratusan → puluhan → satuan. Gunakan tanda ">" (lebih dari), "<" (kurang dari), atau "=" (sama dengan).',
      poinKunci: [
        'Bandingkan banyaknya angka terlebih dahulu (4 angka selalu lebih besar dari 3 angka).',
        'Jika sama-sama 4 angka, bandingkan angka ribuan, lalu ratusan, puluhan, hingga satuan.',
      ],
      contohPenerapan: '7.420 < 7.450 karena angka puluhan 2 lebih kecil daripada 5.',
      tipsMenjawab: 'Ingat mulut tanda ">" atau "<" selalu menghadap ke bilangan yang lebih BESAR!',
    },
    buildQuestion: () => ({
      prompt: 'Perhatikan dua bilangan cacah berikut: 8.435 ... 8.453. Tanda perbandingan yang tepat untuk mengisi titik-titik tersebut adalah ...',
      options: ['< (kurang dari)', '> (lebih dari)', '= (sama dengan)', '≥ (lebih dari sama dengan)'],
      correctAnswer: '< (kurang dari)',
    }),
  },
  {
    match: (t, s) => s === 'matematika' && (t.includes('faktor') || t.includes('kelipatan')),
    material: {
      ringkasan:
        'Faktor suatu bilangan adalah semua bilangan asli yang dapat membagi habis bilangan tersebut tanpa sisa. Kelipatan suatu bilangan adalah hasil perkalian bilangan tersebut dengan 1, 2, 3, 4, dan seterusnya.',
      poinKunci: [
        'Cara mencari faktor: cari semua pasangan perkalian yang menghasilkan bilangan tersebut.',
        'Contoh faktor dari 18: 1×18, 2×9, 3×6 → Faktor 18 adalah 1, 2, 3, 6, 9, 18.',
      ],
      contohPenerapan: 'Bilangan 4 BUKAN faktor dari 18 karena 18 ÷ 4 bersisa 2.',
      tipsMenjawab: 'Coba bagi bilangan utama dengan angka pilihan; jika bersisa berarti BUKAN faktor!',
    },
    buildQuestion: (item) => {
      if (item.questionType === 'benar_salah') {
        return {
          prompt: 'Pernyataan: "Bilangan 5 adalah salah satu faktor dari 24." (Tentukan Benar atau Salah!)',
          options: ['Benar', 'Salah'],
          correctAnswer: 'Salah',
        };
      }
      if (item.questionType === 'menjodohkan') {
        return {
          prompt: 'Pasangkan bilangan cacah di sebelah kiri dengan daftar faktornya yang tepat di sebelah kanan!',
          matchingPairs: [
            { left: 'Faktor dari 12', right: '1, 2, 3, 4, 6, 12' },
            { left: 'Faktor dari 15', right: '1, 3, 5, 15' },
            { left: 'Faktor dari 20', right: '1, 2, 4, 5, 10, 20' },
          ],
          correctAnswer: '12 → 1,2,3,4,6,12; 15 → 1,3,5,15; 20 → 1,2,4,5,10,20',
        };
      }
      return {
        prompt: 'Manakah di bawah ini yang BUKAN merupakan faktor dari bilangan 24?',
        options: ['5', '6', '8', '12'],
        correctAnswer: '5',
      };
    },
  },
  {
    match: (t, s) => s === 'matematika' && (t.includes('nilai tempat') || t.includes('komposisi') || t.includes('dekomposisi')),
    material: {
      ringkasan:
        'Setiap angka pada bilangan cacah 4 angka memiliki nilai tempat: Ribuan (1.000), Ratusan (100), Puluhan (10), dan Satuan (1). Komposisi menyatukan nilai tempat menjadi satu bilangan utuh.',
      poinKunci: [
        '6 ribuan + 4 ratusan + 0 puluhan + 8 satuan = 6.408.',
        'Jangan lupa menulis angka 0 jika salah satu nilai tempat (misal ratusan atau puluhan) kosong!',
      ],
      contohPenerapan: '3.000 + 700 + 50 + 2 = 3.752.',
      tipsMenjawab: 'Urutkan dari ribuan, ratusan, puluhan, lalu satuan.',
    },
    buildQuestion: () => ({
      prompt: 'Hasil komposisi bilangan dari: 7 ribuan + 3 ratusan + 0 puluhan + 9 satuan adalah ... (tulis angkanya tanpa titik, misal 7309)',
      correctAnswer: '7309',
    }),
  },
  {
    match: (t, s) => s === 'matematika' && (t.includes('perkalian') || t.includes('pembagian') || t.includes('penjumlahan')),
    material: {
      ringkasan:
        'Dalam soal cerita operasi hitung bilangan cacah: gunakan Perkalian untuk menjumlahkan kelompok yang isinya sama banyak, gunakan Pembagian untuk membagi sama rata, serta Penjumlahan/Pengurangan untuk menghitung total atau selisih.',
      poinKunci: [
        'Kata kunci perkalian: "setiap kotak berisi...", "masing-masing...".',
        'Kata kunci pembagian: "dibagikan sama rata kepada...", "dimasukkan ke dalam beberapa keranjang sama banyak".',
      ],
      contohPenerapan: '96 buah jeruk dimasukkan sama rata ke dalam 8 kantong → 96 ÷ 8 = 12 jeruk per kantong.',
      tipsMenjawab: 'Cek kembali hasil pembagian dengan mengalikannya (12 × 8 = 96).',
    },
    buildQuestion: (item) => {
      if (item.questionType === 'pg_kompleks') {
        return {
          prompt: 'Toko buku memiliki 72 buku tulis yang akan dikemas sama banyak ke dalam beberapa paket. Pilih SEMUA cara pengemasan yang tepat tanpa sisa! (PG Kompleks)',
          options: [
            '6 paket, masing-masing berisi 12 buku',
            '8 paket, masing-masing berisi 9 buku',
            '7 paket, masing-masing berisi 10 buku',
            '9 paket, masing-masing berisi 8 buku',
          ],
          correctAnswers: [
            '6 paket, masing-masing berisi 12 buku',
            '8 paket, masing-masing berisi 9 buku',
            '9 paket, masing-masing berisi 8 buku',
          ],
          correctAnswer: '6×12=72, 8×9=72, dan 9×8=72',
        };
      }
      if (item.questionType === 'isian') {
        return {
          prompt: 'Ibu membuat 84 kue bolu. Kue tersebut dimasukkan sama banyak ke dalam 7 kotak. Berapa isi kue pada setiap kotak?',
          correctAnswer: '12',
        };
      }
      if (item.questionType === 'uraian') {
        return {
          prompt: 'Perpustakaan sekolah memiliki 425 buku cerita anak. Minggu ini sekolah menerima sumbangan 285 buku baru, lalu 110 buku dipinjam oleh siswa. Berapa sisa buku yang ada di rak perpustakaan sekarang? Tuliskan langkahnya!',
          correctAnswer: '600 buku (425 + 285 = 710, lalu 710 - 110 = 600).',
          keywords: ['600', '710'],
        };
      }
      return {
        prompt: 'Pak Budi membeli 8 keranjang mangga. Setiap keranjang berisi 12 buah mangga. Jumlah seluruh mangga yang dibeli Pak Budi adalah ...',
        options: ['96 buah', '86 buah', '20 buah', '108 buah'],
        correctAnswer: '96 buah',
      };
    },
  },
  {
    match: (t, s) => s === 'matematika' && t.includes('pecahan'),
    material: {
      ringkasan:
        'Pecahan a/b terdiri dari pembilang (a) dan penyebut (b). Pecahan senilai diperoleh dengan mengalikan atau membagi pembilang dan penyebut dengan angka yang sama. Untuk mengubah ke desimal (persepuluhan/perseratusan), ubah penyebut menjadi 10 atau 100. Persen artinya per seratus (/100).',
      poinKunci: [
        'Pecahan senilai: 1/2 = 2/4 = 3/6 = 5/10 = 50/100.',
        'Ubah ke desimal: 1/4 = 25/100 = 0,25; 3/5 = 6/10 = 0,6.',
        'Ubah desimal ke persen: 0,25 = 25%; 0,75 = 75%.',
      ],
      contohPenerapan: 'Urutan pecahan 1/5, 1/2, 1/4 dari terkecil ke terbesar adalah: 1/5, 1/4, 1/2 (semakin besar penyebut pada pembilang 1, nilainya semakin kecil).',
      tipsMenjawab: 'Samakan penyebut atau ubah semua pecahan ke bentuk persen (%) agar sangat mudah dibandingkan dan diurutkan!',
    },
    buildQuestion: (item) => {
      const ind = item.indikator.toLowerCase();
      if (item.questionType === 'pg_kompleks' && ind.includes('senilai')) {
        return {
          prompt: 'Pilih SEMUA pecahan di bawah ini yang SENILAI dengan pecahan 1/2! (PG Kompleks)',
          options: ['2/4', '3/6', '2/6', '4/8'],
          correctAnswers: ['2/4', '3/6', '4/8'],
          correctAnswer: '2/4, 3/6, dan 4/8',
        };
      }
      if (item.questionType === 'pg_kompleks') {
        return {
          prompt: 'Pilih SEMUA pernyataan urutan pecahan dari yang TERKECIL ke TERBESAR yang benar! (PG Kompleks)',
          options: [
            '1/8, 1/4, 1/2',
            '1/5, 2/5, 4/5',
            '3/4, 2/4, 1/4',
            '2/10, 5/10, 8/10',
          ],
          correctAnswers: ['1/8, 1/4, 1/2', '1/5, 2/5, 4/5', '2/10, 5/10, 8/10'],
          correctAnswer: '1/8 < 1/4 < 1/2; 1/5 < 2/5 < 4/5; dan 2/10 < 5/10 < 8/10',
        };
      }
      if (item.questionType === 'uraian') {
        return {
          prompt: 'Uraikan langkah mengubah pecahan 3/4 menjadi pecahan desimal dan persen!',
          correctAnswer: 'Kalikan pembilang dan penyebut 3/4 dengan 25 menjadi 75/100. Bentuk desimalnya 0,75 dan bentuk persennya 75%.',
          keywords: ['75', '100', '0,75', '75%'],
        };
      }
      if (ind.includes('persen')) {
        return {
          prompt: 'Bentuk persen dari pecahan desimal 0,45 adalah ...',
          options: ['45%', '4,5%', '450%', '0,45%'],
          correctAnswer: '45%',
        };
      }
      if (ind.includes('desimal')) {
        return {
          prompt: 'Bentuk pecahan desimal dari 3/5 adalah ...',
          options: ['0,6', '0,35', '0,5', '0,75'],
          correctAnswer: '0,6',
        };
      }
      return {
        prompt: 'Sebuah kue dipotong menjadi 6 bagian sama besar. Rina mengambil 1 potong kue. Nilai pecahan bagian kue yang diambil Rina adalah ...',
        options: ['1/6', '1/5', '6/1', '2/6'],
        correctAnswer: '1/6',
      };
    },
  },
  {
    match: (t, s) => s === 'matematika' && t.includes('pola'),
    material: {
      ringkasan:
        'Pola gambar dan pola bilangan mengikuti aturan tetap. Pola membesar bertambah dengan bilangan yang sama (+a), sedangkan pola mengecil berkurang dengan bilangan yang sama (-b).',
      poinKunci: [
        'Cari selisih antara suku ke-1 dan suku ke-2.',
        'Jika angka makin besar → pola penjumlahan; jika angka makin kecil → pola pengurangan.',
      ],
      contohPenerapan: 'Pola mengecil: 80, 72, 64, 56 → setiap langkah dikurangi 8, maka suku berikutnya 56 - 8 = 48.',
      tipsMenjawab: 'Cek selisih minimal pada dua lompatan berturut-turut!',
    },
    buildQuestion: (item) => {
      if (item.questionType === 'benar_salah') {
        return {
          prompt: 'Pernyataan: "Pada pola bilangan membesar 12, 19, 26, 33, 40, selisih (aturan penambahan) antarbilangannya adalah bertambah 7."',
          options: ['Benar', 'Salah'],
          correctAnswer: 'Benar',
        };
      }
      if (item.questionType === 'menjodohkan') {
        return {
          prompt: 'Pasangkan barisan pola bilangan di sebelah kiri dengan aturan polanya yang tepat di sebelah kanan!',
          matchingPairs: [
            { left: '10, 15, 20, 25, 30', right: 'Pola membesar (bertambah 5)' },
            { left: '90, 80, 70, 60, 50', right: 'Pola mengecil (berkurang 10)' },
            { left: '64, 58, 52, 46, 40', right: 'Pola mengecil (berkurang 6)' },
          ],
          correctAnswer: '10,15,20 → +5; 90,80,70 → -10; 64,58,52 → -6',
        };
      }
      if (item.questionType === 'isian') {
        return {
          prompt: 'Perhatikan pola bilangan mengecil berikut: 85, 76, 67, 58, ... Bilangan selanjutnya adalah ...',
          correctAnswer: '49',
        };
      }
      return {
        prompt: 'Manakah di antara barisan berikut yang merupakan pola bilangan MENGECIL dengan aturan berkurang 6?',
        options: [
          '60, 54, 48, 42, 36',
          '36, 42, 48, 54, 60',
          '60, 55, 50, 45, 40',
          '50, 42, 34, 26, 18',
        ],
        correctAnswer: '60, 54, 48, 42, 36',
      };
    },
  },

  // -------------------- PENDIDIKAN PANCASILA KELAS 4 --------------------
  {
    match: (t, s) => s === 'ppkn' && (t.includes('makna pancasila') || t.includes('fungsi pancasila') || t.includes('dasar negara')),
    material: {
      ringkasan:
        'Pancasila sebagai dasar negara berarti Pancasila menjadi fondasi/landasan dalam mengatur pemerintahan negara dan sumber dari segala aturan hukum di Indonesia. Sebagai pandangan hidup, Pancasila menjadi pedoman perilaku sehari-hari.',
      poinKunci: [
        'Pancasila = Dasar Negara Republik Indonesia & Pandangan Hidup Bangsa.',
        'Fungsi Pancasila: mempersatukan bangsa, pedoman penyelenggaraan negara, dan sumber hukum.',
      ],
      contohPenerapan: 'Semua peraturan di Indonesia tidak boleh bertentangan dengan nilai-nilai kelima sila Pancasila.',
      tipsMenjawab: 'Ingat kata kunci: Dasar Negara = fondasi/landasan mengatur negara.',
    },
    buildQuestion: (item) => {
      if (item.questionType === 'isian') {
        return {
          prompt: 'Dasar negara dan pandangan hidup bangsa Indonesia yang terdiri atas lima sila disebut ...',
          correctAnswer: 'Pancasila',
        };
      }
      return {
        prompt: 'Makna Pancasila sebagai dasar negara Republik Indonesia adalah ...',
        options: [
          'Menjadi landasan dan pedoman utama dalam mengatur penyelenggaraan ketatanegaraan Indonesia',
          'Hanya digunakan sebagai hiasan dinding di ruang kelas',
          'Merupakan aturan yang hanya berlaku bagi pejabat pemerintah saja',
          'Semboyan yang hanya dibaca saat upacara bendera',
        ],
        correctAnswer: 'Menjadi landasan dan pedoman utama dalam mengatur penyelenggaraan ketatanegaraan Indonesia',
      };
    },
  },
  {
    match: (t, s) => s === 'ppkn' && (t.includes('bpupki') || t.includes('perumusan') || t.includes('tokoh perumus')),
    material: {
      ringkasan:
        'Perumusan Pancasila dimulai pada Sidang Pertama BPUPKI (29 Mei – 1 Juni 1945). Tiga tokoh pengusul dasar negara: Mohammad Yamin (29 Mei 1945), Prof. Dr. Soepomo (31 Mei 1945), dan Ir. Soekarno (1 Juni 1945 – mengusulkan nama Pancasila). Panitia Sembilan kemudian menyusun Piagam Jakarta (22 Juni 1945), dan PPKI mengesahkan Pancasila pada 18 Agustus 1945.',
      poinKunci: [
        'BPUPKI = Badan Penyelidik Usaha-usaha Persiapan Kemerdekaan Indonesia (Ketua: Dr. Radjiman Wedyodiningrat).',
        '3 Tokoh Pengusul: Moh. Yamin, Soepomo, Ir. Soekarno.',
        'Sikap teladan tokoh perumus: cinta tanah air, mengutamakan persatuan, musyawarah, dan toleransi.',
      ],
      contohPenerapan: 'Tanggal 1 Juni diperingati sebagai Hari Lahir Pancasila.',
      tipsMenjawab: 'Hafalkan 3 tokoh (Yamin, Soepomo, Soekarno) dan tanggal sidang BPUPKI I (29 Mei – 1 Juni 1945).',
    },
    buildQuestion: (item) => {
      if (item.questionType === 'pg_kompleks') {
        return {
          prompt: 'Pilih SEMUA pernyataan yang BENAR mengenai proses dan tokoh perumusan Pancasila! (PG Kompleks)',
          options: [
            'Sidang pertama BPUPKI dilaksanakan pada tanggal 29 Mei – 1 Juni 1945',
            'Ir. Soekarno menyampaikan pidato gagasan dasar negara bernama Pancasila pada 1 Juni 1945',
            'Para tokoh perumus mengutamakan kepentingan pribadi di atas persatuan bangsa',
            'Panitia Sembilan merumuskan Piagam Jakarta pada tanggal 22 Juni 1945',
          ],
          correctAnswers: [
            'Sidang pertama BPUPKI dilaksanakan pada tanggal 29 Mei – 1 Juni 1945',
            'Ir. Soekarno menyampaikan pidato gagasan dasar negara bernama Pancasila pada 1 Juni 1945',
            'Panitia Sembilan merumuskan Piagam Jakarta pada tanggal 22 Juni 1945',
          ],
          correctAnswer: 'Sidang BPUPKI 29 Mei-1 Juni 1945, Pidato Ir. Soekarno 1 Juni 1945, dan Piagam Jakarta 22 Juni 1945',
        };
      }
      if (item.questionType === 'menjodohkan') {
        return {
          prompt: 'Pasangkan nama tokoh perumus dasar negara di sebelah kiri dengan peran/gagasannya di sebelah kanan!',
          matchingPairs: [
            { left: 'Ir. Soekarno', right: 'Mengusulkan istilah "Pancasila" pada sidang BPUPKI 1 Juni 1945' },
            { left: 'Mohammad Yamin', right: 'Mengusulkan 5 asas dasar negara pada hari pertama sidang (29 Mei 1945)' },
            { left: 'Dr. Radjiman Wedyodiningrat', right: 'Ketua BPUPKI yang memimpin jalannya sidang dasar negara' },
          ],
          correctAnswer: 'Ir. Soekarno → 1 Juni 1945; Moh. Yamin → 29 Mei 1945; Dr. Radjiman → Ketua BPUPKI',
        };
      }
      if (item.questionType === 'isian') {
        return {
          prompt: 'Singkatan dari Badan Penyelidik Usaha-usaha Persiapan Kemerdekaan Indonesia yang membahas dasar negara adalah ...',
          correctAnswer: 'BPUPKI',
        };
      }
      return {
        prompt: 'Tokoh yang menyampaikan gagasan dasar negara pada tanggal 1 Juni 1945 sekaligus memperkenalkan nama "Pancasila" adalah ...',
        options: ['Ir. Soekarno', 'Drs. Moh. Hatta', 'Ki Hajar Dewantara', 'Jenderal Soedirman'],
        correctAnswer: 'Ir. Soekarno',
      };
    },
  },
  {
    match: (t, s) => s === 'ppkn' && t.includes('sila'),
    material: {
      ringkasan:
        'Penerapan sila-sila Pancasila: Sila 1 (beribadah & toleransi agama), Sila 2 (menolong sesama, sopan santun, adil), Sila 3 (cinta tanah air, rukun), Sila 4 (musyawarah, menghargai pendapat, tidak memaksakan kehendak), Sila 5 (adil, hemat, menghargai karya orang lain).',
      poinKunci: [
        'Sila ke-2 (Rantai): kemanusiaan, empati, menolong teman sakit/kesusahan.',
        'Sila ke-4 (Kepala Banteng): musyawarah mufakat, melaksanakan keputusan bersama.',
      ],
      contohPenerapan: 'Menentukan ketua kelas melalui musyawarah dan menghormati hasil suara terbanyak adalah pengamalan Sila ke-4.',
      tipsMenjawab: 'Hubungkan kata kunci soal: "menolong/kemanusiaan" = Sila 2; "musyawarah/rapat/pendapat" = Sila 4.',
    },
    buildQuestion: (item) => {
      if (item.questionType === 'menjodohkan') {
        return {
          prompt: 'Pasangkan sila Pancasila di sebelah kiri dengan contoh perilaku yang sesuai di sebelah kanan!',
          matchingPairs: [
            { left: 'Sila Pertama', right: 'Beribadah sesuai agama dan menghormati teman yang sedang beribadah' },
            { left: 'Sila Kedua', right: 'Menolong teman yang terjatuh dan menjenguk teman yang sakit' },
            { left: 'Sila Keempat', right: 'Bermusyawarah menentukan jadwal piket kelas dengan rukun' },
          ],
          correctAnswer: 'Sila 1 → Ibadah; Sila 2 → Menolong sesama; Sila 4 → Musyawarah',
        };
      }
      if (item.questionType === 'uraian') {
        return {
          prompt: 'Saat diskusi kelompok, ada teman yang menyampaikan pendapat berbeda denganmu. Jelaskan sikap yang harus kamu lakukan sesuai Sila Keempat Pancasila!',
          correctAnswer: 'Mendengarkan dan menghargai pendapat teman tersebut dengan sopan, tidak memotong pembicaraan, dan bermusyawarah mencari keputusan terbaik bersama.',
          keywords: ['menghargai', 'mendengarkan', 'musyawarah', 'pendapat'],
        };
      }
      return {
        prompt: 'Ketika bermusyawarah memilih ketua kelas, tindakan yang paling sesuai dengan nilai Sila Keempat Pancasila adalah ...',
        options: [
          'Menghargai pendapat teman dan menerima hasil keputusan musyawarah dengan lapang dada',
          'Memaksakan agar pilihan kita sendiri yang harus menang',
          'Meninggalkan ruangan kelas jika usulan kita tidak dipilih',
          'Melarang teman lain untuk menyampaikan usul',
        ],
        correctAnswer: 'Menghargai pendapat teman dan menerima hasil keputusan musyawarah dengan lapang dada',
      };
    },
  },
  {
    match: (t, s) => s === 'ppkn' && (t.includes('norma') || t.includes('peraturan')),
    material: {
      ringkasan:
        'Norma adalah aturan atau kaidah yang berlaku di keluarga, sekolah, dan masyarakat. Tujuan norma adalah menciptakan ketertiban, keamanan, keadilan, dan kerukunan hidup bersama.',
      poinKunci: [
        '4 Jenis Norma: Norma Agama, Norma Kesusilaan (hati nurani), Norma Kesopanan, dan Norma Hukum.',
        'Tanpa norma dan aturan, kehidupan masyarakat akan kacau dan tidak tertib.',
      ],
      contohPenerapan: 'Mengetuk pintu dan mengucapkan salam saat bertamu adalah contoh pelaksanaan norma kesopanan di masyarakat.',
      tipsMenjawab: 'Ingat tujuan utama norma: agar hidup tertib, aman, dan rukun.',
    },
    buildQuestion: (item) => {
      if (item.questionType === 'benar_salah') {
        return {
          prompt: 'Pernyataan: "Mematuhi rambu-rambu lalu lintas dan memakai helm saat berkendara merupakan contoh perilaku mematuhi norma hukum demi keselamatan bersama."',
          options: ['Benar', 'Salah'],
          correctAnswer: 'Benar',
        };
      }
      if (item.questionType === 'menjodohkan') {
        return {
          prompt: 'Pasangkan jenis lingkungan di sebelah kiri dengan contoh aturan/norma yang berlaku di dalamnya!',
          matchingPairs: [
            { left: 'Lingkungan Keluarga', right: 'Pamit dan mencium tangan orang tua sebelum berangkat sekolah' },
            { left: 'Lingkungan Sekolah', right: 'Memakai seragam rapi dan mengikuti upacara bendera dengan tertib' },
            { left: 'Lingkungan Masyarakat', right: 'Menjaga ketenangan lingkungan malam hari dan ikut kerja bakti' },
          ],
          correctAnswer: 'Keluarga → Pamit orang tua; Sekolah → Seragam & upacara; Masyarakat → Kerja bakti',
        };
      }
      if (item.questionType === 'isian') {
        return {
          prompt: 'Aturan atau kaidah yang berlaku di masyarakat untuk menciptakan ketertiban dan kerukunan disebut ...',
          correctAnswer: 'Norma',
        };
      }
      return {
        prompt: 'Tujuan utama dibuatnya norma dan peraturan di lingkungan masyarakat adalah ...',
        options: [
          'Menciptakan ketertiban, keamanan, dan kerukunan hidup bersama',
          'Membatasi warga agar tidak boleh keluar rumah sama sekali',
          'Membuat warga saling bermusuhan satu sama lain',
          'Menguntungkan kelompok orang tertentu saja',
        ],
        correctAnswer: 'Menciptakan ketertiban, keamanan, dan kerukunan hidup bersama',
      };
    },
  },
  {
    match: (t, s) => s === 'ppkn' && (t.includes('hak') || t.includes('kewajiban')),
    material: {
      ringkasan:
        'Hak adalah segala sesuatu yang layak kita dapatkan/terima. Kewajiban adalah segala sesuatu yang harus kita kerjakan dengan penuh tanggung jawab. Hak dan kewajiban harus dilaksanakan secara seimbang (dahulukan kewajiban sebelum menuntut hak).',
      poinKunci: [
        'Contoh Hak Siswa di Sekolah: mendapat ilmu/pelajaran dari guru, menggunakan perpustakaan, mendapat nilai secara adil.',
        'Contoh Kewajiban Siswa di Sekolah: menaati tata tertib, melaksanakan piket kelas, menghormati guru.',
      ],
      contohPenerapan: 'Menjaga kebersihan kelas adalah kewajiban; belajar di ruang kelas yang bersih adalah hak.',
      tipsMenjawab: 'Tanyakan: "Apakah ini diterima (Hak) atau harus dikerjakan (Kewajiban)?"',
    },
    buildQuestion: (item) => {
      if (item.questionType === 'benar_salah') {
        return {
          prompt: 'Pernyataan: "Melaksanakan tugas piket kebersihan kelas dan menaati tata tertib sekolah merupakan contoh KEWAJIBAN peserta didik di sekolah."',
          options: ['Benar', 'Salah'],
          correctAnswer: 'Benar',
        };
      }
      if (item.questionType === 'isian') {
        return {
          prompt: 'Segala sesuatu yang harus kita laksanakan atau kerjakan dengan penuh tanggung jawab disebut ... (Hak / Kewajiban)',
          correctAnswer: 'Kewajiban',
        };
      }
      return {
        prompt: 'Manakah pasangan contoh HAK dan KEWAJIBAN siswa di sekolah yang paling tepat?',
        options: [
          'Hak: Mendapat bimbingan pelajaran dari guru | Kewajiban: Menaati tata tertib sekolah',
          'Hak: Melaksanakan piket kelas | Kewajiban: Mendapat nilai ujian',
          'Hak: Memakai seragam sekolah | Kewajiban: Meminjam buku di perpustakaan',
          'Hak: Menghormati guru | Kewajiban: Bermain saat jam istirahat',
        ],
        correctAnswer: 'Hak: Mendapat bimbingan pelajaran dari guru | Kewajiban: Menaati tata tertib sekolah',
      };
    },
  },
  {
    match: (t, s) => s === 'ppkn' && (t.includes('keragaman') || t.includes('keberagaman') || t.includes('budaya')),
    material: {
      ringkasan:
        'Indonesia memiliki keragaman suku, bahasa daerah, pakaian adat, rumah adat, dan makanan khas. Sesuai semboyan Bhinneka Tunggal Ika (berbeda-beda tetapi tetap satu), kita harus saling menghormati, berteman tanpa pilih kasih, dan menolak perundungan (bullying).',
      poinKunci: [
        'Sikap tepat: menghormati logat/bahasa teman, mempelajari tarian daerah lain, bermain bersama tanpa membedakan suku.',
        'Sikap yang harus ditolak: mengejek logat bicara teman atau mengucilkan teman yang berbeda budaya.',
      ],
      contohPenerapan: 'Jika ada siswa baru dari daerah lain yang logat bicaranya berbeda, kita harus menyambutnya dengan ramah dan membantunya beradaptasi.',
      tipsMenjawab: 'Untuk soal pemecahan masalah (HOTS), tuliskan sikap menegur dengan sopan, merangkul teman yang dikucilkan, dan mengingatkan pentingnya persatuan.',
    },
    buildQuestion: (item) => {
      if (item.questionType === 'benar_salah') {
        return {
          prompt: 'Pernyataan: "Mengejek logat bicara teman yang berasal dari suku daerah lain merupakan perbuatan yang merusak persatuan dan bertentangan dengan Pancasila."',
          options: ['Benar', 'Salah'],
          correctAnswer: 'Benar',
        };
      }
      if (item.questionType === 'uraian') {
        return {
          prompt: 'Di kelasmu ada murid baru dari luar pulau yang memiliki logat bahasa dan kebiasaan budaya berbeda. Beberapa anak tampak enggan bermain dengannya. Bagaimana tindakan yang sebaiknya kamu lakukan untuk menyelesaikan masalah tersebut?',
          correctAnswer: 'Mengajak murid baru tersebut bermain dan belajar bersama dengan ramah, serta memberi pengertian secara sopan kepada teman-teman bahwa perbedaan budaya adalah kekayaan yang harus dihargai.',
          keywords: ['mengajak', 'menghargai', 'ramah', 'teman', 'budaya'],
        };
      }
      return {
        prompt: 'Sikap yang paling tepat ketika menjumpai teman yang memiliki tradisi dan bahasa daerah yang berbeda dengan kita adalah ...',
        options: [
          'Menghormati perbedaannya dan tetap berteman dengan rukun tanpa membeda-bedakan',
          'Menjauhi teman tersebut karena budayanya tidak sama',
          'Menertawakan logat bahasa daerahnya di depan kelas',
          'Hanya mau bermain dengan teman yang satu suku saja',
        ],
        correctAnswer: 'Menghormati perbedaannya dan tetap berteman dengan rukun tanpa membeda-bedakan',
      };
    },
  },
];

/**
 * Fallback Intelligent Synthesizer for ANY indicator from any subject/grade not explicitly in BLUEPRINTS.
 * Uses the exact topicTitle, elemen, and indikator from the uploaded Kisi-Kisi row!
 */
function synthesizeDynamicFallback(
  item: KisiKisiItem,
  subjectId: SubjectId,
  jenjang: Jenjang
): { material: SynthesizedItemMaterial; question: Question } {
  const title = item.topicTitle || 'Materi Pokok';
  const ind = item.indikator || `Memahami konsep ${title}`;
  const el = item.elemen ? `[Elemen: ${item.elemen}] ` : '';

  const material: SynthesizedItemMaterial = {
    bahasaAnak: `Bayangkan kamu sedang menjadi detektif untuk topik "${title}". Tugasmu mudah: temukan inti dari "${ind}" dengan melihat ciri utamanya!`,
    ringkasan: `${el}Pada materi "${title}", peserta didik mempelajari konsep utama agar mampu memenuhi target: ${ind}. Pahami pengertian dasar, ciri-ciri utama, serta contoh penerapannya dalam konteks sehari-hari.`,
    poinKunci: [
      `Fokus Kompetensi: ${title}.`,
      `Target Indikator: ${ind}.`,
      `Perhatikan hubungan sebab-akibat dan ciri khas konsep pada butir nomor ${item.nomor}.`,
    ],
    trikHafal: `Kunci Cepat No. ${item.nomor}: Ingat kata kunci utama pada "${title}" lalu cocokkan dengan petunjuk di soal!`,
    contohPenerapan: `Contoh latihan untuk indikator ini menyajikan permasalahan/teks terkait "${title}", kemudian siswa menentukan analisis atau jawaban yang paling sesuai dengan kaidah materi.`,
    tipsMenjawab: `Baca stimulus soal dengan cermat, garis bawahi kata kunci yang berkaitan dengan "${title}", lalu sesuaikan dengan bentuk soal (${item.bentukSoalRaw || item.questionType.toUpperCase()}).`,
  };

  const baseQ: Partial<Question> = {
    stimulus: `Perhatikan konteks materi "${title}" (${item.elemen || 'Kurikulum Sekolah'}) berikut!\nSetiap konsep dalam "${title}" memiliki ciri, aturan, dan penerapan yang harus dipahami dengan tepat sesuai indikator: ${ind}.`,
    prompt: `Berdasarkan indikator "${ind}", manakah pernyataan atau jawaban yang paling tepat terkait "${title}"?`,
    options: [
      `Pernyataan yang menerapkan konsep "${title}" secara tepat dan sesuai kaidah`,
      `Pernyataan yang mengabaikan aturan dasar pada "${title}"`,
      `Pernyataan yang bertentangan dengan tujuan pembelajaran "${title}"`,
      `Pernyataan yang tidak relevan dengan indikator soal`,
    ],
    correctAnswer:
      item.questionType === 'benar_salah'
        ? 'Benar'
        : `Pernyataan yang menerapkan konsep "${title}" secara tepat dan sesuai kaidah`,
  };

  if (item.questionType === 'benar_salah') {
    baseQ.prompt = `Pernyataan: "Pemahaman yang tepat terhadap materi '${title}' sangat diperlukan agar peserta didik mampu: ${ind}."`;
  } else if (item.questionType === 'isian') {
    baseQ.prompt = `Lengkapilah pernyataan berikut sesuai indikator (${ind}): Konsep utama yang dibahas pada butir kisi-kisi nomor ${item.nomor} ini berkaitan dengan ...`;
    baseQ.correctAnswer = title;
  } else if (item.questionType === 'uraian') {
    baseQ.prompt = `Jelaskan pemahamanmu mengenai "${title}" sesuai dengan indikator: "${ind}" beserta contohnya!`;
    baseQ.correctAnswer = `Penjelasan lengkap mengenai ${title} sesuai indikator (${ind}) disertai contoh penerapan yang tepat.`;
  }

  return {
    material,
    question: adaptToQuestionType(baseQ, item, subjectId, jenjang),
  };
}

/**
 * Main entry point: given a KisiKisiItem, synthesizes both its specific study summary
 * and its specific 1-to-1 practice/exam question matching the Kisi-Kisi row!
 */
export function synthesizeItemContent(
  item: KisiKisiItem,
  subjectId: SubjectId,
  jenjang: Jenjang
): { material: SynthesizedItemMaterial; question: Question } {
  const combined = `${item.elemen ?? ''} ${item.topicTitle} ${item.indikator}`.toLowerCase();

  for (const bp of BLUEPRINTS) {
    if (bp.match(combined, subjectId)) {
      const partialQ = bp.buildQuestion(item, subjectId, jenjang);
      const question = adaptToQuestionType(partialQ, item, subjectId, jenjang);
      const fullMat: SynthesizedItemMaterial = {
        bahasaAnak:
          bp.material.bahasaAnak ??
          `Dengan bahasa sederhana: ${bp.material.poinKunci[0] ?? bp.material.ringkasan}`,
        ringkasan: bp.material.ringkasan,
        poinKunci: bp.material.poinKunci,
        trikHafal: bp.material.trikHafal ?? bp.material.tipsMenjawab,
        contohPenerapan: bp.material.contohPenerapan,
        tipsMenjawab: bp.material.tipsMenjawab,
      };
      return {
        material: fullMat,
        question,
      };
    }
  }

  return synthesizeDynamicFallback(item, subjectId, jenjang);
}
