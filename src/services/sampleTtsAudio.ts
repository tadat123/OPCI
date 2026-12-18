import { get, set } from 'idb-keyval';
import { GoogleGenAI } from '@google/genai';
import { SampleAnswerItem } from '../types';

interface CachedTtsBlobEntry {
  blob: Blob;
  mimeType: string;
  savedAt: string;
}

const memUrlMap = new Map<string, string>();
const inFlightMap = new Map<string, Promise<string>>();

let persistentAudio: HTMLAudioElement | null = null;

function createSilentWavDataUrl(): string {
  const sampleRate = 8000;
  const numSamples = sampleRate; // 1 second
  const buffer = new ArrayBuffer(44 + numSamples);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true);
  writeStr(32, '\x01\x00\x08\x00');
  writeStr(36, 'data');
  view.setUint32(40, numSamples, true);

  const bytes = new Uint8Array(buffer);
  bytes.fill(128, 44);

  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

export const SILENT_WAV_DATA_URL =
  typeof window !== 'undefined' ? createSilentWavDataUrl() : '';

export function getPersistentPodcastAudio(): HTMLAudioElement | null {
  if (typeof document === 'undefined') return null;
  if (persistentAudio && document.body.contains(persistentAudio)) {
    return persistentAudio;
  }
  const existing = document.getElementById('opic-podcast-audio') as HTMLAudioElement | null;
  if (existing) {
    persistentAudio = existing;
    return existing;
  }
  const audio = document.createElement('audio');
  audio.id = 'opic-podcast-audio';
  audio.preload = 'auto';
  audio.setAttribute('playsinline', 'true');
  audio.setAttribute('webkit-playsinline', 'true');
  audio.style.display = 'none';
  document.body.appendChild(audio);
  persistentAudio = audio;
  return audio;
}

export function buildTrackText(item: SampleAnswerItem, includePrompt: boolean): string {
  const answerText = item.sections.map((s) => s.en).join(' ').trim();
  if (!includePrompt || !item.prompt.trim()) {
    return answerText;
  }
  const qPrefix = item.questionNumber ? `Question ${item.questionNumber}. ` : '';
  return `${qPrefix}${item.prompt.trim()} Sample answer: ${answerText}`;
}

function hashText(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

export function getTrackCacheKey(item: SampleAnswerItem, includePrompt: boolean): string {
  const text = buildTrackText(item, includePrompt);
  return `tts_mp3_v1_${item.id}_${includePrompt ? 'full' : 'ans'}_${hashText(text)}`;
}

export function getSyncTrackBlobUrl(
  item: SampleAnswerItem,
  includePrompt: boolean
): string | undefined {
  return memUrlMap.get(getTrackCacheKey(item, includePrompt));
}

export async function hydrateTracksFromIdb(
  items: SampleAnswerItem[],
  includePrompt: boolean
): Promise<Set<string>> {
  const cachedIds = new Set<string>();
  await Promise.all(
    items.map(async (item) => {
      const key = getTrackCacheKey(item, includePrompt);
      if (memUrlMap.has(key)) {
        cachedIds.add(item.id);
        return;
      }
      try {
        const entry = await get<CachedTtsBlobEntry>(key);
        if (entry?.blob && entry.blob.size > 0) {
          const url = URL.createObjectURL(entry.blob);
          memUrlMap.set(key, url);
          cachedIds.add(item.id);
        }
      } catch {
        // ignore IDB read errors
      }
    })
  );
  return cachedIds;
}

function base64ToUint8Array(base64: string): Uint8Array {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function wrapPcm16ToWav(pcmBytes: Uint8Array, sampleRate = 24000): Blob {
  const buffer = new ArrayBuffer(44 + pcmBytes.byteLength);
  const view = new DataView(buffer);
  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcmBytes.byteLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, pcmBytes.byteLength, true);
  new Uint8Array(buffer, 44).set(pcmBytes);
  return new Blob([buffer], { type: 'audio/wav' });
}

async function synthesizeViaApiTts(text: string): Promise<Blob> {
  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) {
    throw new Error(`API TTS HTTP ${res.status}`);
  }
  const blob = await res.blob();
  if (!blob || blob.size < 256) {
    throw new Error('Dữ liệu audio trả về rỗng.');
  }
  return blob;
}

async function synthesizeViaGeminiTts(text: string, apiKey: string): Promise<Blob> {
  const ai = new GoogleGenAI({ apiKey: apiKey.trim(), apiVersion: 'v1beta' });
  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash-lite-tts',
    contents: text,
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Aoede' },
        },
      },
    },
  });

  const part = response.candidates?.[0]?.content?.parts?.[0];
  const inline = part?.inlineData;
  if (!inline?.data) {
    throw new Error('Gemini TTS không trả về dữ liệu âm thanh.');
  }
  const rawBytes = base64ToUint8Array(inline.data);
  const mime = (inline.mimeType || 'audio/wav').toLowerCase();
  if (mime.includes('l16') || mime.includes('pcm')) {
    const rateMatch = mime.match(/rate=(\d+)/);
    const rate = rateMatch ? Number(rateMatch[1]) : 24000;
    return wrapPcm16ToWav(rawBytes, rate);
  }
  return new Blob([rawBytes.buffer as ArrayBuffer], { type: mime.split(';')[0] || 'audio/wav' });
}

export async function ensureTrackBlobUrl(
  item: SampleAnswerItem,
  includePrompt: boolean,
  apiKey?: string
): Promise<string> {
  const key = getTrackCacheKey(item, includePrompt);
  const existingMem = memUrlMap.get(key);
  if (existingMem) return existingMem;

  const pending = inFlightMap.get(key);
  if (pending) return pending;

  const task = (async (): Promise<string> => {
    try {
      const idbEntry = await get<CachedTtsBlobEntry>(key);
      if (idbEntry?.blob && idbEntry.blob.size > 0) {
        const url = URL.createObjectURL(idbEntry.blob);
        memUrlMap.set(key, url);
        return url;
      }
    } catch {
      // ignore IDB read failures
    }

    const spokenText = buildTrackText(item, includePrompt);
    let blob: Blob;
    try {
      blob = await synthesizeViaApiTts(spokenText);
    } catch (apiErr) {
      if (apiKey?.trim()) {
        blob = await synthesizeViaGeminiTts(spokenText, apiKey);
      } else {
        throw apiErr;
      }
    }

    try {
      await set(key, {
        blob,
        mimeType: blob.type || 'audio/mpeg',
        savedAt: new Date().toISOString(),
      } satisfies CachedTtsBlobEntry);
    } catch {
      // Quota errors shouldn't break playback
    }

    const url = URL.createObjectURL(blob);
    memUrlMap.set(key, url);
    return url;
  })();

  inFlightMap.set(key, task);
  try {
    return await task;
  } finally {
    inFlightMap.delete(key);
  }
}
