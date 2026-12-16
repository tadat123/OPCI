import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  OpicLivingStatus,
  OpicStudentStatus,
  OpicSurveyConfig,
  OpicWorkStatus,
} from '../types';
import {
  DEFAULT_SAFE_SURVEY_CONFIG,
  ENGINEER_SURVEY_PRESET,
  LIVING_OPTIONS,
  STUDENT_OPTIONS,
  SURVEY_TOPIC_GROUPS,
  WORK_OPTIONS,
} from '../data/opicSurvey';

interface OpicSurveyModalProps {
  isOpen: boolean;
  survey: OpicSurveyConfig;
  onClose: () => void;
  onSave: (next: OpicSurveyConfig) => void;
}

export const OpicSurveyModal: React.FC<OpicSurveyModalProps> = ({
  isOpen,
  survey,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<OpicSurveyConfig>(survey);

  useEffect(() => {
    if (isOpen) {
      setDraft(survey);
    }
  }, [isOpen, survey]);

  if (!isOpen) return null;

  const topicCount = draft.selectedTopics.length;
  const isValidCount = topicCount >= 12;

  const toggleTopic = (id: string) => {
    setDraft((prev) => {
      const exists = prev.selectedTopics.includes(id);
      return {
        ...prev,
        selectedTopics: exists
          ? prev.selectedTopics.filter((t) => t !== id)
          : [...prev.selectedTopics, id],
      };
    });
  };

  const applyPreset = (preset: OpicSurveyConfig) => {
    setDraft({
      ...preset,
      examDateIso: draft.examDateIso || preset.examDateIso,
    });
  };

  const examDateInputValue = draft.examDateIso.slice(0, 16);

  const handleSave = () => {
    onSave(draft);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-xs">
      <div className="w-full max-w-md max-h-[92dvh] flex flex-col bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold uppercase tracking-wider">
                <ClipboardCheck className="w-3 h-3 text-emerald-300" />
                ACTFL OPIc Real Survey
              </span>
              <h2 className="text-base font-extrabold mt-1">
                Bài Khảo Sát Nền & Mục Tiêu (7 Phần)
              </h2>
              <p className="text-[11px] text-indigo-100 mt-0.5">
                Đề Mock Test 15 câu sẽ ra bám sát các mục bạn tích + 1 cụm chủ đề bất ngờ giống thi thật.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0"
              aria-label="Đóng"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Sticky topic count status */}
          <div className="mt-3 flex items-center justify-between gap-2 bg-slate-950/25 rounded-2xl px-3 py-2 text-xs">
            <span className="font-bold flex items-center gap-1.5">
              {isValidCount ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-300" />
              )}
              Đã chọn: {topicCount} / 12+ mục bắt buộc
            </span>
            <span className="px-2 py-0.5 rounded-lg bg-white/20 font-extrabold text-[11px]">
              Level {draft.selfAssessmentLevel}
            </span>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* Quick Presets */}
          <section className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Chọn nhanh chiến thuật đi thi
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => applyPreset(DEFAULT_SAFE_SURVEY_CONFIG)}
                className={`p-2.5 rounded-2xl border text-left transition-all ${
                  draft.workStatus === 'none' && draft.studentStatus !== 'yes'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  Chiến thuật An toàn
                </div>
                <p className="text-[10px] opacity-80 mt-0.5">
                  Né Công việc & Học tập, chỉ thi Giải trí & Đời sống
                </p>
              </button>

              <button
                type="button"
                onClick={() => applyPreset(ENGINEER_SURVEY_PRESET)}
                className={`p-2.5 rounded-2xl border text-left transition-all ${
                  draft.workStatus === 'business'
                    ? 'border-indigo-500 bg-indigo-500/10 text-indigo-800 dark:text-indigo-200'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold">
                  <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
                  Kỹ sư / Văn phòng
                </div>
                <p className="text-[10px] opacity-80 mt-0.5">
                  Có hỏi thêm về công việc & dự án văn phòng
                </p>
              </button>
            </div>
          </section>

          {/* Exam Date */}
          <section className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-rose-500" />
              Ngày & Giờ thi thật (Đếm ngược):
            </label>
            <input
              type="datetime-local"
              value={examDateInputValue}
              onChange={(e) => {
                if (e.target.value) {
                  setDraft({ ...draft, examDateIso: `${e.target.value}:00+07:00` });
                }
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
            />
          </section>

          {/* Part 1: Work */}
          <section className="space-y-2">
            <h3 className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
              Phần 1: Nghề nghiệp hiện tại (Work Experience)
            </h3>
            <div className="space-y-1.5">
              {WORK_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                    draft.workStatus === opt.id
                      ? 'border-indigo-500 bg-indigo-500/10 font-bold text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="workStatus"
                    checked={draft.workStatus === opt.id}
                    onChange={() => setDraft({ ...draft, workStatus: opt.id as OpicWorkStatus })}
                    className="accent-indigo-600"
                  />
                  <span>{opt.label_vi}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Part 2: Student */}
          <section className="space-y-2">
            <h3 className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
              Phần 2: Học tập (Student Status)
            </h3>
            <div className="space-y-1.5">
              {STUDENT_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                    draft.studentStatus === opt.id
                      ? 'border-indigo-500 bg-indigo-500/10 font-bold text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="studentStatus"
                    checked={draft.studentStatus === opt.id}
                    onChange={() =>
                      setDraft({ ...draft, studentStatus: opt.id as OpicStudentStatus })
                    }
                    className="accent-indigo-600"
                  />
                  <span>{opt.label_vi}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Part 3: Living */}
          <section className="space-y-2">
            <h3 className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
              Phần 3: Nơi ở hiện tại (Living Situation)
            </h3>
            <div className="space-y-1.5">
              {LIVING_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                    draft.livingStatus === opt.id
                      ? 'border-indigo-500 bg-indigo-500/10 font-bold text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="livingStatus"
                    checked={draft.livingStatus === opt.id}
                    onChange={() =>
                      setDraft({ ...draft, livingStatus: opt.id as OpicLivingStatus })
                    }
                    className="accent-indigo-600"
                  />
                  <span>{opt.label_vi}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Parts 4-7: Topics (>= 12 required) */}
          {SURVEY_TOPIC_GROUPS.map((group) => (
            <section key={group.partTitle} className="space-y-2">
              <h3 className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                {group.partTitle}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => {
                  const selected = draft.selectedTopics.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleTopic(item.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all inline-flex items-center gap-1.5 ${
                        selected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <span>{item.icon}</span>
                      <span>{item.label_vi}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {/* Self-Assessment Level */}
          <section className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
              Self-Assessment Level (Độ khó đề thi 1–6)
            </h3>
            <p className="text-[11px] text-slate-500">
              Để đạt band <b>AL</b>, nên chọn <b>Level 5</b> (mở khóa trần AL nhưng không bị hỏi quá hàn lâm như Level 6).
            </p>
            <div className="grid grid-cols-4 gap-2">
              {([3, 4, 5, 6] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDraft({ ...draft, selfAssessmentLevel: lvl })}
                  className={`py-2.5 rounded-xl border text-xs font-extrabold transition-all ${
                    draft.selfAssessmentLevel === lvl
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-indigo-600 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Level {lvl}
                  {lvl === 5 && <span className="block text-[9px] font-semibold opacity-90">Khuyên dùng</span>}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 space-y-2 shrink-0 pb-safe">
          {!isValidCount && (
            <p className="text-[11px] text-rose-600 dark:text-rose-400 text-center font-semibold">
              OPIc thật yêu cầu tích tối thiểu 12 mục ở Phần 4–7 (hiện mới có {topicCount}).
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={!isValidCount}
              onClick={handleSave}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm"
            >
              Lưu Khảo sát ({topicCount} mục • Level {draft.selfAssessmentLevel})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
