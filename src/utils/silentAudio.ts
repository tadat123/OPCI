let keepAliveAudio: HTMLAudioElement | null = null;
let keepAliveUrl: string | null = null;

function createSilentWavBlobUrl(): string {
  const sampleRate = 8000;
  const numSamples = sampleRate; // 1 second
  const dataSize = numSamples;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // AudioFormat = PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true); // ByteRate (8000 * 1 * 8/8)
  view.setUint16(32, 1, true); // BlockAlign
  view.setUint16(34, 8, true); // BitsPerSample
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  // Unsigned 8-bit PCM silence is 128 (0x80)
  const samples = new Uint8Array(buffer, 44);
  samples.fill(128);

  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

export async function startSilentBackgroundKeepAlive(): Promise<void> {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
  try {
    if (!keepAliveUrl) {
      keepAliveUrl = createSilentWavBlobUrl();
    }
    if (!keepAliveAudio) {
      keepAliveAudio = new Audio(keepAliveUrl);
      keepAliveAudio.loop = true;
      keepAliveAudio.volume = 0.001;
      keepAliveAudio.setAttribute('playsinline', 'true');
    }
    if (keepAliveAudio.paused) {
      await keepAliveAudio.play();
    }
  } catch {
    // Autoplay/background audio restrictions may block silent keep-alive; TTS still works normally
  }
}

export function stopSilentBackgroundKeepAlive(): void {
  if (!keepAliveAudio) return;
  try {
    keepAliveAudio.pause();
    keepAliveAudio.currentTime = 0;
  } catch {
    // ignore cleanup errors
  }
}
