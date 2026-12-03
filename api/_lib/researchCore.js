export function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

export async function readBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return req.body ? JSON.parse(req.body) : {};
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf-8');
  return raw ? JSON.parse(raw) : {};
}

export function cleanSearchQuery(raw, subjectName, appendSubject = false) {
  const stopWords = new Set([
    'peserta', 'didik', 'murid', 'siswa', 'mampu', 'dapat', 'disajikan',
    'teks', 'pernyataan', 'kalimat', 'soal', 'cerita', 'dengan', 'tepat',
    'benar', 'dalam', 'pada', 'tentang', 'berdasarkan', 'yang', 'untuk',
    'melalui', 'menentukan', 'mengidentifikasi', 'menjelaskan', 'menganalisis',
    'memahami', 'mengetahui', 'menyebutkan', 'menguraikan', 'membandingkan',
    'suatu', 'secara', 'akibat', 'dari', 'atau', 'dan', 'antara', 'terhadap',
    'proses', 'pengertian', 'fungsi', 'macam', 'jenis', 'contoh', 'cara',
  ]);
  const words = Array.from(
    new Set(
      raw
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/gi, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 2 && !stopWords.has(w))
    )
  );
  const core = words.slice(0, 3).join(' ');
  if (!core) return subjectName;
  return appendSubject ? `${core} ${subjectName}`.trim() : core;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': 'SiapTesEduBot/2.0 (Educational Study Helper)',
        ...(options.headers ?? {}),
      },
    });
    return resp;
  } finally {
    clearTimeout(id);
  }
}

async function searchWikipedia(lang, query) {
  try {
    const searchUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&srlimit=2&format=json&utf8=1`;
    const r = await fetchWithTimeout(searchUrl);
    if (!r.ok) return [];
    const data = await r.json();
    const hits = data?.query?.search ?? [];
    if (hits.length === 0) return [];

    const titles = hits.map((h) => h.title).join('|');
    const extractUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles=${encodeURIComponent(
      titles
    )}&format=json&utf8=1`;
    const r2 = await fetchWithTimeout(extractUrl);
    const data2 = r2.ok ? await r2.json() : {};
    const pages = Object.values(data2?.query?.pages ?? {});

    return pages
      .filter((p) => p && p.extract && p.extract.trim().length > 30)
      .map((p) => ({
        sourceName: lang === 'id' ? 'Wikipedia Indonesia' : 'Wikipedia English',
        title: p.title,
        snippet: p.extract.replace(/\s+/g, ' ').trim().slice(0, 650),
        url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(
          p.title.replace(/ /g, '_')
        )}`,
      }));
  } catch {
    return [];
  }
}

async function searchWikibooksId(query) {
  try {
    const url = `https://id.wikibooks.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&srlimit=2&format=json&utf8=1`;
    const r = await fetchWithTimeout(url);
    if (!r.ok) return [];
    const data = await r.json();
    const hits = data?.query?.search ?? [];
    return hits
      .map((h) => ({
        sourceName: 'Wikibooks Indonesia (Buku Terbuka)',
        title: h.title,
        snippet: (h.snippet || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(),
        url: `https://id.wikibooks.org/wiki/${encodeURIComponent(
          h.title.replace(/ /g, '_')
        )}`,
      }))
      .filter((x) => x.snippet.length > 20);
  } catch {
    return [];
  }
}

async function searchDuckDuckGo(query) {
  try {
    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(
      query
    )}&format=json&no_html=1&skip_disambig=1`;
    const r = await fetchWithTimeout(url);
    if (!r.ok) return [];
    const data = await r.json();
    const results = [];
    if (data?.AbstractText) {
      results.push({
        sourceName: data.AbstractSource || 'DuckDuckGo Knowledge',
        title: data.Heading || query,
        snippet: data.AbstractText.slice(0, 600),
        url: data.AbstractURL || 'https://duckduckgo.com',
      });
    }
    return results;
  } catch {
    return [];
  }
}

export async function researchTopicMultiSource(topicText, subjectName) {
  const query = cleanSearchQuery(topicText, subjectName, false);
  const subjQ = cleanSearchQuery(topicText, subjectName, true);
  const isEnglishSubject = subjectName.toLowerCase().includes('inggris');

  const [wikiId, wikibooks, ddg, wikiEnPrimary] = await Promise.all([
    searchWikipedia('id', subjQ),
    searchWikibooksId(subjQ),
    searchDuckDuckGo(isEnglishSubject ? `${query} english grammar` : subjQ),
    isEnglishSubject ? searchWikipedia('en', query) : Promise.resolve([]),
  ]);

  let combined = isEnglishSubject
    ? [...wikiEnPrimary, ...wikiId, ...wikibooks, ...ddg]
    : [...wikiId, ...wikibooks, ...ddg];

  if (combined.length === 0) {
    const [wikiId2, wikiEn] = await Promise.all([
      searchWikipedia('id', query),
      searchWikipedia('en', query),
    ]);
    combined = [...wikiId2, ...wikiEn];
  }
  return combined.slice(0, 4);
}

export async function callGeminiTeacher({ items, sourcesById, subjectName, kelas, jenjang, apiKey }) {
  const contextLines = items.map((it) => {
    const srcs = sourcesById[it.id] ?? [];
    const srcText = srcs.map((s) => `[${s.sourceName}: ${s.title}] ${s.snippet}`).join(' | ');
    return `NO ${it.nomor} | Bentuk: ${it.questionType} | Level: ${it.cognitiveLevel || 'L2'} | Topik: ${it.topicTitle} | Indikator: ${it.indikator} | Referensi: ${srcText || 'Kurikulum Merdeka Kemdikbud'}`;
  });

  const prompt = `Kamu adalah seorang Guru ${subjectName} terbaik untuk anak ${jenjang} Kelas ${kelas} di Indonesia yang sangat sabar, kreatif, dan pintar menjelaskan materi sulit menjadi super mudah dipahami anak.

ATURAN WAJIB:
- Semua materi, contoh soal, dan latihan WAJIB 100% sesuai dengan mata pelajaran "${subjectName}" untuk tingkat "${jenjang} Kelas ${kelas}".
- Jika mata pelajaran adalah Bahasa Inggris, gunakan kalimat/teks/soal Bahasa Inggris yang sesuai tingkat ${jenjang} Kelas ${kelas} (dengan penjelasan Bahasa Indonesia yang ramah anak).

Berdasarkan daftar Kisi-Kisi dan referensi sumber di bawah ini, buatkan untuk SETIAP nomor:
1. "material":
   - "bahasaAnak": Penjelasan super sederhana memakai analogi sehari-hari yang mudah dipahami siswa Kelas ${kelas}.
   - "ringkasan": Rangkuman inti materi yang penting dan akurat sesuai buku sekolah.
   - "poinKunci": Array berisi 3 poin penting singkat.
   - "trikHafal": Jembatan keledai / rumus cepat 5 detik.
   - "contohPenerapan": 1 contoh soal singkat beserta penyelesaiannya.
   - "tipsMenjawab": Strategi cepat menjawab soal tipe ini saat ujian.
2. "question":
   - "stimulus": Teks bacaan/stimulus singkat (jika indikator menyebut "Disajikan teks/kutipan/soal cerita").
   - "prompt": Pertanyaan latihan orisinal yang sesuai persis dengan indikator dan bentuk soal ("pg", "pg_kompleks", "benar_salah", "menjodohkan", "isian", "uraian").
   - "options": Array 4 opsi jawaban (jika pg atau pg_kompleks), atau ["Benar", "Salah"] (jika benar_salah).
   - "correctAnswer": Jawaban benar yang akurat.
   - "correctAnswers": Array jawaban benar (WAJIB diisi jika bentuk soal pg_kompleks).
   - "matchingPairs": Array [{"left":"...", "right":"..."}] minimal 3 pasang (WAJIB diisi jika bentuk soal menjodohkan).
   - "explanationLangkah": Array 2-3 langkah penyelesaian yang sangat jelas untuk anak.
   - "explanationAnalogi": Penjelasan mudah dengan perumpamaan agar anak langsung paham kenapa jawabannya itu.
   - "explanationTips": Tips agar tidak salah lagi.

Balas HANYA dalam JSON valid berbentuk object dengan key "results" berupa array berisi object { "nomor": number, "material": {...}, "question": {...} }.

DAFTAR KISI-KISI:
${contextLines.join('\n')}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const resp = await fetchWithTimeout(
    endpoint,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.4,
        },
      }),
    },
    30000
  );

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Gemini API error (${resp.status}): ${errText.slice(0, 200)}`);
  }

  const data = await resp.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
  return JSON.parse(text);
}

export async function callGeminiVisionOcr({ base64Data, mimeType, apiKey }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const resp = await fetchWithTimeout(
    endpoint,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: 'Baca seluruh isi gambar kisi-kisi ujian sekolah ini dengan teliti. Tuliskan ulang mata pelajaran, kelas, lalu ubah tabel kisi-kisi menjadi format tabel Markdown: | No. | Elemen | Tujuan Pembelajaran | Indikator Soal | Level Kognitif | Bentuk Soal | sehingga setiap nomor soal berada di barisnya masing-masing. Abaikan nama guru/kepala sekolah/NIP.',
              },
              {
                inlineData: {
                  mimeType,
                  data: base64Data,
                },
              },
            ],
          },
        ],
      }),
    },
    30000
  );

  if (!resp.ok) {
    throw new Error(`Vision API error (${resp.status})`);
  }
  const data = await resp.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

export async function handleResearchKisi(body) {
  const { items = [], subjectName = '', kelas = 4, jenjang = 'SD', aiKey = '' } = body;

  const sourcesById = {};
  const cache = new Map();
  const batchSize = 4;

  for (let i = 0; i < items.length; i += batchSize) {
    const slice = items.slice(i, i + batchSize);
    await Promise.all(
      slice.map(async (item) => {
        const key = cleanSearchQuery(`${item.topicTitle} ${item.indikator}`, subjectName);
        if (cache.has(key)) {
          sourcesById[item.id] = cache.get(key);
        } else {
          const found = await researchTopicMultiSource(
            `${item.topicTitle} ${item.indikator}`,
            subjectName
          );
          cache.set(key, found);
          sourcesById[item.id] = found;
        }
      })
    );
  }

  let aiGenerated = null;
  let aiError = null;
  if (aiKey && aiKey.trim()) {
    try {
      const targetItems = items.slice(0, 25);
      aiGenerated = await callGeminiTeacher({
        items: targetItems,
        sourcesById,
        subjectName,
        kelas,
        jenjang,
        apiKey: aiKey.trim(),
      });
    } catch (err) {
      aiError = err instanceof Error ? err.message : 'Gagal menghubungi AI';
    }
  }

  return {
    ok: true,
    sourcesById,
    aiResults: aiGenerated?.results ?? null,
    aiError,
  };
}

export async function fetchTtsAudio({ text = '', lang = 'id' }) {
  const cleanText = String(text).replace(/\s+/g, ' ').trim().slice(0, 200);
  if (!cleanText) {
    throw new Error('Text is required');
  }
  const tl = String(lang).toLowerCase().startsWith('en') ? 'en' : 'id';
  const ttsUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${encodeURIComponent(
    cleanText
  )}`;

  const resp = await fetchWithTimeout(
    ttsUrl,
    {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        Referer: 'https://translate.google.com/',
      },
    },
    8000
  );

  if (!resp.ok) {
    throw new Error(`TTS upstream error (${resp.status})`);
  }

  const arrayBuffer = await resp.arrayBuffer();
  return {
    buffer: Buffer.from(arrayBuffer),
    contentType: resp.headers.get('content-type') || 'audio/mpeg',
  };
}
