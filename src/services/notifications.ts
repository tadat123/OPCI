import { StudyTrackerSettings } from '../types';

export type BrowserNotificationStatus = 'unsupported' | NotificationPermission;

export function getNotificationPermissionStatus(): BrowserNotificationStatus {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationStatus> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export async function sendBrowserNotification(
  title: string,
  body: string,
  tag: string
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  const options: NotificationOptions = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag,
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        return true;
      }
    }
    new Notification(title, options);
    return true;
  } catch {
    try {
      new Notification(title, options);
      return true;
    } catch {
      return false;
    }
  }
}

export function playReminderChime(): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.12, now + startOffset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    playTone(659.25, 0, 0.18); // E5
    playTone(880, 0.16, 0.24); // A5

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 550);
  } catch {
    // Ignore autoplay restriction errors
  }
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function downloadHourlyIcsFile(settings: StudyTrackerSettings): void {
  const now = new Date();
  const dateStamp = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
  const dtStamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

  const events: string[] = [];

  const pushDailyEvent = (uid: string, hh: number, mm: number, summary: string, desc: string) => {
    const dtStart = `${dateStamp}T${pad2(hh)}${pad2(mm)}00`;
    const endTotalMin = hh * 60 + mm + 5;
    const endH = Math.min(23, Math.floor(endTotalMin / 60));
    const endM = endTotalMin % 60;
    const dtEnd = `${dateStamp}T${pad2(endH)}${pad2(endM)}00`;

    events.push(
      [
        'BEGIN:VEVENT',
        `UID:${uid}@opic-al-sprint`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        'RRULE:FREQ=DAILY;UNTIL=20261221T235959Z',
        `SUMMARY:${summary}`,
        `DESCRIPTION:${desc}`,
        'BEGIN:VALARM',
        'TRIGGER:-PT0M',
        'ACTION:DISPLAY',
        `DESCRIPTION:${summary}`,
        'END:VALARM',
        'END:VEVENT',
      ].join('\r\n')
    );
  };

  if (settings.hourlyReminderEnabled) {
    const startH = Math.min(settings.hourlyStartHour, settings.hourlyEndHour);
    const endH = Math.max(settings.hourlyStartHour, settings.hourlyEndHour);
    for (let h = startH; h <= endH; h++) {
      pushDailyEvent(
        `hourly-${h}`,
        h,
        0,
        `OPIc AL Sprint (${pad2(h)}:00) — Mục tiêu ${settings.targetMinutes}p/ngày`,
        `Nhắc học cố định theo giờ: hoàn thành ${settings.targetMinutes} phút OPIc (20p Flashcards + 70p Luyện nói).`
      );
    }
  }

  settings.fixedSlots
    .filter((s) => s.enabled)
    .forEach((slot) => {
      const [hStr, mStr] = slot.time.split(':');
      const hh = Number(hStr);
      const mm = Number(mStr);
      if (Number.isFinite(hh) && Number.isFinite(mm)) {
        pushDailyEvent(
          `slot-${slot.id}`,
          hh,
          mm,
          `OPIc AL (${slot.time}): ${slot.label}`,
          `Khung giờ học cố định OPIc AL 24-Day Sprint (${settings.targetMinutes} phút/ngày).`
        );
      }
    });

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//OPIc AL 24-Day Sprint//VN',
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'opic-al-90min-reminders.ics';
  a.click();
  URL.revokeObjectURL(url);
}
