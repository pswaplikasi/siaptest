import http from 'node:http';
import {
  callGeminiVisionOcr,
  fetchTtsAudio,
  handleResearchKisi,
  readBody,
  sendJson,
} from '../api/_lib/researchCore.js';

const PORT = 5180;

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 200, { ok: true });
  }

  const url = req.url?.split('?')[0] ?? '';

  if (req.method === 'GET' && url === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      sources: ['Wikipedia Indonesia', 'Wikibooks Indonesia', 'DuckDuckGo', 'Wikipedia English'],
    });
  }

  if (req.method === 'GET' && url === '/api/tts') {
    try {
      const reqUrl = new URL(req.url || '/api/tts', 'http://127.0.0.1');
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
      return;
    } catch (err) {
      return sendJson(res, 502, {
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal memuat suara TTS',
      });
    }
  }

  if (req.method === 'POST' && url === '/api/research-kisi') {
    try {
      const body = await readBody(req);
      const result = await handleResearchKisi(body);
      return sendJson(res, 200, result);
    } catch (err) {
      return sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Server error',
      });
    }
  }

  if (req.method === 'POST' && url === '/api/vision-ocr') {
    try {
      const body = await readBody(req);
      const { base64Data, mimeType, apiKey } = body;
      if (!apiKey) {
        return sendJson(res, 400, {
          ok: false,
          error: 'API Key Gemini diperlukan untuk Vision OCR.',
        });
      }
      const text = await callGeminiVisionOcr({ base64Data, mimeType, apiKey });
      return sendJson(res, 200, { ok: true, text });
    } catch (err) {
      return sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Vision OCR failed',
      });
    }
  }

  return sendJson(res, 404, { ok: false, error: 'Not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`SiapTes Multi-Source Teacher API running at http://127.0.0.1:${PORT}`);
});
