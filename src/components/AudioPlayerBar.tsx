import React, { useEffect, useState } from 'react';
import { Loader2, Volume2 } from 'lucide-react';
import { getAudioBlob } from '../services/audioDb';

interface AudioPlayerBarProps {
  audioKey: string;
  label?: string;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({ audioKey, label }) => {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
    setLoading(true);
    setAudioUrl(null);

    getAudioBlob(audioKey)
      .then((entry) => {
        if (!active) return;
        if (entry?.blob) {
          createdUrl = URL.createObjectURL(entry.blob);
          setAudioUrl(createdUrl);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [audioKey]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        <span>Đang tải bản ghi âm...</span>
      </div>
    );
  }

  if (!audioUrl) {
    return (
      <p className="text-xs text-slate-400 py-1">
        Không tìm thấy dữ liệu audio trong IndexedDB.
      </p>
    );
  }

  return (
    <div className="space-y-1">
      {label && (
        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
          <Volume2 className="w-3.5 h-3.5" />
          {label}
        </p>
      )}
      <audio controls src={audioUrl} className="w-full h-10 rounded-xl" preload="metadata" />
    </div>
  );
};
