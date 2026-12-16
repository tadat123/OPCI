import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Smartphone,
  Upload,
  UserCircle2,
  Volume2,
  X,
  AlertCircle,
} from 'lucide-react';
import { AppSettings, ThemeMode } from '../types';
import { testGeminiConnection } from '../services/gemini';
import { getAvailableEnglishVoices, speakText } from '../services/tts';
import { exportBackupJson, importBackupJson } from '../services/storage';

interface SettingsModalProps {
  isOpen: boolean;
  apiKey: string;
  settings: AppSettings;
  onClose: () => void;
  onSaveApiKey: (key: string) => void;
  onSaveSettings: (settings: AppSettings) => void;
  onBackupImported: () => void;
  onOpenPwaSetup: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  apiKey,
  settings,
  onClose,
  onSaveApiKey,
  onSaveSettings,
  onBackupImported,
  onOpenPwaSetup,
}) => {
  const [draftKey, setDraftKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const [draftSettings, setDraftSettings] = useState<AppSettings>(settings);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [backupMessage, setBackupMessage] = useState<{ ok: boolean; msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setDraftKey(apiKey);
      setDraftSettings(settings);
      setTestResult(null);
      setBackupMessage(null);
      const loadVoices = () => setVoices(getAvailableEnglishVoices());
      loadVoices();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, [isOpen, apiKey, settings]);

  if (!isOpen) return null;

  const handleTestAndSaveKey = async () => {
    const clean = draftKey.trim();
    const cleanModel = draftSettings.modelName.trim() || 'gemini-flash-latest';
    const nextSettings = { ...draftSettings, modelName: cleanModel };
    setDraftSettings(nextSettings);
    onSaveApiKey(clean);
    onSaveSettings(nextSettings);
    if (!clean) {
      setTestResult({ ok: false, msg: 'Đã xóa API Key.' });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      await testGeminiConnection(clean, cleanModel);
      setTestResult({ ok: true, msg: `Kết nối ${cleanModel} thành công!` });
    } catch (err) {
      setTestResult({
        ok: false,
        msg: err instanceof Error ? err.message : 'Kết nối thất bại.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSaveAll = () => {
    onSaveApiKey(draftKey.trim());
    onSaveSettings(draftSettings);
    onClose();
  };

  const handleExportBackup = () => {
    try {
      const json = exportBackupJson();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `opic-al-sprint-backup-${dateStr}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupMessage({ ok: true, msg: 'Đã tải xuống file backup tiến độ học!' });
    } catch {
      setBackupMessage({ ok: false, msg: 'Không thể xuất file backup.' });
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importBackupJson(text);
      onBackupImported();
      setBackupMessage({ ok: true, msg: 'Khôi phục dữ liệu thành công!' });
    } catch (err) {
      setBackupMessage({
        ok: false,
        msg: err instanceof Error ? err.message : 'File backup không hợp lệ.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-6 bg-black/55 backdrop-blur-xs">
      <div className="w-full md:max-w-2xl max-h-[92dvh] md:max-h-[88dvh] flex flex-col bg-white dark:bg-[#171715] rounded-t-2xl md:rounded-2xl shadow-2xl border border-[#E6E3DB] dark:border-[#2A2A27] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Cài đặt & Hồ sơ cá nhân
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

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Section 1: Gemini API Key */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                <KeyRound className="w-4 h-4" />
                Gemini API Key & Model
              </label>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  apiKey
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                }`}
              >
                {apiKey ? 'Đã lưu key' : 'Chưa có key'}
              </span>
            </div>

            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full pr-11 pl-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label="Hiện/Ẩn API Key"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Model Gemini (có thể đổi nếu Google cập nhật model mới)
              </label>
              <input
                type="text"
                list="gemini-model-suggestions"
                value={draftSettings.modelName}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, modelName: e.target.value })
                }
                placeholder="gemini-flash-latest"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <datalist id="gemini-model-suggestions">
                <option value="gemini-flash-latest" />
                <option value="gemini-flash-lite-latest" />
                <option value="gemini-3.1-flash-lite" />
                <option value="gemini-3.7-flash" />
                <option value="gemini-3.8-flash" />
                <option value="gemini-pro-latest" />
              </datalist>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Nếu model chính gặp lỗi 503 quá tải, ứng dụng tự động thử lại và chuyển sang{' '}
                <code className="font-mono">gemini-flash-lite-latest</code> /{' '}
                <code className="font-mono">gemini-3.1-flash-lite</code>.
              </p>
            </div>

            <div className="flex items-center justify-between gap-2">
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
              >
                Lấy key tại Google AI Studio
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={handleTestAndSaveKey}
                disabled={testing}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                {testing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Lưu & Kiểm tra
              </button>
            </div>

            {testResult && (
              <div
                className={`flex items-start gap-2 p-2.5 rounded-xl text-xs ${
                  testResult.ok
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{testResult.msg}</span>
              </div>
            )}
          </section>

          {/* Section 2: Background Survey Persona */}
          <section className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <UserCircle2 className="w-4 h-4" />
              Hồ sơ Background Survey (Cá nhân hóa AI)
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Gemini sẽ dựa vào thông tin này để tạo câu ví dụ & nâng cấp câu AL sát với thực tế của bạn.
            </p>

            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Nghề nghiệp
                </label>
                <input
                  type="text"
                  value={draftSettings.persona.occupation}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      persona: { ...draftSettings.persona, occupation: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Nơi ở hiện tại
                </label>
                <input
                  type="text"
                  value={draftSettings.persona.livingSituation}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      persona: { ...draftSettings.persona, livingSituation: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Sở thích / Thói quen
                </label>
                <input
                  type="text"
                  value={draftSettings.persona.hobbies}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      persona: { ...draftSettings.persona, hobbies: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Ghi chú thêm
                </label>
                <textarea
                  rows={2}
                  value={draftSettings.persona.extraNotes}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      persona: { ...draftSettings.persona, extraNotes: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </section>

          {/* Section 3: Voice & Theme */}
          <section className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <Volume2 className="w-4 h-4" />
              Giọng đọc Eva (TTS) & Giao diện
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Tốc độ đọc ({draftSettings.ttsRate}x)
                </label>
                <select
                  value={draftSettings.ttsRate}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, ttsRate: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  <option value={0.85}>0.85x (Chậm rõ)</option>
                  <option value={0.95}>0.95x (Chuẩn Eva)</option>
                  <option value={1.0}>1.0x (Tự nhiên)</option>
                  <option value={1.1}>1.1x (Nhanh)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Giao diện
                </label>
                <select
                  value={draftSettings.theme}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, theme: e.target.value as ThemeMode })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  <option value="system">Theo hệ thống</option>
                  <option value="light">Sáng (Light)</option>
                  <option value="dark">Tối (Dark)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={draftSettings.ttsVoiceURI}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, ttsVoiceURI: e.target.value })
                }
                className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              >
                <option value="">Tự động chọn giọng US English tốt nhất</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  speakText("Hi there! I'm Eva. Tell me about your favorite place to relax.", {
                    rate: draftSettings.ttsRate,
                    voiceURI: draftSettings.ttsVoiceURI,
                  })
                }
                className="px-3 py-2 rounded-xl border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 text-xs font-semibold shrink-0 hover:bg-indigo-500/10"
              >
                Nghe thử
              </button>
            </div>
          </section>

          {/* Section 4: Backup & Restore */}
          <section className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Sao lưu & Khôi phục dữ liệu (JSON)
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Lưu bài học đã tạo, từ đã thuộc, dàn ý & kết quả chấm điểm để không bị mất khi đổi máy hoặc xóa cache trình duyệt.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleExportBackup}
                className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Download className="w-4 h-4 text-indigo-500" />
                Xuất Backup
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Upload className="w-4 h-4 text-emerald-500" />
                Nhập Backup
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
            {backupMessage && (
              <p
                className={`text-xs ${
                  backupMessage.ok
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {backupMessage.msg}
              </p>
            )}
          </section>

          {/* Section 5: PWA & Device Permissions */}
          <section className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPwaSetup();
              }}
              className="w-full py-2.5 px-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-xs font-bold flex items-center justify-center gap-2 hover:bg-indigo-500/15"
            >
              <Smartphone className="w-4 h-4" />
              Hướng dẫn cài PWA & Cấp quyền Micro / Thông báo
            </button>
          </section>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex justify-end gap-2 shrink-0 pb-safe">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
          >
            Lưu thay đổi
          </button>
        </div>
      </div>
    </div>
  );
};
