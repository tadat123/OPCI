import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

function devTtsSplitChunks(rawText: string): string[] {
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const maxLen = 180;
  const sentences = cleaned.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = '';

  const flush = () => {
    const t = current.trim();
    if (t) chunks.push(t);
    current = '';
  };

  for (const s of sentences) {
    if (s.length <= maxLen) {
      const cand = current ? `${current} ${s}` : s;
      if (cand.length <= maxLen) current = cand;
      else {
        flush();
        current = s;
      }
    } else {
      flush();
      for (const w of s.split(/\s+/)) {
        const cand = current ? `${current} ${w}` : w;
        if (cand.length <= maxLen) current = cand;
        else {
          flush();
          current = w.slice(0, maxLen);
        }
      }
    }
  }
  flush();
  return chunks;
}

function localTtsApiPlugin(): Plugin {
  return {
    name: 'local-tts-api-middleware',
    configureServer(server) {
      server.middlewares.use('/api/tts', async (req, res, next) => {
        if (req.method !== 'POST' && req.method !== 'GET') {
          next();
          return;
        }
        try {
          let text = '';
          if (req.method === 'POST') {
            const raw = await new Promise<string>((resolve, reject) => {
              let body = '';
              req.on('data', (chunk: Uint8Array | string) => {
                body += typeof chunk === 'string' ? chunk : new TextDecoder().decode(chunk);
              });
              req.on('end', () => resolve(body));
              req.on('error', reject);
            });
            const parsed = JSON.parse(raw || '{}') as { text?: string };
            text = typeof parsed.text === 'string' ? parsed.text : '';
          } else {
            const u = new URL(req.url || '/', 'http://localhost');
            text = u.searchParams.get('text') || '';
          }

          const chunks = devTtsSplitChunks(text);
          if (chunks.length === 0) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Missing text' }));
            return;
          }

          const parts = await Promise.all(
            chunks.map(async (c) => {
              const r = await fetch(
                `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=${encodeURIComponent(
                  c
                )}`,
                { headers: { 'User-Agent': 'Mozilla/5.0' } }
              );
              if (!r.ok) throw new Error(`TTS upstream HTTP ${r.status}`);
              return new Uint8Array(await r.arrayBuffer());
            })
          );

          const total = parts.reduce((acc, p) => acc + p.byteLength, 0);
          const merged = new Uint8Array(total);
          let offset = 0;
          for (const p of parts) {
            merged.set(p, offset);
            offset += p.byteLength;
          }

          res.statusCode = 200;
          res.setHeader('Content-Type', 'audio/mpeg');
          res.setHeader('Content-Length', String(merged.byteLength));
          res.end(merged);
        } catch (err) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'TTS error',
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [
    localTtsApiPlugin(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'OPIc AL Studio',
        short_name: 'OPIc AL',
        description: 'OPIc Advanced Low Sprint — Mock Test, Samples & Gemini AI Coach',
        theme_color: '#141413',
        background_color: '#F7F6F2',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
});
