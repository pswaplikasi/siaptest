import { fetchTtsAudio, sendJson } from './_lib/researchCore.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 200, { ok: true });
  }
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  try {
    const reqUrl = new URL(req.url || '/api/tts', 'http://localhost');
    const text = reqUrl.searchParams.get('text') || '';
    const lang = reqUrl.searchParams.get('lang') || 'id';

    if (!text.trim()) {
      return sendJson(res, 400, { ok: false, error: 'Parameter text wajib diisi.' });
    }

    const { buffer, contentType } = await fetchTtsAudio({ text, lang });
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': buffer.length,
      'Cache-Control': 'public, max-age=86400',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(buffer);
  } catch (err) {
    return sendJson(res, 502, {
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal memuat suara TTS',
    });
  }
}
