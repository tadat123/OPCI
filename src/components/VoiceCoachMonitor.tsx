import React from 'react';
import { Activity, AudioLines, Ear } from 'lucide-react';
import { SpeechSnapshot } from '../types';
import { LiveTelemetry } from '../hooks/useAudioRecorder';
import { IntonationStatus } from '../utils/pitchDetector';

interface VoiceCoachMonitorProps {
  isRecording: boolean;
  liveTelemetry: LiveTelemetry;
  savedSnapshot?: SpeechSnapshot;
  compact?: boolean;
}

function getStatusBadgeClasses(status: IntonationStatus): string {
  switch (status) {
    case 'expressive':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
    case 'monotone':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
    case 'pause_warning':
      return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';
    case 'waiting':
    default:
      return 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-transparent';
  }
}

function getWpmComment(wpm: number): { label: string; colorClass: string } {
  if (wpm <= 0) return { label: '—', colorClass: 'text-slate-400' };
  if (wpm < 95) return { label: `${wpm} WPM (Hơi chậm)`, colorClass: 'text-amber-600 dark:text-amber-400' };
  if (wpm <= 160) return { label: `${wpm} WPM (Chuẩn AL)`, colorClass: 'text-emerald-600 dark:text-emerald-400' };
  return { label: `${wpm} WPM (Hơi nhanh)`, colorClass: 'text-amber-600 dark:text-amber-400' };
}

function buildPitchSegments(pitches: Array<number | null>, width: number, height: number): string[] {
  const count = pitches.length;
  if (count === 0) return [];
  const minHz = 75;
  const maxHz = 340;
  const segments: string[] = [];
  let currentPts: string[] = [];

  for (let i = 0; i < count; i++) {
    const hz = pitches[i];
    if (hz === null) {
      if (currentPts.length >= 2) {
        segments.push(currentPts.join(' '));
      }
      currentPts = [];
      continue;
    }
    const x = count === 1 ? width / 2 : (i / (count - 1)) * width;
    const norm = Math.max(0, Math.min(1, (hz - minHz) / (maxHz - minHz)));
    const y = height - 6 - norm * (height - 12);
    currentPts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  if (currentPts.length >= 2) {
    segments.push(currentPts.join(' '));
  }
  return segments;
}

export const VoiceCoachMonitor: React.FC<VoiceCoachMonitorProps> = ({
  isRecording,
  liveTelemetry,
  savedSnapshot,
  compact = false,
}) => {
  const showLive = isRecording;
  const pitches = showLive ? liveTelemetry.recentPitch : savedSnapshot?.pitchCurve || [];
  const energies = showLive ? liveTelemetry.recentEnergy : savedSnapshot?.energyCurve || [];

  const avgPitch = showLive
    ? liveTelemetry.currentPitchHz ?? liveTelemetry.avgPitchHz
    : savedSnapshot?.avgPitchHz ?? null;
  const semitones = showLive
    ? liveTelemetry.pitchRangeSemitones
    : savedSnapshot?.pitchRangeSemitones ?? 0;
  const wpm = showLive ? liveTelemetry.liveWpm : savedSnapshot?.estimatedWpm ?? 0;
  const wpmInfo = getWpmComment(wpm);

  const intonationLabel = showLive
    ? liveTelemetry.intonationLabel
    : savedSnapshot?.intonationLabel || '';

  const intonationStatus: IntonationStatus = showLive
    ? liveTelemetry.intonationStatus
    : intonationLabel.includes('tốt')
    ? 'expressive'
    : intonationLabel.includes('Monotone')
    ? 'monotone'
    : intonationLabel.includes('Ngập ngừng')
    ? 'pause_warning'
    : 'waiting';

  if (!showLive && !savedSnapshot) return null;

  const svgWidth = 320;
  const svgHeight = 76;
  const pitchPolylines = buildPitchSegments(pitches, svgWidth, svgHeight);
  const barCount = Math.max(energies.length, 1);
  const barWidth = svgWidth / 64;

  const heardFinal = showLive ? liveTelemetry.liveFinalText : savedSnapshot?.heardTranscript || '';
  const heardInterim = showLive ? liveTelemetry.liveInterimText : '';

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/40 p-3.5 space-y-3">
      {/* Metrics Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
          <AudioLines className="w-4 h-4 text-indigo-500" />
          <span>{showLive ? 'Cao độ & Nhịp nói trực tiếp' : 'Biểu đồ Cao độ & Nhịp nói'}</span>
        </div>

        {intonationLabel && (
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadgeClasses(
              intonationStatus
            )}`}
          >
            {intonationLabel}
          </span>
        )}
      </div>

      {/* Pitch & Energy SVG Visualizer */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-2.5 space-y-2">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-20 overflow-visible"
          preserveAspectRatio="none"
        >
          {/* Midline reference */}
          <line
            x1="0"
            y1={svgHeight / 2}
            x2={svgWidth}
            y2={svgHeight / 2}
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeDasharray="4 4"
            strokeWidth="1"
          />

          {/* Rhythm Energy Bars */}
          {energies.map((e, idx) => {
            const h = Math.max(2, e * (svgHeight - 10));
            const x =
              energies.length < 64
                ? idx * barWidth
                : (idx / Math.max(1, barCount - 1)) * (svgWidth - barWidth);
            return (
              <rect
                key={idx}
                x={x}
                y={svgHeight - h}
                width={Math.max(2, barWidth - 1.5)}
                height={h}
                rx="1.5"
                className={
                  e > 0.14
                    ? 'fill-indigo-400/35 dark:fill-indigo-500/35'
                    : 'fill-slate-200 dark:fill-slate-800'
                }
              />
            );
          })}

          {/* Pitch Contour Lines */}
          {pitchPolylines.map((pts, idx) => (
            <polyline
              key={idx}
              fill="none"
              stroke="currentColor"
              className="text-emerald-500 dark:text-emerald-400"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={pts}
            />
          ))}
        </svg>

        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800 text-[11px]">
          <div>
            <span className="text-slate-400 block">Cao độ (Pitch)</span>
            <span className="font-bold text-slate-800 dark:text-slate-100">
              {avgPitch ? `${avgPitch} Hz` : '—'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">Biên độ ngữ điệu</span>
            <span className="font-bold text-slate-800 dark:text-slate-100">
              {semitones > 0 ? `±${semitones} st` : '—'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">Nhịp nói</span>
            <span className={`font-bold ${wpmInfo.colorClass}`}>{wpmInfo.label}</span>
          </div>
        </div>
      </div>

      {/* Live Heard Transcript Box */}
      {!compact && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <Ear className="w-3.5 h-3.5 text-emerald-500" />
              {showLive ? 'Máy đang nghe được bạn nói:' : 'Những gì máy nghe được lúc bạn nói:'}
            </span>
            {showLive && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                <Activity className="w-3 h-3 animate-pulse" />
                Live EN
              </span>
            )}
          </div>

          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs leading-relaxed min-h-[56px] max-h-32 overflow-y-auto text-slate-800 dark:text-slate-100">
            {heardFinal || heardInterim ? (
              <>
                <span>{heardFinal}</span>
                {heardInterim && (
                  <span className="text-indigo-500 dark:text-indigo-400 italic">
                    {heardFinal ? ' ' : ''}
                    {heardInterim}
                  </span>
                )}
              </>
            ) : showLive ? (
              <span className="text-slate-400 italic">
                {liveTelemetry.speechRecognitionSupported
                  ? 'Hãy bắt đầu nói tiếng Anh... chữ sẽ hiện ra ngay tại đây.'
                  : 'Trình duyệt này không hỗ trợ nhận diện chữ trực tiếp (Live STT). Âm thanh vẫn đang được ghi đầy đủ để Gemini chép nguyên văn sau khi bấm Dừng.'}
              </span>
            ) : (
              <span className="text-slate-400 italic">
                Không có transcript trực tiếp từ trình duyệt — hãy bấm "Chấm điểm chuẩn AL (Gemini)" để nghe & chép nguyên văn chính xác từ file thu âm.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
