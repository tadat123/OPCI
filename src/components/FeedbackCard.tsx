import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Link2,
  Mic,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ExaminerFeedback } from '../types';
import { getLevelBadgeClasses } from '../utils/format';
import { speakText } from '../services/tts';

interface FeedbackCardProps {
  feedback: ExaminerFeedback;
  pinnedConnectors?: string[];
  ttsRate: number;
  ttsVoiceURI: string;
}

const FILLER_REGEX = /\b(uh+|um+|er+m?|ah+|like|you know|i mean|actually)\b/gi;

function renderTranscriptWithFillers(transcript: string): React.ReactNode {
  const parts = transcript.split(FILLER_REGEX);
  if (parts.length <= 1) return transcript;

  return parts.map((part, idx) => {
    const isFiller = /^(uh+|um+|er+m?|ah+|like|you know|i mean|actually)$/i.test(part);
    if (isFiller) {
      return (
        <span
          key={idx}
          className="inline-block px-1.5 py-0.2 mx-0.5 rounded bg-amber-500/20 text-amber-800 dark:text-amber-300 font-semibold text-xs"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const FeedbackCard: React.FC<FeedbackCardProps> = ({
  feedback,
  pinnedConnectors = [],
  ttsRate,
  ttsVoiceURI,
}) => {
  const usedLower = feedback.connectors_used.map((c) => c.toLowerCase());

  return (
    <div className="space-y-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
      {/* Header Level & Summary */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Đánh giá chuẩn Giám khảo OPIc
          </p>
          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200 font-medium">
            {feedback.overall_feedback_vi}
          </p>
        </div>
        <span
          className={`shrink-0 px-3 py-1.5 rounded-xl text-sm font-extrabold tracking-wide ${getLevelBadgeClasses(
            feedback.estimated_level
          )}`}
        >
          {feedback.estimated_level}
        </span>
      </div>

      {/* ACTFL Task Fulfillment */}
      <div
        className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
          feedback.task_fulfillment_vi.passed
            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-800 dark:text-emerald-200'
            : 'bg-rose-500/10 border-rose-500/25 text-rose-800 dark:text-rose-200'
        }`}
      >
        {feedback.task_fulfillment_vi.passed ? (
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
        ) : (
          <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
        )}
        <div>
          <span className="font-bold block mb-0.5">
            Cấu trúc & Nhiệm vụ câu hỏi ({feedback.task_fulfillment_vi.passed ? 'Đạt chuẩn' : 'Chưa đạt yêu cầu AL'}):
          </span>
          <span className="leading-relaxed">{feedback.task_fulfillment_vi.critique_vi}</span>
        </div>
      </div>

      {/* Pinned Connectors Check */}
      {(pinnedConnectors.length > 0 || feedback.connectors_used.length > 0) && (
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5 text-indigo-500" />
            Kiểm tra Từ nối AL (Connectors)
          </p>
          {pinnedConnectors.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {pinnedConnectors.map((pin) => {
                const cleanPin = pin.replace(/\.\.\.$/, '').toLowerCase();
                const hit = usedLower.some((u) => u.includes(cleanPin) || cleanPin.includes(u));
                return (
                  <span
                    key={pin}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border ${
                      hit
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-200/70 dark:bg-slate-700/50 border-transparent text-slate-500 dark:text-slate-400 line-through'
                    }`}
                  >
                    {hit ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    {pin}
                  </span>
                );
              })}
            </div>
          )}
          {feedback.connectors_used.length > 0 && (
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              <span className="font-semibold">Từ nối đã nói được:</span>{' '}
              {feedback.connectors_used.join(', ')}
            </p>
          )}
        </div>
      )}

      {/* Verbatim Transcript */}
      <div className="space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Transcript nguyên văn (tô vàng từ ngập ngừng)
        </p>
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs leading-relaxed text-slate-800 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700/50">
          {feedback.transcript ? renderTranscriptWithFillers(feedback.transcript) : '(Không nghe rõ lời nói)'}
        </div>
      </div>

      {/* Past Tense Errors */}
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5" />
          Lỗi chia thì Quá khứ ({feedback.past_tense_errors.length})
        </p>
        {feedback.past_tense_errors.length === 0 ? (
          <p className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-xl">
            Tốt! Không phát hiện lỗi rớt thì quá khứ rõ rệt.
          </p>
        ) : (
          <div className="space-y-2">
            {feedback.past_tense_errors.map((err, i) => (
              <div
                key={i}
                className="p-2.5 rounded-xl bg-rose-500/5 border border-rose-500/20 text-xs space-y-1"
              >
                <div className="flex flex-wrap items-center gap-1.5 font-semibold">
                  <span className="text-rose-600 dark:text-rose-400 line-through">{err.wrong}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-emerald-600 dark:text-emerald-400">{err.correction}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-[11px]">{err.explanation_vi}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pronunciation Issues */}
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
          <Mic className="w-3.5 h-3.5" />
          Lỗi phát âm & Âm cuối ({feedback.pronunciation_issues.length})
        </p>
        {feedback.pronunciation_issues.length === 0 ? (
          <p className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-xl">
            Phát âm và âm cuối tương đối rõ ràng.
          </p>
        ) : (
          <div className="space-y-1.5">
            {feedback.pronunciation_issues.map((item, i) => (
              <div
                key={i}
                className="p-2.5 rounded-xl bg-amber-500/8 border border-amber-500/20 text-xs flex items-start gap-2"
              >
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-800 dark:text-amber-300 font-bold shrink-0">
                  {item.word}
                </span>
                <span className="text-slate-700 dark:text-slate-200 leading-relaxed">{item.issue_vi}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3 AL Upgrades */}
      {feedback.al_upgrades.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            3 Câu Nâng Cấp Chuẩn Native AL (Bấm loa để nhại theo)
          </p>
          <div className="space-y-2.5">
            {feedback.al_upgrades.map((up, i) => (
              <div
                key={i}
                className="p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/20 text-xs space-y-1.5"
              >
                <p className="text-slate-500 dark:text-slate-400 line-through">"{up.original}"</p>
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-indigo-700 dark:text-indigo-300 leading-relaxed">
                    "{up.upgraded}"
                  </p>
                  <button
                    type="button"
                    onClick={() => speakText(up.upgraded, { rate: ttsRate, voiceURI: ttsVoiceURI })}
                    className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 hover:bg-indigo-700"
                    title="Nghe mẫu AL"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">{up.reason_vi}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
