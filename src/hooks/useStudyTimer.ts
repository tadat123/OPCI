import { useCallback, useEffect, useRef, useState } from 'react';
import { StudyToast, StudyTrackerSettings } from '../types';
import {
  loadDailyStudySeconds,
  loadFiredReminders,
  loadStudyTrackerSettings,
  saveDailyStudySeconds,
  saveFiredReminders,
  saveStudyTrackerSettings,
} from '../services/storage';
import {
  playReminderChime,
  sendBrowserNotification,
} from '../services/notifications';

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function useStudyTimer({
  isInLesson,
  forceActive = false,
}: {
  isInLesson: boolean;
  forceActive?: boolean;
}) {
  const [dailyMap, setDailyMap] = useState<Record<string, number>>(() => loadDailyStudySeconds());
  const [trackerSettings, setTrackerSettings] = useState<StudyTrackerSettings>(() =>
    loadStudyTrackerSettings()
  );
  const [todayKey, setTodayKey] = useState<string>(() => getLocalDateKey());
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isIdlePaused, setIsIdlePaused] = useState(false);
  const [activeToast, setActiveToast] = useState<StudyToast | null>(null);

  const lastActivityRef = useRef<number>(Date.now());
  const firedSetRef = useRef<Set<string>>(new Set(loadFiredReminders()));
  const dailyMapRef = useRef(dailyMap);
  dailyMapRef.current = dailyMap;

  const settingsRef = useRef(trackerSettings);
  settingsRef.current = trackerSettings;

  const todaySeconds = dailyMap[todayKey] || 0;
  const todayMinutes = Math.floor(todaySeconds / 60);

  const persistFired = useCallback((key: string) => {
    firedSetRef.current.add(key);
    saveFiredReminders(Array.from(firedSetRef.current));
  }, []);

  const triggerReminder = useCallback(
    async (
      dedupeKey: string | null,
      toast: Omit<StudyToast, 'id'>,
      soundEnabled: boolean
    ) => {
      if (dedupeKey) {
        if (firedSetRef.current.has(dedupeKey)) return;
        persistFired(dedupeKey);
      }

      setActiveToast({
        ...toast,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      });

      if (soundEnabled) {
        playReminderChime();
      }

      await sendBrowserNotification(toast.title, toast.body, dedupeKey || 'opic-test-reminder');
    },
    [persistFired]
  );

  // Track user interaction so idle > 3 mins pauses automatically
  useEffect(() => {
    const markActive = () => {
      lastActivityRef.current = Date.now();
      setIsIdlePaused(false);
    };

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, markActive, { passive: true }));

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, markActive));
    };
  }, []);

  // Keep todaySeconds ticking 1s/tick ONLY when inside an active lesson
  useEffect(() => {
    if (!isInLesson) {
      setIsIdlePaused(false);
      saveDailyStudySeconds(dailyMapRef.current);
      return;
    }

    lastActivityRef.current = Date.now();
    let ticksSinceSave = 0;

    const timer = window.setInterval(() => {
      const currentKey = getLocalDateKey();
      setTodayKey((prev) => (prev === currentKey ? prev : currentKey));

      const isVisible = document.visibilityState === 'visible';
      const activeRecently = Date.now() - lastActivityRef.current < 180_000 || forceActive;

      if (!activeRecently && isVisible && !isManuallyPaused) {
        setIsIdlePaused(true);
      } else {
        setIsIdlePaused(false);
      }

      if (!isManuallyPaused && isVisible && activeRecently) {
        setDailyMap((prev) => {
          const nextVal = (prev[currentKey] || 0) + 1;
          const updated = { ...prev, [currentKey]: nextVal };
          ticksSinceSave += 1;
          if (ticksSinceSave >= 5) {
            ticksSinceSave = 0;
            saveDailyStudySeconds(updated);
          }
          return updated;
        });
      }
    }, 1000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        saveDailyStudySeconds(dailyMapRef.current);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      saveDailyStudySeconds(dailyMapRef.current);
    };
  }, [isInLesson, isManuallyPaused, forceActive]);

  // Check hourly schedule, fixed time slots, and 20p/45p/90p milestones every 15s
  useEffect(() => {
    const checkScheduleAndMilestones = () => {
      const now = new Date();
      const dateKey = getLocalDateKey(now);
      const mins = Math.floor((dailyMapRef.current[dateKey] || 0) / 60);
      const cfg = settingsRef.current;
      const remaining = Math.max(0, cfg.targetMinutes - mins);

      // 1) Study Milestones
      if (mins >= 20 && mins < 45) {
        void triggerReminder(
          `${dateKey}_milestone_20`,
          {
            title: 'Đã đạt 20/90 phút — Chuyển sang Luyện nói!',
            body: 'Bạn đã xong phần Flashcards (Phút 1–20). Hãy qua tab Luyện nói AL (Phút 21–90).',
            kind: 'milestone',
          },
          cfg.soundAlertEnabled
        );
      } else if (mins >= 45 && mins < cfg.targetMinutes) {
        void triggerReminder(
          `${dateKey}_milestone_45`,
          {
            title: `Đã đi nửa chặng đường (${mins}/${cfg.targetMinutes} phút)!`,
            body: `Còn ${remaining} phút nữa là hoàn thành KPI hôm nay. Giữ nhịp độ nhé!`,
            kind: 'milestone',
          },
          cfg.soundAlertEnabled
        );
      } else if (mins >= cfg.targetMinutes) {
        void triggerReminder(
          `${dateKey}_milestone_90`,
          {
            title: `Hoàn thành ${cfg.targetMinutes}/${cfg.targetMinutes} phút hôm nay!`,
            body: 'Tuyệt vời! Bạn đã đạt đủ 90 phút luyện OPIc AL cho ngày hôm nay.',
            kind: 'milestone',
          },
          cfg.soundAlertEnabled
        );
      }

      // Skip hourly/slot reminders once daily target is met
      if (mins >= cfg.targetMinutes) return;

      const hour = now.getHours();
      const minute = now.getMinutes();
      const hhmm = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

      // 2) Fixed Hourly Reminder on the hour (minute === 0)
      if (cfg.hourlyReminderEnabled) {
        const startH = Math.min(cfg.hourlyStartHour, cfg.hourlyEndHour);
        const endH = Math.max(cfg.hourlyStartHour, cfg.hourlyEndHour);
        if (hour >= startH && hour <= endH && minute === 0) {
          void triggerReminder(
            `${dateKey}_hour_${hour}`,
            {
              title: `Nhắc giờ cố định (${String(hour).padStart(2, '0')}:00) • OPIc AL`,
              body: `Tiến độ hôm nay: ${mins}/${cfg.targetMinutes} phút (còn thiếu ${remaining} phút). Vào học ngay nhé!`,
              kind: 'hourly',
            },
            cfg.soundAlertEnabled
          );
        }
      }

      // 3) Custom Fixed Time Slots
      cfg.fixedSlots.forEach((slot) => {
        if (slot.enabled && slot.time === hhmm) {
          void triggerReminder(
            `${dateKey}_slot_${slot.id}_${slot.time}`,
            {
              title: `Đến giờ học cố định (${slot.time}): ${slot.label}`,
              body: `Hôm nay bạn đã học ${mins}/${cfg.targetMinutes} phút (còn ${remaining} phút).`,
              kind: 'slot',
            },
            cfg.soundAlertEnabled
          );
        }
      });
    };

    checkScheduleAndMilestones();
    const interval = window.setInterval(checkScheduleAndMilestones, 15_000);
    return () => window.clearInterval(interval);
  }, [triggerReminder]);

  const updateTrackerSettings = useCallback((next: StudyTrackerSettings) => {
    setTrackerSettings(next);
    saveStudyTrackerSettings(next);
  }, []);

  const adjustMinutes = useCallback((deltaMinutes: number) => {
    const key = getLocalDateKey();
    setDailyMap((prev) => {
      const nextSeconds = Math.max(0, (prev[key] || 0) + deltaMinutes * 60);
      const updated = { ...prev, [key]: nextSeconds };
      saveDailyStudySeconds(updated);
      return updated;
    });
  }, []);

  const resetToday = useCallback(() => {
    const key = getLocalDateKey();
    setDailyMap((prev) => {
      const updated = { ...prev, [key]: 0 };
      saveDailyStudySeconds(updated);
      return updated;
    });
  }, []);

  const sendTestReminder = useCallback(async () => {
    const mins = Math.floor((dailyMapRef.current[getLocalDateKey()] || 0) / 60);
    const target = settingsRef.current.targetMinutes;
    const rem = Math.max(0, target - mins);
    await triggerReminder(
      null,
      {
        title: `Thông báo thử • Đã học ${mins}/${target} phút`,
        body:
          rem > 0
            ? `Còn ${rem} phút nữa là đủ 90p hôm nay. Thông báo cố định theo giờ đã sẵn sàng!`
            : 'Bạn đã đạt đủ 90 phút hôm nay rồi!',
        kind: 'test',
      },
      settingsRef.current.soundAlertEnabled
    );
  }, [triggerReminder]);

  const reloadStudyFromStorage = useCallback(() => {
    setDailyMap(loadDailyStudySeconds());
    setTrackerSettings(loadStudyTrackerSettings());
  }, []);

  return {
    todayKey,
    todaySeconds,
    todayMinutes,
    targetMinutes: trackerSettings.targetMinutes,
    isPaused: isManuallyPaused,
    isIdlePaused,
    isCounting: isInLesson && !isManuallyPaused && !isIdlePaused,
    setManualPaused: setIsManuallyPaused,
    adjustMinutes,
    resetToday,
    trackerSettings,
    updateTrackerSettings,
    activeToast,
    dismissToast: () => setActiveToast(null),
    sendTestReminder,
    dailyHistory: dailyMap,
    reloadStudyFromStorage,
  };
}
