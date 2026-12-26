import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseAudioLevelReturn {
  /** 5 normalized bar levels between 0.08 and 1.0 */
  levels: number[];
  /** Overall normalized RMS level between 0 and 1 */
  level: number;
  isActive: boolean;
  error: string | null;
  start: () => Promise<boolean>;
  stop: () => void;
}

const DEFAULT_LEVELS = [0.15, 0.25, 0.2, 0.25, 0.15];

/**
 * Captures real-time microphone audio levels via getUserMedia + Web Audio AnalyserNode.
 * Properly stops all MediaStream tracks and closes AudioContext on stop or unmount.
 */
export function useAudioLevel(): UseAudioLevelReturn {
  const [levels, setLevels] = useState<number[]>(DEFAULT_LEVELS);
  const [level, setLevel] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    setIsActive(false);
    setLevel(0);
    setLevels(DEFAULT_LEVELS);
  }, []);

  const start = useCallback(async (): Promise<boolean> => {
    stop();
    setError(null);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError('माइक इस ब्राउज़र में उपलब्ध नहीं है (Microphone API unavailable).');
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.75;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      setIsActive(true);

      const tick = () => {
        if (!streamRef.current) return;
        analyser.getByteFrequencyData(dataArray);

        const binCount = dataArray.length;
        const bands = 5;
        const bandSize = Math.max(1, Math.floor(binCount / bands));
        const nextLevels: number[] = [];
        let sum = 0;

        for (let b = 0; b < bands; b++) {
          let bandSum = 0;
          for (let j = 0; j < bandSize; j++) {
            const val = dataArray[b * bandSize + j] || 0;
            bandSum += val;
          }
          const avg = bandSum / (bandSize * 255);
          sum += avg;
          nextLevels.push(Math.max(0.12, Math.min(1, avg * 2.4)));
        }

        setLevels(nextLevels);
        setLevel(Math.min(1, (sum / bands) * 2.2));
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
      return true;
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'माइक की अनुमति अस्वीकार की गई (Microphone permission denied).'
          : 'माइक शुरू नहीं हो सका (Could not access microphone).';
      setError(msg);
      stop();
      return false;
    }
  }, [stop]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return { levels, level, isActive, error, start, stop };
}
