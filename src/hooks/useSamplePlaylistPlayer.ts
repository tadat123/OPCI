import { useCallback, useEffect, useRef, useState } from 'react';
import { SampleAnswerItem } from '../types';
import { speakText, stopSpeaking } from '../services/tts';
import {
  startSilentBackgroundKeepAlive,
  stopSilentBackgroundKeepAlive,
} from '../utils/silentAudio';
import { useWakeLock } from './useWakeLock';

export type PlaylistLoopMode = 'all' | 'one' | 'off';
export type PlaylistPhase = 'idle' | 'prompt' | 'answer';

export function useSamplePlaylistPlayer(
  initialItems: SampleAnswerItem[],
  initialTitle: string,
  defaultRate: number,
  voiceURI: string
) {
  const [playlist, setPlaylist] = useState<SampleAnswerItem[]>(initialItems);
  const [playlistTitle, setPlaylistTitle] = useState<string>(initialTitle);
  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    const firstNonQ1 = initialItems.findIndex((item) => item.questionNumber !== 1);
    return firstNonQ1 >= 0 ? firstNonQ1 : 0;
  });
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [phase, setPhase] = useState<PlaylistPhase>('idle');
  const [loopMode, setLoopMode] = useState<PlaylistLoopMode>('all');
  const [includePrompt, setIncludePrompt] = useState<boolean>(true);
  const [skipQ1, setSkipQ1] = useState<boolean>(true);
  const [playbackRate, setPlaybackRate] = useState<number>(defaultRate || 0.95);

  const runIdRef = useRef<number>(0);
  const gapTimerRef = useRef<number | null>(null);

  // Latest state refs so async callbacks & MediaSession handlers always read fresh settings
  const stateRef = useRef({
    playlist,
    currentIndex,
    isPlaying,
    loopMode,
    includePrompt,
    skipQ1,
    playbackRate,
    voiceURI,
    playlistTitle,
  });
  stateRef.current = {
    playlist,
    currentIndex,
    isPlaying,
    loopMode,
    includePrompt,
    skipQ1,
    playbackRate,
    voiceURI,
    playlistTitle,
  };

  useWakeLock(isPlaying);

  const clearGapTimer = useCallback(() => {
    if (gapTimerRef.current !== null) {
      window.clearTimeout(gapTimerRef.current);
      gapTimerRef.current = null;
    }
  }, []);

  const getEligibleIndices = useCallback(
    (items: SampleAnswerItem[], shouldSkipQ1: boolean): number[] => {
      if (items.length === 0) return [];
      const filtered = shouldSkipQ1
        ? items.map((item, idx) => (item.questionNumber === 1 ? -1 : idx)).filter((i) => i >= 0)
        : items.map((_, idx) => idx);
      return filtered.length > 0 ? filtered : items.map((_, idx) => idx);
    },
    []
  );

  const resolveNextIndex = useCallback(
    (
      items: SampleAnswerItem[],
      fromIndex: number,
      shouldSkipQ1: boolean,
      loop: PlaylistLoopMode
    ): number | null => {
      if (items.length === 0) return null;
      if (loop === 'one') return fromIndex;

      const eligible = getEligibleIndices(items, shouldSkipQ1);
      const nextEligible = eligible.find((idx) => idx > fromIndex);
      if (nextEligible !== undefined) return nextEligible;
      if (loop === 'all') return eligible[0] ?? 0;
      return null;
    },
    [getEligibleIndices]
  );

  const resolvePrevIndex = useCallback(
    (items: SampleAnswerItem[], fromIndex: number, shouldSkipQ1: boolean): number => {
      if (items.length === 0) return 0;
      const eligible = getEligibleIndices(items, shouldSkipQ1);
      const prevList = eligible.filter((idx) => idx < fromIndex);
      if (prevList.length > 0) return prevList[prevList.length - 1];
      return eligible[eligible.length - 1] ?? 0;
    },
    [getEligibleIndices]
  );

  const stop = useCallback(() => {
    runIdRef.current += 1;
    clearGapTimer();
    stopSpeaking();
    stopSilentBackgroundKeepAlive();
    setIsPlaying(false);
    setPhase('idle');
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      navigator.mediaSession.playbackState = 'paused';
    }
  }, [clearGapTimer]);

  const startTrackAt = useCallback(
    (items: SampleAnswerItem[], rawIndex: number, titleOverride?: string) => {
      if (items.length === 0) return;
      const boundedIdx = Math.max(0, Math.min(items.length - 1, rawIndex));
      const item = items[boundedIdx];
      if (!item) return;

      const {
        includePrompt: withPrompt,
        playbackRate: rate,
        voiceURI: vUri,
      } = stateRef.current;

      runIdRef.current += 1;
      const myRunId = runIdRef.current;
      clearGapTimer();

      if (titleOverride) setPlaylistTitle(titleOverride);
      setPlaylist(items);
      setCurrentIndex(boundedIdx);
      setIsPlaying(true);

      void startSilentBackgroundKeepAlive();

      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
        const qLabel = item.questionNumber ? `Q${item.questionNumber}` : `#${boundedIdx + 1}`;
        navigator.mediaSession.metadata = new MediaMetadata({
          title: `${qLabel} · ${item.topicTitle}`,
          artist: 'OPIc AL Studio',
          album: titleOverride || stateRef.current.playlistTitle || 'Bài mẫu OPIc AL',
        });
        navigator.mediaSession.playbackState = 'playing';
      }

      const advanceAfterTrack = () => {
        if (runIdRef.current !== myRunId) return;
        const latest = stateRef.current;
        const nextIdx = resolveNextIndex(
          latest.playlist,
          boundedIdx,
          latest.skipQ1,
          latest.loopMode
        );
        if (nextIdx === null) {
          stop();
          return;
        }
        gapTimerRef.current = window.setTimeout(() => {
          if (runIdRef.current !== myRunId) return;
          startTrackAt(latest.playlist, nextIdx);
        }, 900);
      };

      const speakAnswerPart = () => {
        if (runIdRef.current !== myRunId) return;
        const fullAnswer = item.sections.map((s) => s.en).join(' ');
        setPhase('answer');
        speakText(fullAnswer, {
          rate: stateRef.current.playbackRate || rate,
          voiceURI: stateRef.current.voiceURI || vUri,
          onEnd: () => {
            if (runIdRef.current !== myRunId) return;
            advanceAfterTrack();
          },
          onError: () => {
            if (runIdRef.current !== myRunId) return;
            stop();
          },
        });
      };

      if (withPrompt && item.prompt.trim()) {
        const qNumPrefix = item.questionNumber ? `Question ${item.questionNumber}. ` : '';
        setPhase('prompt');
        speakText(`${qNumPrefix}${item.prompt}`, {
          rate: Math.min(1.05, Math.max(0.9, rate)),
          voiceURI: vUri,
          onEnd: () => {
            if (runIdRef.current !== myRunId) return;
            gapTimerRef.current = window.setTimeout(() => {
              if (runIdRef.current !== myRunId) return;
              speakAnswerPart();
            }, 650);
          },
          onError: () => {
            if (runIdRef.current !== myRunId) return;
            stop();
          },
        });
      } else {
        speakAnswerPart();
      }
    },
    [clearGapTimer, resolveNextIndex, stop]
  );

  const playListFrom = useCallback(
    (items: SampleAnswerItem[], startIndex: number, title: string) => {
      if (items.length === 0) return;
      startTrackAt(items, startIndex, title);
    },
    [startTrackAt]
  );

  const togglePlayPause = useCallback(() => {
    const latest = stateRef.current;
    if (latest.isPlaying) {
      stop();
      return;
    }
    const eligible = getEligibleIndices(latest.playlist, latest.skipQ1);
    const startIdx = eligible.includes(latest.currentIndex)
      ? latest.currentIndex
      : eligible[0] ?? 0;
    startTrackAt(latest.playlist, startIdx);
  }, [getEligibleIndices, startTrackAt, stop]);

  const next = useCallback(() => {
    const latest = stateRef.current;
    if (latest.playlist.length === 0) return;
    const eligible = getEligibleIndices(latest.playlist, latest.skipQ1);
    const nextEligible = eligible.find((idx) => idx > latest.currentIndex);
    const targetIdx = nextEligible !== undefined ? nextEligible : eligible[0] ?? 0;
    if (latest.isPlaying) {
      startTrackAt(latest.playlist, targetIdx);
    } else {
      setCurrentIndex(targetIdx);
    }
  }, [getEligibleIndices, startTrackAt]);

  const prev = useCallback(() => {
    const latest = stateRef.current;
    if (latest.playlist.length === 0) return;
    const targetIdx = resolvePrevIndex(latest.playlist, latest.currentIndex, latest.skipQ1);
    if (latest.isPlaying) {
      startTrackAt(latest.playlist, targetIdx);
    } else {
      setCurrentIndex(targetIdx);
    }
  }, [resolvePrevIndex, startTrackAt]);

  const updatePlaybackRate = useCallback(
    (nextRate: number) => {
      setPlaybackRate(nextRate);
      stateRef.current.playbackRate = nextRate;
      if (stateRef.current.isPlaying) {
        startTrackAt(stateRef.current.playlist, stateRef.current.currentIndex);
      }
    },
    [startTrackAt]
  );

  const updateIncludePrompt = useCallback(
    (val: boolean) => {
      setIncludePrompt(val);
      stateRef.current.includePrompt = val;
      if (stateRef.current.isPlaying) {
        startTrackAt(stateRef.current.playlist, stateRef.current.currentIndex);
      }
    },
    [startTrackAt]
  );

  const updateSkipQ1 = useCallback(
    (val: boolean) => {
      setSkipQ1(val);
      stateRef.current.skipQ1 = val;
      const latest = stateRef.current;
      if (
        val &&
        latest.playlist[latest.currentIndex]?.questionNumber === 1 &&
        latest.playlist.length > 1
      ) {
        const firstNonQ1 = latest.playlist.findIndex((item) => item.questionNumber !== 1);
        if (firstNonQ1 >= 0) {
          if (latest.isPlaying) {
            startTrackAt(latest.playlist, firstNonQ1);
          } else {
            setCurrentIndex(firstNonQ1);
          }
        }
      }
    },
    [startTrackAt]
  );

  // Sync MediaSession transport buttons for lock-screen / Bluetooth control
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    try {
      ms.setActionHandler('play', () => {
        if (!stateRef.current.isPlaying) togglePlayPause();
      });
      ms.setActionHandler('pause', () => {
        if (stateRef.current.isPlaying) stop();
      });
      ms.setActionHandler('previoustrack', () => prev());
      ms.setActionHandler('nexttrack', () => next());
    } catch {
      // Some browsers reject specific MediaSession actions
    }
    return () => {
      try {
        ms.setActionHandler('play', null);
        ms.setActionHandler('pause', null);
        ms.setActionHandler('previoustrack', null);
        ms.setActionHandler('nexttrack', null);
      } catch {
        // ignore cleanup
      }
    };
  }, [next, prev, stop, togglePlayPause]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      clearGapTimer();
      stopSpeaking();
      stopSilentBackgroundKeepAlive();
    };
  }, [clearGapTimer]);

  return {
    playlist,
    playlistTitle,
    currentIndex,
    currentItem: playlist[currentIndex] || null,
    isPlaying,
    phase,
    loopMode,
    includePrompt,
    skipQ1,
    playbackRate,
    setPlaylist,
    setPlaylistTitle,
    setCurrentIndex,
    playListFrom,
    togglePlayPause,
    stop,
    next,
    prev,
    setLoopMode,
    setIncludePrompt: updateIncludePrompt,
    setSkipQ1: updateSkipQ1,
    setPlaybackRate: updatePlaybackRate,
  };
}
