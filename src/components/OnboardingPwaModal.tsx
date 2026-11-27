import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Download,
  KeyRound,
  Mic,
  MoreVertical,
  Share,
  Smartphone,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { PwaPlatform } from '../hooks/usePwaInstall';
import {
  BrowserNotificationStatus,
  getNotificationPermissionStatus,
  playReminderChime,
  requestBrowserNotificationPermission,
} from '../services/notifications';
import { speakText } from '../services/tts';

interface OnboardingPwaModalProps {
  isOpen: boolean;
  platform: PwaPlatform;
  isStandalone: boolean;
  canPromptInstall: boolean;
  apiKey: string;
  ttsRate: number;
  ttsVoiceURI: string;
  onPromptInstall: () => Promise<boolean>;
  onSaveApiKey: (key: string) => void;
  onComplete: () => void;
}

type MicPermState = 'unknown' | 'prompt' | 'granted' | 'denied';

export const OnboardingPwaModal: React.FC<OnboardingPwaModalProps> = ({
  isOpen,
  platform,
  isStandalone,
  canPromptInstall,
  apiKey,
  ttsRate,
  ttsVoiceURI,
  onPromptInstall,
  onSaveApiKey,
  onComplete,
}) => {
  const [micPerm, setMicPerm] = useState<MicPermState>('unknown');
  const [micError, setMicError] = useState<string | null>(null);
  const [notifPerm, setNotifPerm] = useState<BrowserNotificationStatus>(() =>
    getNotificationPermissionStatus()
  );
  const [audioTested, setAudioTested] = useState(false);
  const [guideTab, setGuideTab] = useState<PwaPlatform>(platform);
  const [draftKey, setDraftKey] = useState(apiKey);
  const [installFeedback, setInstallFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setGuideTab(platform);
    setDraftKey(apiKey);
    setNotifPerm(getNotificationPermissionStatus());
    setMicError(null);
    setInstallFeedback(null);

    if (navigator.permissions && typeof navigator.permissions.query === 'function') {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then((res) => {
          setMicPerm(res.state as MicPermState);
          res.onchange = () => setMicPerm(res.state as MicPermState);
        })
        .catch(() => {
          setMicPerm('unknown');
        });
    }
  }, [isOpen, platform, apiKey]);

  if (!isOpen) return null;

  const handleRequestMic = async () => {
    setMicError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Trình duyệt này không hỗ trợ getUserMedia. Hãy dùng Safari/Chrome bản mới qua HTTPS.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Release tracks right away so iOS Safari keeps speaker audio route normal
      stream.getTracks().forEach((t) => t.stop());
      setMicPerm('granted');
    } catch (err) {
      const denied = err instanceof DOMException && err.name === 'NotAllowedError';
      setMicPerm(denied ? 'denied' : 'unknown');
      setMicError(
        denied
          ? 'Quyền Micro đang bị từ chối. Hãy bấm biểu tượng ổ khóa trên thanh địa chỉ để cho phép Micro.'
          : 'Không tìm thấy thiết bị Micro hoặc trình duyệt chưa cho phép.'
      );
    }
  };

  const handleRequestNotif = async () => {
    const res = await requestBrowserNotificationPermission();
    setNotifPerm(res);
    if (res === 'granted') {
      playReminderChime();
    }
  };

  const handleTestVoice = () => {
    speakText("Hi! I'm Eva. Welcome to your 24-day OPIc Advanced Low sprint!", {
      rate: ttsRate,
      voiceURI: ttsVoiceURI,
    });
    setAudioTested(true);
  };

  const handleNativeInstall = async () => {
    const accepted = await onPromptInstall();
    if (accepted) {
      setInstallFeedback('Đã bắt đầu cài đặt ứng dụng ra màn hình chính!');
    }
  };

  const handleFinish = () => {
    if (draftKey.trim() && draftKey.trim() !== apiKey) {
      onSaveApiKey(draftKey.trim());
    }
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-xs">
      <div className="w-full max-w-md max-h-[92dvh] flex flex-col bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-start justify-between gap-3 shrink-0">
          <div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-amber-300" />
              Thiết lập nhanh lần đầu
            </span>
            <h2 className="text-base font-extrabold mt-1">
              Cấp quyền & Cài đặt App OPIc AL
            </h2>
            <p className="text-[11px] text-indigo-100 mt-0.5">
              Cho phép Micro, Thông báo từng giờ & cài PWA ra màn hình chính để học mượt như app native.
            </p>
          </div>
          <button
            type="button"
            onClick={handleFinish}
            className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0"
            aria-label="Đóng"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* 1. Microphone Permission */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Mic className="w-4.5 h-4.5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    1. Quyền Micro (Ghi âm & Đo cao độ)
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Bắt buộc để thu âm, đo nhịp nói & chấm điểm AI
                  </p>
                </div>
              </div>
              {micPerm === 'granted' ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold shrink-0 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Đã cấp
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleRequestMic()}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0"
                >
                  Cho phép Micro
                </button>
              )}
            </div>
            {micError && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400 flex items-start gap-1.5 bg-rose-500/10 p-2 rounded-xl">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{micError}</span>
              </p>
            )}
          </div>

          {/* 2. Notification Permission */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Bell className="w-4.5 h-4.5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    2. Quyền Thông báo (Nhắc từng giờ)
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Nhắc tiến độ 90 phút/ngày đúng giờ cố định
                  </p>
                </div>
              </div>
              {notifPerm === 'granted' ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold shrink-0 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Đã bật
                </span>
              ) : notifPerm === 'unsupported' ? (
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px] font-bold shrink-0">
                  Cần cài PWA
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleRequestNotif()}
                  className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0"
                >
                  Cho phép
                </button>
              )}
            </div>
            {platform === 'ios' && !isStandalone && (
              <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-500/10 p-2 rounded-xl">
                Trên iPhone/iPad (iOS 16.4+), bạn cần <b>Thêm vào Màn hình chính</b> trước rồi mở app từ màn hình chính để bật thông báo đẩy.
              </p>
            )}
          </div>

          {/* 3. Speaker / Eva Voice Unlock */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Volume2 className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  3. Kiểm tra loa & Giọng Eva
                </p>
                <p className="text-[11px] text-slate-500">
                  Mở khóa âm thanh trình duyệt để nghe câu hỏi
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleTestVoice}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
                audioTested
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-900 dark:bg-slate-700 text-white'
              }`}
            >
              {audioTested ? 'Đã test loa ✅' : 'Nghe thử'}
            </button>
          </div>

          {/* 4. Install PWA & Platform Guide */}
          <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400" />
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  4. Cài đặt App (PWA) ra Màn hình chính
                </p>
              </div>
              {isStandalone && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                  Đang chạy dạng App
                </span>
              )}
            </div>

            {canPromptInstall && !isStandalone && (
              <button
                type="button"
                onClick={() => void handleNativeInstall()}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm"
              >
                <Download className="w-4 h-4" />
                Cài đặt App ngay (1 chạm)
              </button>
            )}

            {installFeedback && (
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                {installFeedback}
              </p>
            )}

            {/* OS Guide Tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
              {(
                [
                  { id: 'ios', label: 'iPhone / iPad' },
                  { id: 'android', label: 'Android' },
                  { id: 'desktop', label: 'Máy tính' },
                ] as Array<{ id: PwaPlatform; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setGuideTab(t.id)}
                  className={`py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                    guideTab === t.id
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {guideTab === 'ios' && (
              <ol className="text-xs text-slate-700 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                <li>
                  Mở trang này bằng trình duyệt <b>Safari</b> (không dùng trình duyệt trong Zalo/Facebook).
                </li>
                <li>
                  Bấm nút <b>Chia sẻ</b> <Share className="w-3.5 h-3.5 inline text-indigo-500" /> ở thanh dưới cùng.
                </li>
                <li>
                  Cuộn xuống chọn <b>"Thêm vào MH chính" (Add to Home Screen)</b> → bấm <b>Thêm</b>.
                </li>
              </ol>
            )}

            {guideTab === 'android' && (
              <ol className="text-xs text-slate-700 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                <li>
                  Mở trang bằng trình duyệt <b>Google Chrome</b>.
                </li>
                <li>
                  Bấm nút <b>"Cài đặt App ngay"</b> phía trên hoặc bấm biểu tượng <b>3 chấm</b>{' '}
                  <MoreVertical className="w-3.5 h-3.5 inline text-indigo-500" /> ở góc trên bên phải.
                </li>
                <li>
                  Chọn <b>"Cài đặt ứng dụng" (Install app)</b> / <b>"Thêm vào màn hình chính"</b>.
                </li>
              </ol>
            )}

            {guideTab === 'desktop' && (
              <ol className="text-xs text-slate-700 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                <li>
                  Mở bằng <b>Chrome</b> hoặc <b>Edge</b> trên Windows/Mac.
                </li>
                <li>
                  Nhìn góc phải thanh địa chỉ URL, bấm biểu tượng <b>Cài đặt (Install OPIc AL)</b>{' '}
                  <Download className="w-3.5 h-3.5 inline text-indigo-500" /> hoặc bấm nút Cài đặt phía trên.
                </li>
                <li>
                  Mở app ở cửa sổ riêng, thu gọn ngang giống màn hình điện thoại để học tiện nhất.
                </li>
              </ol>
            )}
          </div>

          {/* 5. Optional Quick Gemini API Key */}
          {!apiKey && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-indigo-500" />
                5. Dán nhanh Gemini API Key (có thể nhập sau trong Cài đặt)
              </label>
              <input
                type="password"
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="AIzaSy... hoặc AQ...."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 shrink-0 pb-safe">
          <button
            type="button"
            onClick={handleFinish}
            className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm"
          >
            Bắt đầu học ngay
          </button>
        </div>
      </div>
    </div>
  );
};
