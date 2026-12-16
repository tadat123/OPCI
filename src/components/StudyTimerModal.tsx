import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { StudyTrackerSettings } from '../types';
import {
  BrowserNotificationStatus,
  downloadHourlyIcsFile,
  getNotificationPermissionStatus,
  requestBrowserNotificationPermission,
} from '../services/notifications';
import { formatTimeMMSS } from '../utils/format';
import { getLocalDateKey } from '../hooks/useStudyTimer';

interface StudyTimerModalProps {
  isOpen: boolean;
  todaySeconds: number;
  todayMinutes: number;
  targetMinutes: number;
  isInLesson: boolean;
  isPaused: boolean;
  isIdlePaused: boolean;
  trackerSettings: StudyTrackerSettings;
  dailyHistory: Record<string, number>;
  onClose: () => void;
  onTogglePause: () => void;
  onAdjustMinutes: (delta: number) => void;
  onResetToday: () => void;
  onUpdateSettings: (next: StudyTrackerSettings) => void;
  onSendTestNotification: () => Promise<void>;
}

export const StudyTimerModal: React.FC<StudyTimerModalProps> = ({
  isOpen,
  todaySeconds,
  todayMinutes,
  targetMinutes,
  isInLesson,
  isPaused,
  isIdlePaused,
  trackerSettings,
  dailyHistory,
  onClose,
  onTogglePause,
  onAdjustMinutes,
  onResetToday,
  onUpdateSettings,
  onSendTestNotification,
}) => {
  const [permStatus, setPermStatus] = useState<BrowserNotificationStatus>(() =>
    getNotificationPermissionStatus()
  );
  const [newTime, setNewTime] = useState('21:00');
  const [newLabel, setNewLabel] = useState('Ôn Role Play / Discussion');

  useEffect(() => {
    if (isOpen) {
      setPermStatus(getNotificationPermissionStatus());
    }
  }, [isOpen]);

  const last7Days = useMemo(() => {
    const days: Array<{ key: string; shortLabel: string; mins: number }> = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = getLocalDateKey(d);
      const mins = Math.floor((dailyHistory[key] || 0) / 60);
      days.push({
        key,
        shortLabel: `${d.getDate()}/${d.getMonth() + 1}`,
        mins,
      });
    }
    return days;
  }, [dailyHistory]);

  const hourlyList = useMemo(() => {
    const start = Math.min(trackerSettings.hourlyStartHour, trackerSettings.hourlyEndHour);
    const end = Math.max(trackerSettings.hourlyStartHour, trackerSettings.hourlyEndHour);
    const list: number[] = [];
    for (let h = start; h <= end; h++) list.push(h);
    return list;
  }, [trackerSettings.hourlyStartHour, trackerSettings.hourlyEndHour]);

  if (!isOpen) return null;

  const progressPct = Math.min(100, Math.round((todayMinutes / targetMinutes) * 100));
  const currentHour = new Date().getHours();

  const handleRequestPermission = async () => {
    const status = await requestBrowserNotificationPermission();
    setPermStatus(status);
  };

  const handleAddSlot = () => {
    if (!newTime.trim()) return;
    const nextSlot = {
      id: `slot-${Date.now()}`,
      time: newTime,
      label: newLabel.trim() || 'Học OPIc AL',
      enabled: true,
    };
    onUpdateSettings({
      ...trackerSettings,
      fixedSlots: [...trackerSettings.fixedSlots, nextSlot].sort((a, b) =>
        a.time.localeCompare(b.time)
      ),
    });
    setNewLabel('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-6 bg-black/55 backdrop-blur-xs">
      <div className="w-full md:max-w-xl max-h-[92dvh] md:max-h-[88dvh] flex flex-col bg-white dark:bg-[#171715] rounded-t-2xl md:rounded-2xl shadow-2xl border border-[#E6E3DB] dark:border-[#2A2A27] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-500" />
            Thời gian học 90p & Nhắc theo giờ
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 pb-safe">
          {/* 1. Today's 90-Minute Counter */}
          <section className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-[#141413] text-[#F7F6F2] p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                  Mục tiêu hôm nay ({targetMinutes} phút)
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-mono font-black">
                    {formatTimeMMSS(todaySeconds)}
                  </span>
                  <span className="text-xs font-semibold text-indigo-200">
                    / {targetMinutes}:00 ({progressPct}%)
                  </span>
                </div>
                <p className="text-[11px] text-indigo-100 mt-0.5">
                  {todayMinutes >= targetMinutes
                    ? 'Đã hoàn thành đủ KPI 90 phút hôm nay!'
                    : !isInLesson
                    ? 'Chưa vào bài học — chỉ tính giờ khi vào Flashcards, Luyện nói, Thi thử hoặc 5 Stories'
                    : isPaused
                    ? 'Đang tạm dừng đếm thủ công'
                    : isIdlePaused
                    ? 'Tạm dừng tự động (không thao tác > 3 phút)'
                    : todayMinutes < 20
                    ? 'Chặng 1 (Phút 1–20): Học Smart Flashcards'
                    : 'Chặng 2 (Phút 21–90): Luyện nói & Chấm điểm AI'}
                </p>
              </div>

              <button
                type="button"
                onClick={onTogglePause}
                className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold flex items-center gap-1.5 shrink-0"
              >
                {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                {isPaused ? 'Tiếp tục' : 'Tạm dừng'}
              </button>
            </div>

            {/* Progress bar with 20-min marker */}
            <div className="space-y-1">
              <div className="relative h-3 rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-white/80"
                  style={{ left: `${Math.round((20 / targetMinutes) * 100)}%` }}
                  title="Mốc 20 phút chuyển sang Luyện nói"
                />
              </div>
              <div className="flex justify-between text-[10px] text-indigo-100">
                <span>0p</span>
                <span>20p (Flashcards)</span>
                <span>{targetMinutes}p (AL Goal)</span>
              </div>
            </div>

            {/* Quick Adjust */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onAdjustMinutes(-5)}
                  className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1"
                >
                  <Minus className="w-3.5 h-3.5" /> 5p
                </button>
                <button
                  type="button"
                  onClick={() => onAdjustMinutes(5)}
                  className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> 5p
                </button>
              </div>
              <button
                type="button"
                onClick={onResetToday}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset hôm nay
              </button>
            </div>
          </section>

          {/* 2. Browser Notification Permission & Test */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                <BellRing className="w-4 h-4 text-indigo-500" />
                Thông báo trình duyệt / PWA
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  permStatus === 'granted'
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : permStatus === 'denied'
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                }`}
              >
                {permStatus === 'granted'
                  ? 'Đã bật'
                  : permStatus === 'denied'
                  ? 'Đã bị chặn'
                  : permStatus === 'unsupported'
                  ? 'Không hỗ trợ'
                  : 'Chưa cấp quyền'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {permStatus !== 'granted' && permStatus !== 'unsupported' && (
                <button
                  type="button"
                  onClick={() => void handleRequestPermission()}
                  className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Bell className="w-3.5 h-3.5" />
                  Cấp quyền thông báo
                </button>
              )}
              <button
                type="button"
                onClick={() => void onSendTestNotification()}
                className={`py-2 px-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-xs font-bold flex items-center justify-center gap-1.5 ${
                  permStatus === 'granted' || permStatus === 'unsupported' ? 'col-span-2' : ''
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                Gửi thử thông báo ngay
              </button>
            </div>

            <label className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
              <span>Phát chuông nhẹ khi có thông báo</span>
              <input
                type="checkbox"
                checked={trackerSettings.soundAlertEnabled}
                onChange={(e) =>
                  onUpdateSettings({ ...trackerSettings, soundAlertEnabled: e.target.checked })
                }
                className="w-4 h-4 accent-indigo-600"
              />
            </label>
          </section>

          {/* 3. Fixed Hourly Reminders */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Thông báo cố định theo từng giờ
                </p>
                <p className="text-[11px] text-slate-500">
                  Nhắc đúng tròn giờ (:00) nếu bạn chưa học đủ {targetMinutes} phút hôm nay
                </p>
              </div>
              <input
                type="checkbox"
                checked={trackerSettings.hourlyReminderEnabled}
                onChange={(e) =>
                  onUpdateSettings({
                    ...trackerSettings,
                    hourlyReminderEnabled: e.target.checked,
                  })
                }
                className="w-4.5 h-4.5 accent-indigo-600 shrink-0"
              />
            </div>

            {trackerSettings.hourlyReminderEnabled && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      Từ giờ
                    </label>
                    <select
                      value={trackerSettings.hourlyStartHour}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...trackerSettings,
                          hourlyStartHour: Number(e.target.value),
                        })
                      }
                      className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
                    >
                      {Array.from({ length: 17 }, (_, i) => i + 6).map((h) => (
                        <option key={h} value={h}>
                          {String(h).padStart(2, '0')}:00
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      Đến giờ
                    </label>
                    <select
                      value={trackerSettings.hourlyEndHour}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...trackerSettings,
                          hourlyEndHour: Number(e.target.value),
                        })
                      }
                      className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
                    >
                      {Array.from({ length: 17 }, (_, i) => i + 7).map((h) => (
                        <option key={h} value={h}>
                          {String(h).padStart(2, '0')}:00
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {hourlyList.map((h) => {
                    const past = h < currentHour;
                    const current = h === currentHour;
                    return (
                      <span
                        key={h}
                        className={`px-2 py-1 rounded-lg text-[11px] font-mono font-bold border ${
                          current
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : past
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent'
                            : 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20'
                        }`}
                      >
                        {String(h).padStart(2, '0')}:00
                      </span>
                    );
                  })}
                </div>
              </>
            )}
          </section>

          {/* 4. Fixed Time Slots */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-3">
            <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
              Khung giờ nhắc cố định trong ngày
            </p>
            <div className="space-y-2">
              {trackerSettings.fixedSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                >
                  <label className="flex items-center gap-2.5 min-w-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={slot.enabled}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...trackerSettings,
                          fixedSlots: trackerSettings.fixedSlots.map((s) =>
                            s.id === slot.id ? { ...s, enabled: e.target.checked } : s
                          ),
                        })
                      }
                      className="w-4 h-4 accent-indigo-600 shrink-0"
                    />
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                      {slot.time}
                    </span>
                    <span className="text-xs text-slate-700 dark:text-slate-200 truncate">
                      {slot.label}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        ...trackerSettings,
                        fixedSlots: trackerSettings.fixedSlots.filter((s) => s.id !== slot.id),
                      })
                    }
                    className="text-slate-400 hover:text-rose-500 p-1 shrink-0"
                    aria-label="Xóa khung giờ"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono shrink-0"
              />
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Ghi chú giờ học..."
                className="flex-1 min-w-0 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <button
                type="button"
                onClick={handleAddSlot}
                className="px-3 py-2 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-bold shrink-0"
              >
                Thêm
              </button>
            </div>
          </section>

          {/* 5. Calendar Export for Lock-Screen Alarms */}
          <section className="rounded-2xl border border-emerald-500/25 bg-emerald-500/8 p-3.5 space-y-2">
            <p className="text-xs font-bold text-emerald-800 dark:text-emerald-200">
              Mẹo báo thức ngay cả khi tắt trình duyệt (iOS/Android)
            </p>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-300 leading-relaxed">
              Trình duyệt web chỉ nhắc giờ khi tab/app đang mở. Bấm nút dưới để tải lịch <b>.ics</b> thêm vào Lịch điện thoại (Google Calendar / Apple Calendar) để máy rung chuông cố định từng giờ tới ngày thi 21/12.
            </p>
            <button
              type="button"
              onClick={() => downloadHourlyIcsFile(trackerSettings)}
              className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <CalendarPlus className="w-4 h-4" />
              Xuất lịch nhắc cố định từng giờ (.ics)
            </button>
          </section>

          {/* 6. Last 7 Days History */}
          <section className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Lịch sử 7 ngày gần nhất
            </p>
            <div className="grid grid-cols-7 gap-1.5 items-end h-24 pt-2">
              {last7Days.map((d) => {
                const pct = Math.min(100, Math.round((d.mins / targetMinutes) * 100));
                const hit = d.mins >= targetMinutes;
                return (
                  <div key={d.key} className="flex flex-col items-center gap-1 h-full justify-end">
                    <span className="text-[10px] font-bold text-slate-500">
                      {d.mins > 0 ? `${d.mins}p` : ''}
                    </span>
                    <div className="w-full max-w-[22px] h-14 rounded-md bg-slate-100 dark:bg-slate-800 flex items-end overflow-hidden">
                      <div
                        className={`w-full rounded-md transition-all ${
                          hit ? 'bg-emerald-500' : 'bg-indigo-500'
                        }`}
                        style={{ height: `${Math.max(d.mins > 0 ? 12 : 0, pct)}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                      {hit && <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" />}
                      {d.shortLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
