import React, { useEffect, useState } from 'react';
import { AlertTriangle, Calendar, Check, X } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-6 bg-black/55 backdrop-blur-xs">
      <div className="w-full md:max-w-2xl max-h-[92dvh] md:max-h-[88dvh] flex flex-col bg-[#F7F6F2] dark:bg-[#171715] rounded-t-2xl md:rounded-2xl shadow-2xl border border-[#E6E3DB] dark:border-[#2A2A27] overflow-hidden">
        {/* Clean Flat Header */}
        <div className="px-5 py-4 bg-white dark:bg-[#171715] border-b border-[#E6E3DB] dark:border-[#2A2A27] shrink-0 space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#D94826] dark:text-[#EF5B3A]">
                ACTFL OPIc Background Survey
              </p>
              <h2 className="text-base font-bold text-[#141413] dark:text-[#F3F2EC] mt-0.5">
                Khảo sát nền & Độ khó (7 Phần)
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B6963] hover:bg-black/5 dark:hover:bg-white/5 shrink-0"
              aria-label="Đóng"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <span
              className={`font-semibold inline-flex items-center gap-1.5 ${
                isValidCount ? 'text-[#15803D] dark:text-emerald-400' : 'text-[#D94826]'
              }`}
            >
              {isValidCount ? <Check className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
              Đã chọn: <b className="font-mono">{topicCount}/12+</b> mục bắt buộc
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[#F7F6F2] dark:bg-[#232320] border border-[#E6E3DB] dark:border-[#2A2A27] font-mono font-bold text-[11px]">
              Level {draft.selfAssessmentLevel}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* Presets */}
          <section className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B6963]">
              Chiến thuật chọn nhanh
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => applyPreset(DEFAULT_SAFE_SURVEY_CONFIG)}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  draft.workStatus === 'none' && draft.studentStatus !== 'yes'
                    ? 'border-[#141413] dark:border-[#F3F2EC] bg-white dark:bg-[#232320]'
                    : 'border-[#E6E3DB] dark:border-[#2A2A27] bg-white/60 dark:bg-transparent'
                }`}
              >
                <p className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC]">
                  Chiến thuật An toàn
                </p>
                <p className="text-[11px] text-[#6B6963] dark:text-[#9B9991] mt-0.5">
                  Né Công việc & Học tập
                </p>
              </button>

              <button
                type="button"
                onClick={() => applyPreset(ENGINEER_SURVEY_PRESET)}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  draft.workStatus === 'business'
                    ? 'border-[#141413] dark:border-[#F3F2EC] bg-white dark:bg-[#232320]'
                    : 'border-[#E6E3DB] dark:border-[#2A2A27] bg-white/60 dark:bg-transparent'
                }`}
              >
                <p className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC]">
                  Kỹ sư / Văn phòng
                </p>
                <p className="text-[11px] text-[#6B6963] dark:text-[#9B9991] mt-0.5">
                  Có hỏi về công việc
                </p>
              </button>
            </div>
          </section>

          {/* Exam Date */}
          <section className="space-y-1.5">
            <label className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#D94826]" />
              Ngày & Giờ thi thật:
            </label>
            <input
              type="datetime-local"
              value={examDateInputValue}
              onChange={(e) => {
                if (e.target.value) {
                  setDraft({ ...draft, examDateIso: `${e.target.value}:00+07:00` });
                }
              }}
              className="w-full px-3 py-2 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#1E1E1B] text-xs font-mono"
            />
          </section>

          {/* Parts 1-3 */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC]">
              Phần 1: Nghề nghiệp (Work Experience)
            </h3>
            <div className="space-y-1.5">
              {WORK_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                    draft.workStatus === opt.id
                      ? 'border-[#141413] dark:border-[#F3F2EC] bg-white dark:bg-[#232320] font-semibold'
                      : 'border-[#E6E3DB] dark:border-[#2A2A27] bg-white/60 dark:bg-transparent text-[#6B6963] dark:text-[#9B9991]'
                  }`}
                >
                  <input
                    type="radio"
                    name="workStatus"
                    checked={draft.workStatus === opt.id}
                    onChange={() => setDraft({ ...draft, workStatus: opt.id as OpicWorkStatus })}
                    className="accent-[#D94826]"
                  />
                  <span>{opt.label_vi}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC]">
              Phần 2: Học tập (Student Status)
            </h3>
            <div className="space-y-1.5">
              {STUDENT_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                    draft.studentStatus === opt.id
                      ? 'border-[#141413] dark:border-[#F3F2EC] bg-white dark:bg-[#232320] font-semibold'
                      : 'border-[#E6E3DB] dark:border-[#2A2A27] bg-white/60 dark:bg-transparent text-[#6B6963] dark:text-[#9B9991]'
                  }`}
                >
                  <input
                    type="radio"
                    name="studentStatus"
                    checked={draft.studentStatus === opt.id}
                    onChange={() =>
                      setDraft({ ...draft, studentStatus: opt.id as OpicStudentStatus })
                    }
                    className="accent-[#D94826]"
                  />
                  <span>{opt.label_vi}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC]">
              Phần 3: Nơi ở hiện tại (Living Situation)
            </h3>
            <div className="space-y-1.5">
              {LIVING_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                    draft.livingStatus === opt.id
                      ? 'border-[#141413] dark:border-[#F3F2EC] bg-white dark:bg-[#232320] font-semibold'
                      : 'border-[#E6E3DB] dark:border-[#2A2A27] bg-white/60 dark:bg-transparent text-[#6B6963] dark:text-[#9B9991]'
                  }`}
                >
                  <input
                    type="radio"
                    name="livingStatus"
                    checked={draft.livingStatus === opt.id}
                    onChange={() =>
                      setDraft({ ...draft, livingStatus: opt.id as OpicLivingStatus })
                    }
                    className="accent-[#D94826]"
                  />
                  <span>{opt.label_vi}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Parts 4-7: Clean Typographic Topic Toggles */}
          {SURVEY_TOPIC_GROUPS.map((group) => (
            <section key={group.partTitle} className="space-y-2">
              <h3 className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC]">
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
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        selected
                          ? 'bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] border-[#141413] dark:border-[#F3F2EC]'
                          : 'bg-white dark:bg-[#1E1E1B] text-[#6B6963] dark:text-[#9B9991] border-[#E6E3DB] dark:border-[#2A2A27]'
                      }`}
                    >
                      {item.label_vi}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {/* Self-Assessment Level */}
          <section className="space-y-2 pt-2 border-t border-[#E6E3DB] dark:border-[#2A2A27]">
            <h3 className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC]">
              Self-Assessment Level (1–6)
            </h3>
            <p className="text-[11px] text-[#6B6963]">
              Mức <b>Level 5</b> mở khóa trần Advanced Low (AL) mà không bị hỏi câu quá hàn lâm.
            </p>
            <div className="grid grid-cols-4 gap-2">
              {([3, 4, 5, 6] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDraft({ ...draft, selfAssessmentLevel: lvl })}
                  className={`py-2 rounded-xl border text-xs font-mono font-bold transition-colors ${
                    draft.selfAssessmentLevel === lvl
                      ? 'bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] border-[#141413] dark:border-[#F3F2EC]'
                      : 'bg-white dark:bg-[#1E1E1B] border-[#E6E3DB] dark:border-[#2A2A27] text-[#6B6963]'
                  }`}
                >
                  Lv {lvl}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] space-y-2 shrink-0 pb-safe">
          {!isValidCount && (
            <p className="text-[11px] text-[#D94826] text-center font-semibold">
              Cần chọn tối thiểu 12 mục ở Phần 4–7 (hiện có {topicCount}).
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#6B6963] hover:bg-black/5 dark:hover:bg-white/5"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={!isValidCount}
              onClick={handleSave}
              className="flex-1 py-2.5 rounded-xl bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] disabled:opacity-40 text-xs font-bold"
            >
              Lưu Khảo sát ({topicCount} mục · Lv {draft.selfAssessmentLevel})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
