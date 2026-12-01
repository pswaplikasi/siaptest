import { Difficulty, Jenjang, KisiKisiRecord, Question, QuestionType, SubjectId } from '../types';
import { STATIC_QUESTIONS, TOPICS } from '../data/curriculum';
import { synthesizeItemContent } from './kisiKisiSynthesizer';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates mathematically verified dynamic math questions so practice sessions
 * never run out of non-repeating questions.
 */
function generateDynamicMathQuestion(
  topicId: string,
  difficulty: Exclude<Difficulty, 'campuran'>,
  preferredType: QuestionType,
  seedIndex: number
): Question | null {
  const uid = `dyn-${topicId}-${Date.now()}-${seedIndex}-${randInt(100, 999)}`;

  if (topicId === 'mtk-sd-bilangan-cacah') {
    const a = randInt(4, 12);
    const b = randInt(3, 9);
    const total = a * b;
    if (preferredType === 'isian') {
      return {
        id: uid,
        topicId,
        subjectId: 'matematika',
        jenjang: 'SD',
        kelasRange: [4, 4],
        type: 'isian',
        difficulty,
        prompt: `Ani memiliki ${a} kantong kelereng. Setiap kantong berisi ${b} kelereng. Total seluruh kelereng Ani adalah ...`,
        correctAnswer: `${total}`,
        explanation: {
          singkat: {
            jawabanBenar: `${total}`,
            langkah: [`Kalikan jumlah kantong (${a}) dengan isi tiap kantong (${b}): ${a} × ${b} = ${total}.`],
            alasanSalah: 'Pastikan mengalikan, bukan menjumlahkan.',
            tips: 'Kata "setiap kantong berisi..." menandakan operasi perkalian!',
          },
          mudah: {
            analogi: `Bayangkan ada ${a} kotak, masing-masing berisi ${b} butir. Tinggal kalikan ${a} × ${b}.`,
            langkahRinci: [`${a} × ${b} = ${total}.`],
          },
          kemungkinanError: 'Salah Hitung',
        },
        sourceLabel: 'Generator Terverifikasi SiapTes',
      };
    }

    const opts = shuffle([`${total}`, `${a + b}`, `${total + a}`, `${Math.max(1, total - b)}`]);
    return {
      id: uid,
      topicId,
      subjectId: 'matematika',
      jenjang: 'SD',
      kelasRange: [4, 4],
      type: 'pg',
      difficulty,
      prompt: `Sebuah rak buku memiliki ${a} baris. Setiap baris memuat ${b} buku. Jumlah buku seluruhnya adalah ...`,
      options: opts,
      correctAnswer: `${total}`,
      explanation: {
        singkat: {
          jawabanBenar: `${total}`,
          langkah: [`Total buku = ${a} × ${b} = ${total}.`],
          alasanSalah: `${a + b} salah karena menjumlahkan, bukan mengalikan.`,
          tips: 'Gunakan perkalian untuk menghitung jumlah total kelompok yang isinya sama.',
        },
        mudah: {
          analogi: `Ada ${a} baris dan tiap baris punya ${b} buku → ${a} × ${b} = ${total}.`,
          langkahRinci: [`${a} × ${b} = ${total}.`],
        },
        kemungkinanError: 'Salah Hitung',
      },
      sourceLabel: 'Generator Terverifikasi SiapTes',
    };
  }

  if (topicId === 'mtk-sd-pola-bilangan') {
    const start = randInt(20, 60);
    const step = randInt(3, 8);
    const isGrowing = seedIndex % 2 === 0;
    const seq = isGrowing
      ? [start, start + step, start + step * 2, start + step * 3]
      : [start + step * 4, start + step * 3, start + step * 2, start + step];
    const nextVal = isGrowing ? start + step * 4 : start;

    return {
      id: uid,
      topicId,
      subjectId: 'matematika',
      jenjang: 'SD',
      kelasRange: [4, 4],
      type: preferredType === 'isian' ? 'isian' : 'pg',
      difficulty,
      prompt: `Perhatikan pola bilangan berikut: ${seq.join(', ')}, ... Bilangan selanjutnya adalah ...`,
      options: preferredType === 'isian' ? undefined : shuffle([`${nextVal}`, `${nextVal + 2}`, `${nextVal - 1}`, `${nextVal + step}`]),
      correctAnswer: `${nextVal}`,
      explanation: {
        singkat: {
          jawabanBenar: `${nextVal}`,
          langkah: [
            `Pola ${isGrowing ? 'membesar' : 'mengecil'} secara tetap sebesar ${step}.`,
            `${seq[3]} ${isGrowing ? '+' : '-'} ${step} = ${nextVal}.`,
          ],
          alasanSalah: 'Pastikan menghitung selisih antarbilangan yang berdekatan dengan teliti.',
          tips: 'Cek selisih angka ke-1 dan ke-2, lalu terapkan ke angka terakhir.',
        },
        mudah: {
          analogi: `Setiap lompatan selalu ${isGrowing ? 'ditambah' : 'dikurangi'} ${step}.`,
          langkahRinci: [`${seq[3]} ${isGrowing ? '+' : '-'} ${step} = ${nextVal}.`],
        },
        kemungkinanError: 'Salah Hitung',
      },
      sourceLabel: 'Generator Terverifikasi SiapTes',
    };
  }

  if (topicId === 'mtk-sd-pecahan') {
    const denom = difficulty === 'mudah' ? randInt(3, 8) : randInt(4, 12);
    const a = randInt(1, denom - 1);
    const b = randInt(1, denom - 1);
    const sumNum = a + b;
    const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
    const g = gcd(sumNum, denom);
    const simpNum = sumNum / g;
    const simpDen = denom / g;
    const ans = simpDen === 1 ? `${simpNum}` : `${simpNum}/${simpDen}`;

    if (preferredType === 'isian') {
      return {
        id: uid,
        topicId,
        subjectId: 'matematika',
        jenjang: 'SD',
        kelasRange: [4, 6],
        type: 'isian',
        difficulty,
        prompt: `Hitung hasil paling sederhana dari ${a}/${denom} + ${b}/${denom} = ... (tulis dalam bentuk a/b atau bilangan bulat)`,
        correctAnswer: ans,
        explanation: {
          singkat: {
            jawabanBenar: ans,
            langkah: [
              `Penyebut sudah sama (${denom}), jumlahkan pembilang: ${a} + ${b} = ${sumNum}.`,
              g > 1
                ? `Sederhanakan ${sumNum}/${denom} dengan membagi FPB (${g}) menjadi ${ans}.`
                : `Hasil akhirnya adalah ${ans}.`,
            ],
            alasanSalah: 'Pastikan penyebut tidak ikut dijumlahkan dan hasil disederhanakan.',
            tips: 'Penyebut sama → langsung jumlahkan angka atasnya!',
          },
          mudah: {
            analogi: `Bayangkan kue dipotong ${denom} bagian. Ambil ${a} potong lalu tambah ${b} potong, totalnya ${sumNum} dari ${denom} potong.`,
            langkahRinci: [
              `Tambahkan pembilang: ${a} + ${b} = ${sumNum}.`,
              `Tulis per ${denom} → ${sumNum}/${denom}${g > 1 ? `, lalu sederhanakan jadi ${ans}` : ''}.`,
            ],
          },
          kemungkinanError: 'Salah Hitung',
        },
        sourceLabel: 'Generator Terverifikasi SiapTes',
      };
    }

    const distractors = new Set<string>([ans]);
    distractors.add(`${sumNum}/${denom * 2}`);
    distractors.add(`${sumNum + 1}/${denom}`);
    distractors.add(`${Math.max(1, sumNum - 1)}/${denom}`);
    while (distractors.size < 4) {
      distractors.add(`${randInt(1, denom)}/${denom + 1}`);
    }

    return {
      id: uid,
      topicId,
      subjectId: 'matematika',
      jenjang: 'SD',
      kelasRange: [4, 6],
      type: 'pg',
      difficulty,
      prompt: `Hasil paling sederhana dari ${a}/${denom} + ${b}/${denom} adalah ...`,
      options: shuffle(Array.from(distractors).slice(0, 4)),
      correctAnswer: ans,
      explanation: {
        singkat: {
          jawabanBenar: ans,
          langkah: [
            `Penyebut sudah sama (${denom}), jumlahkan pembilang: ${a} + ${b} = ${sumNum}.`,
            g > 1 ? `Sederhanakan ${sumNum}/${denom} menjadi ${ans}.` : `Hasilnya ${ans}.`,
          ],
          alasanSalah: `${sumNum}/${denom * 2} salah karena ikut menjumlahkan penyebut.`,
          tips: 'Jangan pernah menjumlahkan penyebut yang sudah sama!',
        },
        mudah: {
          analogi: `Potong roti jadi ${denom} bagian. Kamu punya ${a} potong dan diberi ${b} potong lagi.`,
          langkahRinci: [
            `Jumlahkan bagian atas: ${a} + ${b} = ${sumNum}.`,
            `Penyebut tetap ${denom}${g > 1 ? `, disederhanakan jadi ${ans}` : ''}.`,
          ],
        },
        kemungkinanError: 'Salah Hitung',
      },
      sourceLabel: 'Generator Terverifikasi SiapTes',
    };
  }

  if (topicId === 'mtk-sd-bangun-ruang') {
    const p = randInt(3, 12);
    const l = randInt(2, 8);
    const t = randInt(2, 6);
    const vol = p * l * t;
    const wrong1 = p + l + t;
    const wrong2 = p * l;
    const wrong3 = vol + p;
    const opts = shuffle([`${vol} cm³`, `${wrong1} cm³`, `${wrong2} cm³`, `${wrong3} cm³`]);

    return {
      id: uid,
      topicId,
      subjectId: 'matematika',
      jenjang: 'SD',
      kelasRange: [4, 6],
      type: preferredType === 'isian' ? 'isian' : 'pg',
      difficulty,
      prompt: `Sebuah balok memiliki panjang ${p} cm, lebar ${l} cm, dan tinggi ${t} cm. Volume balok tersebut adalah ...`,
      options: preferredType === 'isian' ? undefined : opts,
      correctAnswer: preferredType === 'isian' ? `${vol}` : `${vol} cm³`,
      explanation: {
        singkat: {
          jawabanBenar: `${vol} cm³`,
          langkah: [
            `Gunakan rumus Volume Balok: V = p × l × t.`,
            `V = ${p} × ${l} × ${t} = ${p * l} × ${t} = ${vol} cm³.`,
          ],
          alasanSalah: `${wrong1} cm³ salah karena menjumlahkan, bukan mengalikan.`,
          tips: 'Volume balok = panjang × lebar × tinggi.',
        },
        mudah: {
          analogi: `Lantai balok luasnya ${p} × ${l} = ${p * l} kotak, ditumpuk setinggi ${t} tingkat.`,
          langkahRinci: [
            `Kalikan panjang dan lebar: ${p} × ${l} = ${p * l}.`,
            `Kalikan dengan tinggi ${t}: ${p * l} × ${t} = ${vol}.`,
          ],
        },
        kemungkinanError: 'Salah Hitung',
      },
      sourceLabel: 'Generator Terverifikasi SiapTes',
    };
  }

  if (topicId === 'mtk-smp-aljabar') {
    const a = randInt(2, 6);
    const xVal = randInt(2, 9);
    const b = randInt(1, 10);
    const c = a * xVal + b;
    const ans = `${xVal}`;
    const opts = shuffle([ans, `${xVal + 1}`, `${Math.max(1, xVal - 1)}`, `${c - b}`]);

    return {
      id: uid,
      topicId,
      subjectId: 'matematika',
      jenjang: 'SMP',
      kelasRange: [7, 9],
      type: preferredType === 'isian' ? 'isian' : 'pg',
      difficulty,
      prompt: `Tentukan nilai x yang memenuhi persamaan ${a}x + ${b} = ${c}!`,
      options: preferredType === 'isian' ? undefined : opts,
      correctAnswer: ans,
      explanation: {
        singkat: {
          jawabanBenar: ans,
          langkah: [
            `${a}x = ${c} - ${b} = ${c - b}.`,
            `x = ${c - b} / ${a} = ${xVal}.`,
          ],
          alasanSalah: `${c - b} lupa dibagi koefisien ${a}.`,
          tips: 'Pindahkan konstanta dulu, baru bagi dengan koefisien x.',
        },
        mudah: {
          analogi: `${a} kotak berisi x kelereng ditambah ${b} kelereng totalnya ${c}. Buang ${b} kelereng dulu, sisa ${c - b}, lalu bagi rata ke ${a} kotak.`,
          langkahRinci: [
            `Kurangi ${c} dengan ${b} → ${c - b}.`,
            `Bagi ${c - b} dengan ${a} → ${xVal}.`,
          ],
        },
        kemungkinanError: 'Salah Hitung',
      },
      sourceLabel: 'Generator Terverifikasi SiapTes',
    };
  }

  if (topicId === 'mtk-sma-turunan') {
    const a = randInt(2, 5);
    const n = randInt(2, 4);
    const b = randInt(2, 7);
    const c = randInt(1, 9);
    const newCoeff = a * n;
    const newPow = n - 1;
    const term1 = newPow === 1 ? `${newCoeff}x` : `${newCoeff}x^${newPow}`;
    const ans = `${term1} + ${b}`;
    const opts = shuffle([
      ans,
      `${a}x^${newPow} + ${b}`,
      `${newCoeff}x^${n} + ${b}`,
      `${term1} + ${b} + ${c}`,
    ]);

    return {
      id: uid,
      topicId,
      subjectId: 'matematika',
      jenjang: 'SMA',
      kelasRange: [10, 12],
      type: 'pg',
      difficulty,
      prompt: `Turunan pertama dari fungsi f(x) = ${a}x^${n} + ${b}x + ${c} adalah ...`,
      options: opts,
      correctAnswer: ans,
      explanation: {
        singkat: {
          jawabanBenar: ans,
          langkah: [
            `Turunan ${a}x^${n} adalah ${a}·${n}·x^${newPow} = ${term1}.`,
            `Turunan ${b}x adalah ${b}, dan turunan konstanta ${c} adalah 0.`,
          ],
          alasanSalah: `Konstanta ${c} selalu bernilai 0 saat diturunkan.`,
          tips: 'Kalikan pangkat ke depan, kurangi pangkat dengan 1.',
        },
        mudah: {
          analogi: 'Setiap pangkat x melompat ke depan jadi pengali, lalu pangkatnya turun satu.',
          langkahRinci: [
            `${a} × ${n} = ${newCoeff}, pangkat jadi ${newPow} → ${term1}.`,
            `Suku ${b}x tinggal ${b}, angka ${c} hilang.`,
          ],
        },
        kemungkinanError: 'Kurang Teliti',
      },
      sourceLabel: 'Generator Terverifikasi SiapTes',
    };
  }

  return null;
}

export interface BuildSessionParams {
  subjectId: SubjectId;
  topicIds: string[];
  jenjang: Jenjang;
  count: number;
  difficulty: Difficulty;
  preferredTypes: QuestionType[];
  fromKisiKisi?: boolean;
}

export function buildQuestionSet(params: BuildSessionParams): Question[] {
  const { subjectId, topicIds, jenjang, count, difficulty, preferredTypes, fromKisiKisi } = params;
  const targetTopics =
    topicIds.length > 0
      ? topicIds
      : TOPICS.filter((t) => t.subjectId === subjectId && t.jenjang === jenjang).map((t) => t.id);

  let pool = STATIC_QUESTIONS.filter(
    (q) =>
      targetTopics.includes(q.topicId) &&
      (difficulty === 'campuran' || q.difficulty === difficulty)
  );

  if (pool.length === 0) {
    pool = STATIC_QUESTIONS.filter((q) => targetTopics.includes(q.topicId));
  }

  const chosen: Question[] = shuffle(pool).slice(0, count).map((q) => ({
    ...q,
    fromKisiKisi,
  }));

  let safety = 0;
  while (chosen.length < count && safety < 80) {
    safety += 1;
    const topicId = targetTopics[safety % Math.max(1, targetTopics.length)];
    if (!topicId) break;
    const diff: Exclude<Difficulty, 'campuran'> =
      difficulty === 'campuran'
        ? (['mudah', 'sedang', 'sulit'] as const)[safety % 3]
        : difficulty;
    const qType = preferredTypes[safety % Math.max(1, preferredTypes.length)] ?? 'pg';

    if (subjectId === 'matematika') {
      const dyn = generateDynamicMathQuestion(topicId, diff, qType, safety);
      if (dyn && !chosen.some((c) => c.prompt === dyn.prompt)) {
        chosen.push({ ...dyn, fromKisiKisi });
        continue;
      }
    }

    const topicMeta = TOPICS.find((t) => t.id === topicId);
    if (topicMeta && safety <= topicMeta.summary.intiMateri.length * 2) {
      const factIdx = safety % topicMeta.summary.intiMateri.length;
      const fact = topicMeta.summary.intiMateri[factIdx];
      const prompt = `Benar atau Salah berdasarkan materi "${topicMeta.title}": ${fact}`;
      if (!chosen.some((c) => c.prompt === prompt)) {
        chosen.push({
          id: `dyn-bs-${topicId}-${safety}-${randInt(10, 99)}`,
          topicId,
          subjectId,
          jenjang,
          kelasRange: topicMeta.kelasRange,
          type: 'benar_salah',
          difficulty: 'mudah',
          prompt,
          options: ['Benar', 'Salah'],
          correctAnswer: 'Benar',
          explanation: {
            singkat: {
              jawabanBenar: 'Benar',
              langkah: [`Pernyataan tersebut sesuai dengan inti materi: "${fact}"`],
              alasanSalah: 'Konsep ini merupakan prinsip dasar pada topik ini.',
              tips: topicMeta.summary.tipsMengingat[0] ?? 'Baca kembali rangkuman inti materi.',
            },
            mudah: {
              analogi: `Cek kembali poin penting di rangkuman "${topicMeta.title}".`,
              langkahRinci: [fact],
            },
            kemungkinanError: 'Salah Konsep',
          },
          sourceLabel: `${topicMeta.summary.sumberRujukan} (Latihan Pemahaman)`,
          fromKisiKisi,
        });
      }
    } else {
      break;
    }
  }

  return chosen.slice(0, count);
}

/**
 * Builds questions directly 1-to-1 from every item in a parsed KisiKisiRecord,
 * matching each item's exact indicator, cognitive level, and question type.
 */
export function buildQuestionsFromKisiKisi(record: KisiKisiRecord, jenjang: Jenjang): Question[] {
  const result: Question[] = [];

  for (const item of record.items) {
    const baseQ =
      item.synthesizedQuestion ??
      synthesizeItemContent(item, record.subjectId, jenjang).question;

    const count = Math.max(1, item.questionCount || 1);
    for (let c = 0; c < count; c++) {
      if (c === 0) {
        result.push({
          ...baseQ,
          id: `${baseQ.id}-${c}`,
          kisiItemNumber: item.nomor,
          indicatorText: item.indikator,
          cognitiveLevel: item.cognitiveLevel ?? baseQ.cognitiveLevel,
          bentukSoalLabel: item.bentukSoalRaw ?? baseQ.bentukSoalLabel,
          fromKisiKisi: true,
        });
      } else {
        // If user set questionCount > 1 for a single indicator row, generate additional questions
        const extra = buildQuestionSet({
          subjectId: record.subjectId,
          topicIds: item.matchedTopicId ? [item.matchedTopicId] : [],
          jenjang,
          count: 1,
          difficulty: 'campuran',
          preferredTypes: [item.questionType],
          fromKisiKisi: true,
        })[0];
        if (extra) {
          result.push({
            ...extra,
            kisiItemNumber: item.nomor,
            indicatorText: item.indikator,
            cognitiveLevel: item.cognitiveLevel,
            bentukSoalLabel: item.bentukSoalRaw,
            fromKisiKisi: true,
          });
        }
      }
    }
  }

  return result;
}
