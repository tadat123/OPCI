export interface FrameAudioAnalysis {
  rms: number;
  energy: number;
  pitchHz: number | null;
}

export type IntonationStatus = 'waiting' | 'pause_warning' | 'monotone' | 'expressive';

export interface IntonationMetrics {
  status: IntonationStatus;
  label: string;
  rangeSemitones: number;
  avgPitchHz: number | null;
}

export function analyzeAudioFrame(buffer: Float32Array, sampleRate: number): FrameAudioAnalysis {
  const n = buffer.length;
  let sumSq = 0;
  for (let i = 0; i < n; i++) {
    const v = buffer[i];
    sumSq += v * v;
  }
  const rms = Math.sqrt(sumSq / n);
  const energy = Math.min(1, rms * 7);

  if (rms < 0.012) {
    return { rms, energy: 0, pitchHz: null };
  }

  // Human speaking F0 range: 75 Hz .. 400 Hz
  const minLag = Math.max(2, Math.floor(sampleRate / 400));
  const maxLag = Math.min(n - 2, Math.ceil(sampleRate / 75));

  // Compute lag-0 energy for normalized correlation
  let r0 = 0;
  for (let i = 0; i < n - maxLag; i++) {
    r0 += buffer[i] * buffer[i];
  }
  if (r0 <= 1e-8) {
    return { rms, energy, pitchHz: null };
  }

  // Wait for autocorrelation to dip below zero first so we skip the main lag-0 lobe
  let passedZero = false;
  let bestCorr = 0;
  let bestLag = -1;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let sum = 0;
    let lagEnergy = 0;
    const limit = n - lag;
    for (let i = 0; i < limit; i++) {
      sum += buffer[i] * buffer[i + lag];
      lagEnergy += buffer[i + lag] * buffer[i + lag];
    }
    const denom = Math.sqrt(r0 * lagEnergy);
    const corr = denom > 1e-8 ? sum / denom : 0;

    if (!passedZero) {
      if (corr <= 0.1) passedZero = true;
      continue;
    }

    if (corr > bestCorr) {
      bestCorr = corr;
      bestLag = lag;
    }
  }

  if (bestLag === -1 || bestCorr < 0.55) {
    return { rms, energy, pitchHz: null };
  }

  const pitchHz = Math.round(sampleRate / bestLag);
  if (pitchHz < 75 || pitchHz > 400) {
    return { rms, energy, pitchHz: null };
  }

  return { rms, energy, pitchHz };
}

export function medianOfThree(values: number[]): number {
  if (values.length === 0) return 0;
  if (values.length === 1) return values[0];
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

export function computeIntonationMetrics(
  voicedPitches: number[],
  pauseDurationMs: number,
  hasSpoken: boolean
): IntonationMetrics {
  if (!hasSpoken || voicedPitches.length < 4) {
    return {
      status: 'waiting',
      label: 'Đang chờ giọng nói...',
      rangeSemitones: 0,
      avgPitchHz: null,
    };
  }

  const meanHz = voicedPitches.reduce((acc, v) => acc + v, 0) / voicedPitches.length;
  const semitoneDiffs = voicedPitches.map((hz) => 12 * Math.log2(hz / meanHz));
  const variance =
    semitoneDiffs.reduce((acc, st) => acc + st * st, 0) / semitoneDiffs.length;
  const stdSemitones = Math.sqrt(variance);
  const roundedRange = Number((stdSemitones * 2).toFixed(1));
  const avgPitchHz = Math.round(meanHz);

  if (pauseDurationMs > 2500) {
    return {
      status: 'pause_warning',
      label: `Ngập ngừng > ${(pauseDurationMs / 1000).toFixed(1)}s ⚠️`,
      rangeSemitones: roundedRange,
      avgPitchHz,
    };
  }

  if (stdSemitones < 1.35) {
    return {
      status: 'monotone',
      label: 'Đều đều (Monotone) ⚠️',
      rangeSemitones: roundedRange,
      avgPitchHz,
    };
  }

  return {
    status: 'expressive',
    label: 'Ngữ điệu lên xuống tốt ✅',
    rangeSemitones: roundedRange,
    avgPitchHz,
  };
}

export function downsampleCurve<T>(arr: T[], maxPoints = 64): T[] {
  if (arr.length <= maxPoints) return [...arr];
  const out: T[] = [];
  const step = arr.length / maxPoints;
  for (let i = 0; i < maxPoints; i++) {
    const idx = Math.min(arr.length - 1, Math.floor(i * step));
    out.push(arr[idx]);
  }
  return out;
}
