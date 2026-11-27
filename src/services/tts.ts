let keepAliveTimer: number | null = null;

function clearKeepAlive(): void {
  if (keepAliveTimer !== null) {
    window.clearInterval(keepAliveTimer);
    keepAliveTimer = null;
  }
}

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getAvailableEnglishVoices(): SpeechSynthesisVoice[] {
  if (!isTtsSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  // Prioritize en-US natural voices first
  const priorityNames = ['ava', 'samantha', 'google us english', 'aria', 'jenny', 'guy', 'alex', 'allison'];
  return [...enVoices].sort((a, b) => {
    const aUs = a.lang.toLowerCase() === 'en-us' ? 1 : 0;
    const bUs = b.lang.toLowerCase() === 'en-us' ? 1 : 0;
    if (aUs !== bUs) return bUs - aUs;
    const aPri = priorityNames.some((n) => a.name.toLowerCase().includes(n)) ? 1 : 0;
    const bPri = priorityNames.some((n) => b.name.toLowerCase().includes(n)) ? 1 : 0;
    return bPri - aPri;
  });
}

export function stopSpeaking(): void {
  clearKeepAlive();
  if (isTtsSupported()) {
    window.speechSynthesis.cancel();
  }
}

export interface SpeakOptions {
  rate?: number;
  voiceURI?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

export function speakText(text: string, options: SpeakOptions = {}): void {
  if (!isTtsSupported() || !text.trim()) {
    options.onEnd?.();
    return;
  }

  stopSpeaking();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = options.rate ?? 0.95;
  utterance.pitch = 1.0;

  const voices = getAvailableEnglishVoices();
  if (options.voiceURI) {
    const chosen = voices.find((v) => v.voiceURI === options.voiceURI);
    if (chosen) utterance.voice = chosen;
  } else if (voices.length > 0) {
    utterance.voice = voices[0];
  }

  utterance.onstart = () => {
    options.onStart?.();
    // Workaround for Chrome Android 15-second utterance cutoff bug
    clearKeepAlive();
    keepAliveTimer = window.setInterval(() => {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      } else {
        clearKeepAlive();
      }
    }, 10000);
  };

  utterance.onend = () => {
    clearKeepAlive();
    options.onEnd?.();
  };

  utterance.onerror = () => {
    clearKeepAlive();
    options.onError?.();
  };

  window.speechSynthesis.speak(utterance);
}
