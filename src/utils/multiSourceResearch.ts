import { Jenjang, KisiKisiItem, Question, SourceReference, SubjectId } from '../types';
import { SUBJECTS } from '../data/curriculum';

interface AiResultRow {
  nomor: number;
  material?: {
    bahasaAnak?: string;
    ringkasan?: string;
    poinKunci?: string[];
    trikHafal?: string;
    contohPenerapan?: string;
    tipsMenjawab?: string;
  };
  question?: {
    stimulus?: string;
    prompt?: string;
    options?: string[];
    correctAnswer?: string;
    correctAnswers?: string[];
    matchingPairs?: { left: string; right: string }[];
    explanationLangkah?: string[];
    explanationAnalogi?: string;
    explanationTips?: string;
  };
}

/**
 * Queries the backend Multi-Source Teacher API (/api/research-kisi) to fetch
 * real educational references from Wikipedia ID, Wikibooks ID, DuckDuckGo, Wikipedia EN
 * and optionally synthesize kid-friendly material + questions via AI Guru.
 */
export async function enrichKisiKisiFromAllSources(params: {
  items: KisiKisiItem[];
  subjectId: SubjectId;
  kelas: number;
  jenjang: Jenjang;
  aiKey?: string;
}): Promise<{
  enrichedItems: KisiKisiItem[];
  totalSourcesFound: number;
  usedAi: boolean;
  aiError?: string;
}> {
  const { items, subjectId, kelas, jenjang, aiKey } = params;
  const subjectName = SUBJECTS.find((s) => s.id === subjectId)?.name ?? subjectId;

  try {
    const resp = await fetch('/api/research-kisi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map((it) => ({
          id: it.id,
          nomor: it.nomor,
          topicTitle: it.topicTitle,
          indikator: it.indikator,
          questionType: it.questionType,
          cognitiveLevel: it.cognitiveLevel,
        })),
        subjectName,
        kelas,
        jenjang,
        aiKey: aiKey ?? '',
      }),
    });

    if (!resp.ok) {
      throw new Error('Backend search unavailable');
    }

    const data = (await resp.json()) as {
      ok: boolean;
      sourcesById?: Record<string, SourceReference[]>;
      aiResults?: AiResultRow[] | null;
      aiError?: string | null;
    };

    const sourcesById = data.sourcesById ?? {};
    const aiMap = new Map<number, AiResultRow>();
    if (Array.isArray(data.aiResults)) {
      for (const r of data.aiResults) {
        aiMap.set(Number(r.nomor), r);
      }
    }

    let totalSourcesFound = 0;

    const enrichedItems = items.map((item) => {
      const refs = sourcesById[item.id] ?? [];
      totalSourcesFound += refs.length;
      const aiRow = aiMap.get(item.nomor);

      // Case 1: AI Guru generated complete tailored material & question
      if (aiRow?.material && aiRow?.question) {
        const m = aiRow.material;
        const q = aiRow.question;
        const synthMat = {
          bahasaAnak: m.bahasaAnak || item.synthesizedMaterial?.bahasaAnak || '',
          ringkasan: m.ringkasan || item.synthesizedMaterial?.ringkasan || '',
          poinKunci:
            m.poinKunci && m.poinKunci.length > 0
              ? m.poinKunci
              : item.synthesizedMaterial?.poinKunci ?? [],
          trikHafal: m.trikHafal || item.synthesizedMaterial?.trikHafal || '',
          contohPenerapan:
            m.contohPenerapan || item.synthesizedMaterial?.contohPenerapan || '',
          tipsMenjawab: m.tipsMenjawab || item.synthesizedMaterial?.tipsMenjawab || '',
          sources: refs,
          generatedByAi: true,
        };

        const existingQ = item.synthesizedQuestion;
        const synthQ: Question = {
          id: existingQ?.id ?? `ai-${item.nomor}-${Date.now()}`,
          topicId: item.matchedTopicId ?? `kisi-${item.nomor}`,
          subjectId,
          jenjang,
          kelasRange: [kelas, kelas],
          type: item.questionType,
          bentukSoalLabel: item.bentukSoalRaw || item.questionType.toUpperCase(),
          difficulty: existingQ?.difficulty ?? 'sedang',
          stimulus: q.stimulus || undefined,
          prompt: q.prompt || existingQ?.prompt || item.indikator,
          options: q.options && q.options.length > 0 ? q.options : existingQ?.options,
          correctAnswer: q.correctAnswer || existingQ?.correctAnswer || '',
          correctAnswers:
            q.correctAnswers && q.correctAnswers.length > 0
              ? q.correctAnswers
              : existingQ?.correctAnswers,
          matchingPairs:
            q.matchingPairs && q.matchingPairs.length > 0
              ? q.matchingPairs
              : existingQ?.matchingPairs,
          cognitiveLevel: item.cognitiveLevel,
          indicatorText: item.indikator,
          kisiItemNumber: item.nomor,
          explanation: {
            singkat: {
              jawabanBenar: q.correctAnswer || existingQ?.correctAnswer || '',
              langkah:
                q.explanationLangkah && q.explanationLangkah.length > 0
                  ? q.explanationLangkah
                  : existingQ?.explanation.singkat.langkah ?? [],
              alasanSalah: 'Pilihan lain tidak sesuai dengan konsep pada bacaan/indikator.',
              tips:
                q.explanationTips ||
                existingQ?.explanation.singkat.tips ||
                'Baca indikator dan kata kunci soal dengan teliti.',
            },
            mudah: {
              analogi:
                q.explanationAnalogi ||
                existingQ?.explanation.mudah.analogi ||
                synthMat.bahasaAnak,
              langkahRinci:
                q.explanationLangkah && q.explanationLangkah.length > 0
                  ? q.explanationLangkah
                  : existingQ?.explanation.mudah.langkahRinci ?? [],
            },
            kemungkinanError: 'Salah Konsep',
          },
          sourceLabel: `AI Guru + ${refs[0]?.sourceName ?? 'Kurikulum Merdeka'}`,
          fromKisiKisi: true,
        };

        return {
          ...item,
          synthesizedMaterial: synthMat,
          synthesizedQuestion: synthQ,
        };
      }

      // Case 2: No AI key — enrich fallback items using REAL retrieved Wikipedia/Wikibooks facts!
      if (refs.length > 0 && item.synthesizedMaterial) {
        const topRef = refs[0];
        const sentences = topRef.snippet
          .split(/(?<=[.!?])\s+/)
          .map((s) => s.trim())
          .filter((s) => s.length > 25);

        const isFallback = item.synthesizedQuestion?.sourceLabel.includes('Sesuai Kisi-Kisi No.') &&
          item.synthesizedQuestion?.prompt.includes('manakah pernyataan atau jawaban yang paling tepat terkait');

        const enrichedMaterial = {
          ...item.synthesizedMaterial,
          ringkasan: isFallback && sentences.length > 0
            ? `${sentences.slice(0, 2).join(' ')} (${item.synthesizedMaterial.ringkasan})`
            : item.synthesizedMaterial.ringkasan,
          poinKunci: isFallback && sentences.length > 0
            ? [
                sentences[0],
                ...(sentences[1] ? [sentences[1]] : []),
                `Target Kisi-Kisi: ${item.indikator}`,
              ]
            : item.synthesizedMaterial.poinKunci,
          sources: refs,
        };

        let updatedQ = item.synthesizedQuestion;
        if (isFallback && sentences.length > 0 && updatedQ) {
          // Turn real encyclopedic fact into a real comprehension question!
          const fact = sentences[0];
          if (item.questionType === 'benar_salah') {
            updatedQ = {
              ...updatedQ,
              stimulus: `Sumber Referensi (${topRef.sourceName} – ${topRef.title}):\n"${topRef.snippet}"`,
              prompt: `Pernyataan berdasarkan materi ${item.topicTitle}: "${fact}"`,
              options: ['Benar', 'Salah'],
              correctAnswer: 'Benar',
              explanation: {
                singkat: {
                  jawabanBenar: 'Benar',
                  langkah: [`Sesuai penjelasan dari ${topRef.sourceName}: "${fact}"`],
                  alasanSalah: 'Pernyataan tersebut adalah fakta utama dari topik ini.',
                  tips: 'Cocokkan pernyataan dengan kalimat utama pada rangkuman materi.',
                },
                mudah: {
                  analogi: `Bayangkan kamu membaca ringkasan ensiklopedia tentang ${topRef.title}: kalimat itu persis menjelaskan intinya!`,
                  langkahRinci: [fact],
                },
                kemungkinanError: 'Salah Konsep',
              },
              sourceLabel: `Riset Multi-Sumber (${topRef.sourceName})`,
            };
          } else if (item.questionType === 'pg') {
            updatedQ = {
              ...updatedQ,
              stimulus: `Bacalah ringkasan materi (${topRef.sourceName} – ${topRef.title}) berikut!\n"${topRef.snippet}"`,
              prompt: `Berdasarkan bacaan dan indikator "${item.indikator}", penjelasan yang paling tepat mengenai ${topRef.title} adalah ...`,
              options: [
                fact,
                `${topRef.title} tidak memiliki hubungan dengan materi ${subjectName}`,
                `${topRef.title} hanya berlaku untuk benda mati dan tidak bisa dipelajari`,
                'Semua pernyataan di atas keliru karena bertentangan dengan bacaan',
              ],
              correctAnswer: fact,
              explanation: {
                singkat: {
                  jawabanBenar: fact,
                  langkah: [
                    `Perhatikan kalimat utama pada bacaan dari ${topRef.sourceName}.`,
                    `Penjelasan yang tepat: "${fact}"`,
                  ],
                  alasanSalah: 'Pilihan lain tidak sesuai dengan isi bacaan referensi.',
                  tips: 'Selalu cek kata kunci yang muncul di kalimat pertama bacaan!',
                },
                mudah: {
                  analogi: `Cukup lihat kalimat pembuka di kotak bacaan atas—jawabannya ada di sana!`,
                  langkahRinci: [fact],
                },
                kemungkinanError: 'Kurang Teliti',
              },
              sourceLabel: `Riset Multi-Sumber (${topRef.sourceName})`,
            };
          }
        }

        return {
          ...item,
          synthesizedMaterial: enrichedMaterial,
          synthesizedQuestion: updatedQ,
        };
      }

      return item;
    });

    return {
      enrichedItems,
      totalSourcesFound,
      usedAi: Boolean(aiMap.size > 0),
      aiError: data.aiError ?? undefined,
    };
  } catch {
    return {
      enrichedItems: items,
      totalSourcesFound: 0,
      usedAi: false,
    };
  }
}
