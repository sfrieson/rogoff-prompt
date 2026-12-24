import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { checkPrompt } from './lib/jev.js';

export const MAX_CHARS = 20_000;
const FILES = {
  '/': ['index.html', 'text/html'],
  '/app.js': ['app.js', 'text/javascript'],
  '/style.css': ['style.css', 'text/css'],
};

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, { 'content-type': `${type}; charset=utf-8`, 'x-content-type-options': 'nosniff' });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_CHARS * 6) return null;
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks));
  } catch {
    return null;
  }
}

export function createApp({ apiKey, fetchImpl } = {}) {
  return createServer(async (req, res) => {
    // Only answer to local names, so other sites can't reach this through DNS rebinding.
    const host = (req.headers.host ?? '').replace(/:\d+$/, '');
    if (host !== 'localhost' && host !== '127.0.0.1') return send(res, 403, { error: 'Forbidden' });

    const path = req.url.split('?')[0];
    if (req.method === 'GET' && Object.hasOwn(FILES, path)) {
      const [name, type] = FILES[path];
      return send(res, 200, await readFile(new URL(`./public/${name}`, import.meta.url)), type);
    }
    if (req.method !== 'POST' || path !== '/api/check') return send(res, 404, { error: 'Not found' });

    // Requiring JSON forces a preflight on cross-site requests, which we never approve.
    if (!req.headers['content-type']?.startsWith('application/json')) {
      return send(res, 415, { error: 'Send JSON' });
    }
    const prompt = (await readJson(req))?.prompt;
    if (typeof prompt !== 'string' || !prompt.trim()) return send(res, 400, { error: 'Paste a prompt first.' });
    if (prompt.length > MAX_CHARS) return send(res, 413, { error: `Keep it under ${MAX_CHARS} characters.` });
    if (!apiKey) return send(res, 500, { error: 'TYPESAFE_API_KEY is not set. Add it to .env and restart.' });

    try {
      send(res, 200, await checkPrompt(prompt, { apiKey, fetchImpl }));
    } catch (error) {
      console.error(error.message);
      send(res, 502, { error: `The check failed: ${error.message}` });
    }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT) || 4817;
  createApp({ apiKey: process.env.TYPESAFE_API_KEY }).listen(port, '127.0.0.1', () => {
    console.log(`Open http://localhost:${port}`);
  });
}
