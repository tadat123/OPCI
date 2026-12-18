import { useCallback, useEffect, useRef, useState } from 'react';
import { SampleAnswerItem } from '../types';
import { speakText, stopSpeaking } from '../services/tts';
import {
  buildTrackText,
  ensureTrackBlobUrl,
  getPersistentPodcastAudio,
  getSyncTrackBlobUrl,
  hydrateTracksFromIdb,
  SILENT_WAV_DATA_URL,
} from '../services/sampleTtsAudio';
import { useWakeLock } from './useWakeLock';

export type PlaylistLoopMode = 'all' | 'one' | 'off';
export type PlaylistPhase = 'idle' | 'prompt' | 'answer';

export function useSamplePlaylistPlayer(
  initialItems: SampleAnswerItem[],
  initialTitle: string,
  defaultRate: number,
  voiceURI: string,
  apiKey: string
) {
  const [playlist, setPlaylist] = useState<SampleAnswerItem[]>(initialItems);
  const [playlistTitle, setPlaylistTitle] = useState<string>(initialTitle);
  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    const firstNonQ1 = initialItems.findIndex((item) => item.questionNumber !== 1);
    return firstNonQ1 >= 0 ? firstNonQ1 : 0;
  });
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoadingTrack, setIsLoadingTrack] = useState<boolean>(false);
  const [phase, setPhase] = useState<PlaylistPhase>('idle');
  const [loopMode, setLoopMode] = useState<PlaylistLoopMode>('all');
  const [includePrompt, setIncludePrompt] = useState<boolean>(true);
  const [skipQ1, setSkipQ1] = useState<boolean>(true);
  const [playbackRate, setPlaybackRate] = useState<number>(defaultRate || 0.95);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(0);
  const [durationSec, setDurationSec] = useState<number>(0);
  const [cachedIds, setCachedIds] = useState<Set<string>>(() => new Set());
  const [isPrefetching, setIsPrefetching] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const runIdRef = useRef<number>(0);
  const prefetchRunIdRef = useRef<number>(0);
  const activeBlobUrlRef = useRef<string | null>(null);
  const loadedItemIdRef = useRef<string | null>(null);
  const isSilentHoldRef = useRef<boolean>(false);
  const fallbackTtsRef = useRef<boolean>(false);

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
    apiKey,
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
    apiKey,
  };

  useWakeLock(isPlaying);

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

  const updateMediaSessionMeta = useCallback(
    (item: SampleAnswerItem, index: number, title: string, playing: boolean) => {
      if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
      try {
        if (typeof MediaMetadata !== 'undefined') {
          const qLabel = item.questionNumber ? `Q${item.questionNumber}` : `#${index + 1}`;
          navigator.mediaSession.metadata = new MediaMetadata({
            title: `${qLabel} · ${item.topicTitle}`,
            artist: 'OPIc AL Studio · Podcast',
            album: title || 'Bài mẫu OPIc AL',
          });
        }
        navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
      } catch {
        // ignore MediaSession errors
      }
    },
    []
  );

  const hydrateDeckCacheStatus = useCallback(
    async (items: SampleAnswerItem[], withPrompt: boolean) => {
      const ids = await hydrateTracksFromIdb(items, withPrompt);
      setCachedIds((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => next.add(id));
        return next;
      });
    },
    []
  );

  const prefetchDeck = useCallback(
    async (items: SampleAnswerItem[], startAfterIndex = -1) => {
      if (items.length === 0) return;
      const withPrompt = stateRef.current.includePrompt;
      const key = stateRef.current.apiKey;
      const myPrefetchId = ++prefetchRunIdRef.current;

      setIsPrefetching(true);
      await hydrateDeckCacheStatus(items, withPrompt);

      // Order starting right after startAfterIndex so upcoming tracks load first
      const ordered: SampleAnswerItem[] = [];
      for (let offset = 1; offset <= items.length; offset++) {
        const idx = (Math.max(0, startAfterIndex) + offset) % items.length;
        const item = items[idx];
        if (!item) continue;
        if (stateRef.current.skipQ1 && item.questionNumber === 1 && items.length > 1) {
          continue;
        }
        ordered.push(item);
      }

      for (const item of ordered) {
        if (prefetchRunIdRef.current !== myPrefetchId) break;
        if (getSyncTrackBlobUrl(item, withPrompt)) {
          setCachedIds((prev) => (prev.has(item.id) ? prev : new Set(prev).add(item.id)));
          continue;
        }
        try {
          await ensureTrackBlobUrl(item, withPrompt, key);
          if (prefetchRunIdRef.current !== myPrefetchId) break;
          setCachedIds((prev) => new Set(prev).add(item.id));
        } catch {
          // continue prefetching remaining items quietly
        }
      }

      if (prefetchRunIdRef.current === myPrefetchId) {
        setIsPrefetching(false);
      }
    },
    [hydrateDeckCacheStatus]
  );

  const pause = useCallback(() => {
    runIdRef.current += 1;
    fallbackTtsRef.current = false;
    isSilentHoldRef.current = false;
    stopSpeaking();
    const audio = getPersistentPodcastAudio();
    if (audio && !audio.paused) {
      audio.pause();
    }
    setIsPlaying(false);
    setIsLoadingTrack(false);
    setPhase('idle');
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      navigator.mediaSession.playbackState = 'paused';
    }
  }, []);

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
        playlistTitle: curTitle,
        apiKey: key,
      } = stateRef.current;

      const effectiveTitle = titleOverride || curTitle || 'Bài mẫu OPIc AL';

      runIdRef.current += 1;
      const myRunId = runIdRef.current;
      fallbackTtsRef.current = false;
      stopSpeaking();
      setAudioError(null);

      if (titleOverride) setPlaylistTitle(titleOverride);
      setPlaylist(items);
      setCurrentIndex(boundedIdx);
      setIsPlaying(true);
      setPhase('answer');
      setCurrentTimeSec(0);
      setDurationSec(0);

      updateMediaSessionMeta(item, boundedIdx, effectiveTitle, true);

      const audio = getPersistentPodcastAudio();
      const syncUrl = getSyncTrackBlobUrl(item, withPrompt);

      if (audio && syncUrl) {
        isSilentHoldRef.current = false;
        activeBlobUrlRef.current = syncUrl;
        loadedItemIdRef.current = item.id;
        setIsLoadingTrack(false);
        audio.loop = false;
        if (audio.src !== syncUrl) {
          audio.src = syncUrl;
        }
        audio.currentTime = 0;
        audio.playbackRate = rate;
        void audio.play().catch((err) => {
          if (runIdRef.current !== myRunId) return;
          setAudioError(
            err instanceof Error ? `Không thể phát audio: ${err.message}` : 'Trình duyệt chặn tự phát.'
          );
          setIsPlaying(false);
          setPhase('idle');
        });
        void prefetchDeck(items, boundedIdx);
        return;
      }

      // Track not cached in memory yet: synchronously unlock <audio> on user gesture using SILENT_WAV_DATA_URL!
      loadedItemIdRef.current = null;
      if (audio && SILENT_WAV_DATA_URL) {
        isSilentHoldRef.current = true;
        audio.loop = true;
        audio.src = SILENT_WAV_DATA_URL;
        void audio.play().catch(() => {
          // ignore silent unlock rejection
        });
      }

      setIsLoadingTrack(true);
      void ensureTrackBlobUrl(item, withPrompt, key)
        .then((blobUrl) => {
          if (runIdRef.current !== myRunId) return;
          setCachedIds((prev) => new Set(prev).add(item.id));
          setIsLoadingTrack(false);
          activeBlobUrlRef.current = blobUrl;
          loadedItemIdRef.current = item.id;

          const targetAudio = getPersistentPodcastAudio();
          if (!targetAudio) return;
          isSilentHoldRef.current = false;
          targetAudio.loop = false;
          targetAudio.src = blobUrl;
          targetAudio.currentTime = 0;
          targetAudio.playbackRate = stateRef.current.playbackRate || rate;
          void targetAudio.play().catch((err) => {
            if (runIdRef.current !== myRunId) return;
            setAudioError(err instanceof Error ? err.message : 'Không thể phát âm thanh.');
            setIsPlaying(false);
            setPhase('idle');
          });
          void prefetchDeck(items, boundedIdx);
        })
        .catch((err) => {
          if (runIdRef.current !== myRunId) return;
          setIsLoadingTrack(false);
          isSilentHoldRef.current = false;
          const targetAudio = getPersistentPodcastAudio();
          if (targetAudio) {
            targetAudio.pause();
            targetAudio.loop = false;
          }

          // Offline / network error fallback: speak via foreground TTS so user isn't blocked when reading
          fallbackTtsRef.current = true;
          const spoken = buildTrackText(item, withPrompt);
          setAudioError(
            typeof navigator !== 'undefined' && !navigator.onLine
              ? 'Đang ngoại tuyến & câu này chưa tải sẵn — tạm phát giọng trình duyệt (chỉ chạy khi mở màn hình).'
              : `Lỗi tải MP3 nền (${err instanceof Error ? err.message : 'network'}) — tạm dùng giọng trình duyệt.`
          );
          speakText(spoken, {
            rate: stateRef.current.playbackRate || rate,
            voiceURI: stateRef.current.voiceURI || vUri,
            onEnd: () => {
              if (runIdRef.current !== myRunId) return;
              const latest = stateRef.current;
              const nextIdx = resolveNextIndex(
                latest.playlist,
                boundedIdx,
                latest.skipQ1,
                latest.loopMode
              );
              if (nextIdx === null) {
                pause();
                return;
              }
              startTrackAt(latest.playlist, nextIdx);
            },
            onError: () => {
              if (runIdRef.current !== myRunId) return;
              pause();
            },
          });
        });
    },
    [pause, prefetchDeck, resolveNextIndex, updateMediaSessionMeta]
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
      pause();
      return;
    }

    const audio = getPersistentPodcastAudio();
    const currentItem = latest.playlist[latest.currentIndex];
    if (
      audio &&
      currentItem &&
      loadedItemIdRef.current === currentItem.id &&
      Boolean(audio.src) &&
      !audio.ended &&
      !isSilentHoldRef.current &&
      !fallbackTtsRef.current
    ) {
      // Resume synchronously at exact saved timestamp
      stopSpeaking();
      audio.playbackRate = latest.playbackRate;
      setIsPlaying(true);
      setPhase('answer');
      updateMediaSessionMeta(currentItem, latest.currentIndex, latest.playlistTitle, true);
      void audio.play().catch(() => {
        startTrackAt(latest.playlist, latest.currentIndex);
      });
      return;
    }

    const eligible = getEligibleIndices(latest.playlist, latest.skipQ1);
    const startIdx = eligible.includes(latest.currentIndex)
      ? latest.currentIndex
      : eligible[0] ?? 0;
    startTrackAt(latest.playlist, startIdx);
  }, [getEligibleIndices, pause, startTrackAt, updateMediaSessionMeta]);

  const selectTrack = useCallback(
    (items: SampleAnswerItem[], index: number, title: string) => {
      if (items.length === 0) return;
      const boundedIdx = Math.max(0, Math.min(items.length - 1, index));
      runIdRef.current += 1;
      fallbackTtsRef.current = false;
      isSilentHoldRef.current = false;
      activeBlobUrlRef.current = null;
      loadedItemIdRef.current = null;
      stopSpeaking();
      const audio = getPersistentPodcastAudio();
      if (audio && !audio.paused) {
        audio.pause();
      }
      setPlaylist(items);
      setPlaylistTitle(title);
      setCurrentIndex(boundedIdx);
      setIsPlaying(false);
      setIsLoadingTrack(false);
      setPhase('idle');
      setCurrentTimeSec(0);
      setDurationSec(0);
    },
    []
  );

  const next = useCallback(() => {
    const latest = stateRef.current;
    if (latest.playlist.length === 0) return;
    const eligible = getEligibleIndices(latest.playlist, latest.skipQ1);
    const nextEligible = eligible.find((idx) => idx > latest.currentIndex);
    const targetIdx = nextEligible !== undefined ? nextEligible : eligible[0] ?? 0;
    if (latest.isPlaying) {
      startTrackAt(latest.playlist, targetIdx);
    } else {
      activeBlobUrlRef.current = null;
      loadedItemIdRef.current = null;
      setCurrentIndex(targetIdx);
      setCurrentTimeSec(0);
      setDurationSec(0);
    }
  }, [getEligibleIndices, startTrackAt]);

  const prev = useCallback(() => {
    const latest = stateRef.current;
    if (latest.playlist.length === 0) return;
    const targetIdx = resolvePrevIndex(latest.playlist, latest.currentIndex, latest.skipQ1);
    if (latest.isPlaying) {
      startTrackAt(latest.playlist, targetIdx);
    } else {
      activeBlobUrlRef.current = null;
      loadedItemIdRef.current = null;
      setCurrentIndex(targetIdx);
      setCurrentTimeSec(0);
      setDurationSec(0);
    }
  }, [resolvePrevIndex, startTrackAt]);

  const seekTo = useCallback((seconds: number) => {
    const audio = getPersistentPodcastAudio();
    if (!audio || isSilentHoldRef.current || !Number.isFinite(seconds)) return;
    const maxDur = Number.isFinite(audio.duration) ? audio.duration : seconds;
    const clamped = Math.max(0, Math.min(maxDur, seconds));
    audio.currentTime = clamped;
    setCurrentTimeSec(clamped);
  }, []);

  const updatePlaybackRate = useCallback((nextRate: number) => {
    setPlaybackRate(nextRate);
    stateRef.current.playbackRate = nextRate;
    const audio = getPersistentPodcastAudio();
    if (audio && !isSilentHoldRef.current) {
      audio.playbackRate = nextRate;
    }
  }, []);

  const updateIncludePrompt = useCallback(
    (val: boolean) => {
      setIncludePrompt(val);
      stateRef.current.includePrompt = val;
      activeBlobUrlRef.current = null;
      loadedItemIdRef.current = null;
      void hydrateDeckCacheStatus(stateRef.current.playlist, val);
      if (stateRef.current.isPlaying) {
        startTrackAt(stateRef.current.playlist, stateRef.current.currentIndex);
      }
    },
    [hydrateDeckCacheStatus, startTrackAt]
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
          activeBlobUrlRef.current = null;
          loadedItemIdRef.current = null;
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

  // Hydrate initial deck cache status on mount
  useEffect(() => {
    void hydrateDeckCacheStatus(initialItems, stateRef.current.includePrompt);
  }, [hydrateDeckCacheStatus, initialItems]);

  // Attach listeners to the persistent <audio> element
  useEffect(() => {
    const audio = getPersistentPodcastAudio();
    if (!audio) return;

    const onLoadedMetadata = () => {
      if (isSilentHoldRef.current) return;
      audio.playbackRate = stateRef.current.playbackRate || 0.95;
      if (Number.isFinite(audio.duration)) {
        setDurationSec(audio.duration);
      }
    };

    const onTimeUpdate = () => {
      if (isSilentHoldRef.current) return;
      setCurrentTimeSec(audio.currentTime || 0);
      if (Number.isFinite(audio.duration)) {
        setDurationSec(audio.duration);
        if (
          typeof navigator !== 'undefined' &&
          'mediaSession' in navigator &&
          typeof navigator.mediaSession.setPositionState === 'function' &&
          audio.duration > 0
        ) {
          try {
            navigator.mediaSession.setPositionState({
              duration: audio.duration,
              playbackRate: audio.playbackRate || 1,
              position: Math.min(audio.duration, audio.currentTime || 0),
            });
          } catch {
            // ignore position state errors
          }
        }
      }
    };

    const onEnded = () => {
      if (isSilentHoldRef.current || fallbackTtsRef.current) return;
      const latest = stateRef.current;
      if (!latest.isPlaying) return;
      const nextIdx = resolveNextIndex(
        latest.playlist,
        latest.currentIndex,
        latest.skipQ1,
        latest.loopMode
      );
      if (nextIdx === null) {
        pause();
        return;
      }
      startTrackAt(latest.playlist, nextIdx);
    };

    const onAudioPause = () => {
      // Sync state if user paused from iOS Control Center / Lock Screen / headphones
      if (stateRef.current.isPlaying && !isSilentHoldRef.current && !isLoadingTrack && !audio.ended) {
        setIsPlaying(false);
        setPhase('idle');
        if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
          navigator.mediaSession.playbackState = 'paused';
        }
      }
    };

    const onAudioPlay = () => {
      if (!isSilentHoldRef.current && !stateRef.current.isPlaying && activeBlobUrlRef.current) {
        setIsPlaying(true);
        setPhase('answer');
        if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
          navigator.mediaSession.playbackState = 'playing';
        }
      }
    };

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('pause', onAudioPause);
    audio.addEventListener('play', onAudioPlay);

    return () => {
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('pause', onAudioPause);
      audio.removeEventListener('play', onAudioPlay);
    };
  }, [isLoadingTrack, pause, resolveNextIndex, startTrackAt]);

  // Sync lock-screen MediaSession handlers
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    try {
      ms.setActionHandler('play', () => {
        if (!stateRef.current.isPlaying) togglePlayPause();
      });
      ms.setActionHandler('pause', () => {
        if (stateRef.current.isPlaying) pause();
      });
      ms.setActionHandler('previoustrack', () => prev());
      ms.setActionHandler('nexttrack', () => next());
      ms.setActionHandler('seekto', (details) => {
        if (typeof details.seekTime === 'number') seekTo(details.seekTime);
      });
    } catch {
      // Some browsers reject specific MediaSession actions
    }
    return () => {
      try {
        ms.setActionHandler('play', null);
        ms.setActionHandler('pause', null);
        ms.setActionHandler('previoustrack', null);
        ms.setActionHandler('nexttrack', null);
        ms.setActionHandler('seekto', null);
      } catch {
        // ignore cleanup
      }
    };
  }, [next, pause, prev, seekTo, togglePlayPause]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      prefetchRunIdRef.current += 1;
      stopSpeaking();
      const audio = getPersistentPodcastAudio();
      if (audio) {
        audio.pause();
      }
    };
  }, []);

  return {
    playlist,
    playlistTitle,
    currentIndex,
    currentItem: playlist[currentIndex] || null,
    isPlaying,
    isLoadingTrack,
    phase,
    loopMode,
    includePrompt,
    skipQ1,
    playbackRate,
    currentTimeSec,
    durationSec,
    cachedIds,
    isPrefetching,
    audioError,
    setPlaylist,
    setPlaylistTitle,
    setCurrentIndex,
    playListFrom,
    selectTrack,
    togglePlayPause,
    stop: pause,
    next,
    prev,
    seekTo,
    prefetchDeck,
    hydrateDeckCacheStatus,
    setLoopMode,
    setIncludePrompt: updateIncludePrompt,
    setSkipQ1: updateSkipQ1,
    setPlaybackRate: updatePlaybackRate,
  };
}
