import { callGeminiVisionOcr, readBody, sendJson } from './_lib/researchCore.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 200, { ok: true });
  }
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }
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
