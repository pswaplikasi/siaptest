import { handleResearchKisi, readBody, sendJson } from './_lib/researchCore.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 200, { ok: true });
  }
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }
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
