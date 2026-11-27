import { useCallback, useEffect, useRef, useState } from 'react';
import { stopSpeaking } from '../services/tts';
import { normalizeAudioMimeType } from '../services/audioDb';
import { SpeechSnapshot } from '../types';
import {
  analyzeAudioFrame,
  computeIntonationMetrics,
  downsampleCurve,
  IntonationStatus,
  medianOfThree,
} from '../utils/pitchDetector';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface WindowWithSpeechRecognition {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

export function detectBestAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const mime of candidates) {
    if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}

export interface LiveTelemetry {
  currentPitchHz: number | null;
  currentEnergy: number;
  recentPitch: Array<number | null>;
  recentEnergy: number[];
  intonationStatus: IntonationStatus;
  intonationLabel: string;
  pitchRangeSemitones: number;
  avgPitchHz: number | null;
  liveWpm: number;
  liveFinalText: string;
  liveInterimText: string;
  speechRecognitionSupported: boolean;
}

export interface RecordedResult {
  blob: Blob;
  mimeType: string;
  durationSec: number;
  speechSnapshot: SpeechSnapshot;
}

const INITIAL_TELEMETRY: LiveTelemetry = {
  currentPitchHz: null,
  currentEnergy: 0,
  recentPitch: [],
  recentEnergy: [],
  intonationStatus: 'waiting',
  intonationLabel: 'Đang chờ giọng nói...',
  pitchRangeSemitones: 0,
  avgPitchHz: null,
  liveWpm: 0,
  liveFinalText: '',
  liveInterimText: '',
  speechRecognitionSupported: false,
};

export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [liveTelemetry, setLiveTelemetry] = useState<LiveTelemetry>(INITIAL_TELEMETRY);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const analysisTimerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const isRecordingRef = useRef(false);
  const stopPromiseResolveRef = useRef<((res: RecordedResult | null) => void) | null>(null);

  // Web Audio & SpeechRecognition refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // Accumulated session telemetry refs
  const fullPitchHistoryRef = useRef<Array<number | null>>([]);
  const fullEnergyHistoryRef = useRef<number[]>([]);
  const voicedPitchesRef = useRef<number[]>([]);
  const recentRawPitch3Ref = useRef<number[]>([]);
  const lastSpokenAtRef = useRef<number>(0);
  const hasSpokenRef = useRef(false);
  const syllableCountRef = useRef(0);
  const prevEnergyBelowDipRef = useRef(true);
  const lastSyllableAtRef = useRef(0);

  const finalTranscriptRef = useRef('');
  const interimTranscriptRef = useRef('');
  const latestMetricsRef = useRef({
    avgPitchHz: null as number | null,
    pitchRangeSemitones: 0,
    estimatedWpm: 0,
    intonationLabel: 'Đang chờ giọng nói...',
  });

  const cleanupMedia = useCallback(() => {
    isRecordingRef.current = false;

    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (analysisTimerRef.current !== null) {
      window.clearInterval(analysisTimerRef.current);
      analysisTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;

    // Critical for iOS Safari: release all microphone tracks immediately so speechSynthesis returns to loudspeaker
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    recorderRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      cleanupMedia();
    };
  }, [cleanupMedia]);

  const startRecording = useCallback(async (): Promise<boolean> => {
    setError(null);
    stopSpeaking();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Trình duyệt không hỗ trợ ghi âm (MediaRecorder). Hãy dùng Chrome hoặc Safari bản mới.');
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;
      chunksRef.current = [];

      // Reset telemetry accumulators
      fullPitchHistoryRef.current = [];
      fullEnergyHistoryRef.current = [];
      voicedPitchesRef.current = [];
      recentRawPitch3Ref.current = [];
      hasSpokenRef.current = false;
      syllableCountRef.current = 0;
      prevEnergyBelowDipRef.current = true;
      lastSyllableAtRef.current = 0;
      finalTranscriptRef.current = '';
      interimTranscriptRef.current = '';
      latestMetricsRef.current = {
        avgPitchHz: null,
        pitchRangeSemitones: 0,
        estimatedWpm: 0,
        intonationLabel: 'Đang chờ giọng nói...',
      };

      // Attach Web Audio API AnalyserNode for live pitch & rhythm detection
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          const ctx = new AudioCtx();
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 2048;
          source.connect(analyser);
          audioCtxRef.current = ctx;
          analyserRef.current = analyser;
        } catch {
          // Graceful degradation if AudioContext fails
        }
      }

      // Attach Web Speech Recognition (en-US) for live heard transcript
      const winSpeech = window as unknown as WindowWithSpeechRecognition;
      const RecognitionCtor = winSpeech.SpeechRecognition || winSpeech.webkitSpeechRecognition;
      const speechSupported = Boolean(RecognitionCtor);

      if (RecognitionCtor) {
        try {
          const recognition = new RecognitionCtor();
          recognition.lang = 'en-US';
          recognition.continuous = true;
          recognition.interimResults = true;

          recognition.onresult = (event: SpeechRecognitionEventLike) => {
            let newFinals = '';
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const res = event.results[i];
              const chunk = res[0]?.transcript || '';
              if (res.isFinal) {
                newFinals += chunk + ' ';
              } else {
                interim += chunk;
              }
            }
            if (newFinals.trim()) {
              finalTranscriptRef.current = `${finalTranscriptRef.current} ${newFinals.trim()}`.trim();
            }
            interimTranscriptRef.current = interim.trim();
          };

          recognition.onerror = () => {
            // Do not interrupt MediaRecorder if SpeechRecognition hits a transient network/no-speech error
          };

          recognition.onend = () => {
            if (isRecordingRef.current && recognitionRef.current) {
              try {
                recognitionRef.current.start();
              } catch {
                // ignore restart race
              }
            }
          };

          recognition.start();
          recognitionRef.current = recognition;
        } catch {
          recognitionRef.current = null;
        }
      }

      const preferredMime = detectBestAudioMimeType();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      recorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const durationSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
        const rawMime = recorder.mimeType || preferredMime || 'audio/webm';
        const cleanMime = normalizeAudioMimeType(rawMime);
        const blob = new Blob(chunksRef.current, { type: cleanMime });

        const combinedTranscript = [finalTranscriptRef.current, interimTranscriptRef.current]
          .filter(Boolean)
          .join(' ')
          .trim();

        const snapshot: SpeechSnapshot = {
          heardTranscript: combinedTranscript,
          avgPitchHz: latestMetricsRef.current.avgPitchHz,
          pitchRangeSemitones: latestMetricsRef.current.pitchRangeSemitones,
          estimatedWpm: latestMetricsRef.current.estimatedWpm,
          intonationLabel: latestMetricsRef.current.intonationLabel,
          pitchCurve: downsampleCurve(fullPitchHistoryRef.current, 64),
          energyCurve: downsampleCurve(fullEnergyHistoryRef.current, 64),
        };

        cleanupMedia();
        setIsRecording(false);
        if (stopPromiseResolveRef.current) {
          stopPromiseResolveRef.current({ blob, mimeType: cleanMime, durationSec, speechSnapshot: snapshot });
          stopPromiseResolveRef.current = null;
        }
      };

      recorder.onerror = () => {
        cleanupMedia();
        setIsRecording(false);
        setError('Ghi âm gặp sự cố kỹ thuật. Vui lòng thử lại.');
        if (stopPromiseResolveRef.current) {
          stopPromiseResolveRef.current(null);
          stopPromiseResolveRef.current = null;
        }
      };

      startTimeRef.current = Date.now();
      lastSpokenAtRef.current = Date.now();
      isRecordingRef.current = true;
      setElapsedSec(0);
      setIsRecording(true);
      setLiveTelemetry({
        ...INITIAL_TELEMETRY,
        speechRecognitionSupported: speechSupported,
      });

      recorder.start(250);

      timerRef.current = window.setInterval(() => {
        setElapsedSec(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 250);

      // 80ms pitch & rhythm analysis loop
      const sampleBuf = new Float32Array(2048);
      analysisTimerRef.current = window.setInterval(() => {
        const now = Date.now();
        let framePitch: number | null = null;
        let frameEnergy = 0;

        if (analyserRef.current && audioCtxRef.current) {
          analyserRef.current.getFloatTimeDomainData(sampleBuf);
          const analyzed = analyzeAudioFrame(sampleBuf, audioCtxRef.current.sampleRate);
          frameEnergy = analyzed.energy;

          if (analyzed.pitchHz !== null) {
            recentRawPitch3Ref.current.push(analyzed.pitchHz);
            if (recentRawPitch3Ref.current.length > 3) {
              recentRawPitch3Ref.current.shift();
            }
            framePitch = medianOfThree(recentRawPitch3Ref.current);
            voicedPitchesRef.current.push(framePitch);
          }

          if (frameEnergy > 0.14) {
            hasSpokenRef.current = true;
            lastSpokenAtRef.current = now;
          }

          // Syllable peak counter for rhythm / fallback WPM
          if (frameEnergy < 0.1) {
            prevEnergyBelowDipRef.current = true;
          } else if (
            prevEnergyBelowDipRef.current &&
            frameEnergy > 0.18 &&
            now - lastSyllableAtRef.current > 140
          ) {
            syllableCountRef.current += 1;
            prevEnergyBelowDipRef.current = false;
            lastSyllableAtRef.current = now;
          }
        }

        fullPitchHistoryRef.current.push(framePitch);
        fullEnergyHistoryRef.current.push(frameEnergy);

        const pauseMs = hasSpokenRef.current ? now - lastSpokenAtRef.current : 0;
        const metrics = computeIntonationMetrics(
          voicedPitchesRef.current,
          pauseMs,
          hasSpokenRef.current
        );

        const elapsedMin = Math.max(0.08, (now - startTimeRef.current) / 60000);
        const recognizedText = [finalTranscriptRef.current, interimTranscriptRef.current]
          .filter(Boolean)
          .join(' ')
          .trim();
        const wordCount = recognizedText ? recognizedText.split(/\s+/).length : 0;
        const liveWpm =
          wordCount >= 4
            ? Math.round(wordCount / elapsedMin)
            : hasSpokenRef.current
            ? Math.round(syllableCountRef.current / 1.45 / elapsedMin)
            : 0;

        latestMetricsRef.current = {
          avgPitchHz: metrics.avgPitchHz,
          pitchRangeSemitones: metrics.rangeSemitones,
          estimatedWpm: liveWpm,
          intonationLabel: metrics.label,
        };

        setLiveTelemetry({
          currentPitchHz: framePitch,
          currentEnergy: frameEnergy,
          recentPitch: fullPitchHistoryRef.current.slice(-64),
          recentEnergy: fullEnergyHistoryRef.current.slice(-64),
          intonationStatus: metrics.status,
          intonationLabel: metrics.label,
          pitchRangeSemitones: metrics.rangeSemitones,
          avgPitchHz: metrics.avgPitchHz,
          liveWpm,
          liveFinalText: finalTranscriptRef.current,
          liveInterimText: interimTranscriptRef.current,
          speechRecognitionSupported: speechSupported,
        });
      }, 80);

      return true;
    } catch (err) {
      cleanupMedia();
      setIsRecording(false);
      const message =
        err instanceof DOMException && err.name === 'NotAllowedError'
          ? 'Bạn chưa cấp quyền Micro. Hãy bật quyền Micro trong cài đặt trình duyệt.'
          : 'Không thể truy cập Micro. Hãy kiểm tra thiết bị hoặc thử tải lại trang.';
      setError(message);
      return false;
    }
  }, [cleanupMedia]);

  const stopRecording = useCallback((): Promise<RecordedResult | null> => {
    return new Promise((resolve) => {
      const rec = recorderRef.current;
      if (!rec || rec.state === 'inactive') {
        cleanupMedia();
        setIsRecording(false);
        resolve(null);
        return;
      }
      stopPromiseResolveRef.current = resolve;
      try {
        rec.stop();
      } catch {
        cleanupMedia();
        setIsRecording(false);
        stopPromiseResolveRef.current = null;
        resolve(null);
      }
    });
  }, [cleanupMedia]);

  return {
    isRecording,
    elapsedSec,
    error,
    liveTelemetry,
    clearError: () => setError(null),
    startRecording,
    stopRecording,
  };
}
