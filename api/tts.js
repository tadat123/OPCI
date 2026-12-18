const MAX_CHUNK_LEN = 180;

export function splitTextIntoChunks(rawText) {
  const cleaned = String(rawText || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];

  const sentences = cleaned.split(/(?<=[.!?])\s+/);
  const chunks = [];
  let current = '';

  const pushCurrent = () => {
    const trimmed = current.trim();
    if (trimmed) chunks.push(trimmed);
    current = '';
  };

  for (const sentence of sentences) {
    if (sentence.length <= MAX_CHUNK_LEN) {
      const candidate = current ? `${current} ${sentence}` : sentence;
      if (candidate.length <= MAX_CHUNK_LEN) {
        current = candidate;
      } else {
        pushCurrent();
        current = sentence;
      }
      continue;
    }

    // Split long sentences by comma/clause or word boundary
    pushCurrent();
    const clauses = sentence.split(/(?<=[,;:])\s+/);
    for (const clause of clauses) {
      if (clause.length <= MAX_CHUNK_LEN) {
        const candidate = current ? `${current} ${clause}` : clause;
        if (candidate.length <= MAX_CHUNK_LEN) {
          current = candidate;
        } else {
          pushCurrent();
          current = clause;
        }
      } else {
        pushCurrent();
        const words = clause.split(/\s+/);
        for (const word of words) {
          const candidate = current ? `${current} ${word}` : word;
          if (candidate.length <= MAX_CHUNK_LEN) {
            current = candidate;
          } else {
            pushCurrent();
            current = word.slice(0, MAX_CHUNK_LEN);
          }
        }
      }
    }
  }

  pushCurrent();
  return chunks;
}

async function fetchChunkMp3(chunk, attempt = 1) {
  const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=${encodeURIComponent(
    chunk
  )}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      Referer: 'https://translate.google.com/',
    },
  });

  if (!res.ok) {
    if (attempt < 2) {
      return fetchChunkMp3(chunk, attempt + 1);
    }
    throw new Error(`TTS upstream HTTP ${res.status}`);
  }

  const ab = await res.arrayBuffer();
  return new Uint8Array(ab);
}

export async function synthesizeEnglishMp3(text) {
  const chunks = splitTextIntoChunks(text);
  if (chunks.length === 0) {
    throw new Error('Missing text parameter');
  }

  // Fetch chunks sequentially in small batches (or concurrently up to 4) while preserving exact order
  const buffers = new Array(chunks.length);
  const concurrency = 4;
  let cursor = 0;

  async function worker() {
    while (cursor < chunks.length) {
      const idx = cursor++;
      buffers[idx] = await fetchChunkMp3(chunks[idx]);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, chunks.length) }, () => worker());
  await Promise.all(workers);

  const totalLength = buffers.reduce((sum, arr) => sum + arr.byteLength, 0);
  const merged = new Uint8Array(totalLength);
  let offset = 0;
  for (const part of buffers) {
    merged.set(part, offset);
    offset += part.byteLength;
  }
  return merged;
}

async function readBodyText(req) {
  if (typeof req.body === 'string') return req.body;
  if (req.body && typeof req.body === 'object') return JSON.stringify(req.body);
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += typeof chunk === 'string' ? chunk : chunk.toString('utf8');
    });
    req.on('end', () => resolve(raw));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.end();
    return;
  }

  try {
    let text = '';
    if (req.method === 'POST') {
      if (req.body && typeof req.body === 'object' && typeof req.body.text === 'string') {
        text = req.body.text;
      } else {
        const raw = await readBodyText(req);
        try {
          const parsed = JSON.parse(raw || '{}');
          text = typeof parsed.text === 'string' ? parsed.text : '';
        } catch {
          text = '';
        }
      }
    } else if (req.method === 'GET') {
      const urlObj = new URL(req.url || '/', 'http://localhost');
      text = urlObj.searchParams.get('text') || '';
    } else {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }

    if (!text.trim()) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Missing text' }));
      return;
    }

    const mp3 = await synthesizeEnglishMp3(text);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    res.setHeader('Content-Length', String(mp3.byteLength));
    res.end(mp3);
  } catch (err) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'TTS synthesis failed',
      })
    );
  }
}
