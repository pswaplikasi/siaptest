import { sendJson } from './_lib/researchCore.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 200, { ok: true });
  }
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }
  return sendJson(res, 200, {
    ok: true,
    sources: ['Wikipedia Indonesia', 'Wikibooks Indonesia', 'DuckDuckGo', 'Wikipedia English'],
  });
}
