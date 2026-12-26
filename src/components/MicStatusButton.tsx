import React, { useEffect, useState } from 'react';
import { Loader2, Mic, MicOff, Volume2 } from 'lucide-react';

export type MicButtonState =
  | 'idle'
  | 'requesting'
  | 'listening'
  | 'processing'
  | 'speaking'
  | 'error';

interface MicStatusButtonProps {
  state: MicButtonState;
  /** 5 normalized equalizer levels (0..1) from useAudioLevel() */
  levels?: number[];
  errorMessage?: string | null;
  hasTranscriptActivity?: boolean;
  disabled?: boolean;
  compact?: boolean;
  onToggle: () => void;
  onFocusFallbackInput?: () => void;
}

export const MicStatusButton: React.FC<MicStatusButtonProps> = ({
  state,
  levels = [0.2, 0.35, 0.5, 0.35, 0.2],
  errorMessage,
  hasTranscriptActivity = false,
  disabled = false,
  compact = false,
  onToggle,
  onFocusFallbackInput,
}) => {
  const [silenceNudge, setSilenceNudge] = useState(false);
  const hasAudioActivity = hasTranscriptActivity || levels.some((l) => l > 0.32);

  // 4-second silence nudge while listening (resets on audio activity or stop)
  useEffect(() => {
    if (state !== 'listening' || hasAudioActivity) {
      const resetTimer = setTimeout(() => setSilenceNudge(false), 0);
      return () => clearTimeout(resetTimer);
    }
    const timer = setTimeout(() => {
      setSilenceNudge(true);
    }, 4000);
    return () => clearTimeout(timer);
  }, [state, hasAudioActivity]);

  const isListening = state === 'listening';
  const isRequesting = state === 'requesting';
  const isProcessing = state === 'processing';
  const isSpeaking = state === 'speaking';
  const isError = state === 'error';

  const buttonClasses = isListening
    ? 'bg-rose-500 text-white shadow-[0_3px_0_0_#be123c] ring-4 ring-rose-200 animate-pulse'
    : isRequesting || isProcessing
      ? 'bg-amber-100 text-amber-700 border-2 border-amber-300'
      : isSpeaking
        ? 'bg-sky-100 text-sky-700 border-2 border-sky-300'
        : isError
          ? 'bg-rose-50 text-rose-600 border-2 border-rose-300 hover:bg-rose-100'
          : 'bg-slate-100 text-slate-600 hover:bg-slate-200';

  const titleByState: Record<MicButtonState, string> = {
    idle: 'बोलने के लिए दबाएँ (Tap to speak)',
    requesting: 'माइक की अनुमति ली जा रही है...',
    listening: 'सुन रहा हूँ... रोकने के लिए दबाएँ',
    processing: 'जाँच हो रही है...',
    speaking: 'कोच बोल रहा है...',
    error: 'माइक त्रुटि — दोबारा प्रयास करें या टाइप करें',
  };

  return (
    <div className="inline-flex flex-col items-start gap-1.5">
      <div className="inline-flex items-center gap-2">
        <button
          type="button"
          onClick={onToggle}
          disabled={disabled || isProcessing || isRequesting}
          title={titleByState[state]}
          aria-label={titleByState[state]}
          className={`relative rounded-xl font-black transition cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2 ${
            compact ? 'p-3' : 'px-4 py-3 text-sm'
          } ${buttonClasses}`}
        >
          {isRequesting || isProcessing ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : isListening ? (
            <MicOff className="w-5 h-5" />
          ) : isSpeaking ? (
            <Volume2 className="w-5 h-5 animate-pulse" />
          ) : (
            <Mic className="w-5 h-5" />
          )}

          {!compact && (
            <span>
              {isListening
                ? 'सुन रहा हूँ...'
                : isRequesting
                  ? 'माइक खुल रहा है...'
                  : isProcessing
                    ? 'सोच रहा हूँ...'
                    : isSpeaking
                      ? 'बोल रहा है...'
                      : isError
                        ? 'पुनः प्रयास'
                        : 'बोलें (Speak)'}
            </span>
          )}

          {/* 5-bar live equalizer inside button when listening */}
          {isListening && (
            <span className="inline-flex items-end gap-0.5 h-4 ml-0.5" aria-hidden="true">
              {levels.slice(0, 5).map((lvl, idx) => (
                <span
                  key={idx}
                  className="w-1 rounded-full bg-white transition-all duration-75"
                  style={{ height: `${Math.round(Math.max(0.2, Math.min(1, lvl)) * 16)}px` }}
                />
              ))}
            </span>
          )}
        </button>
      </div>

      {/* 4-second silence nudge */}
      {isListening && silenceNudge && (
        <p className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">
          आवाज़ स्पष्ट नहीं मिली — कृपया माइक के पास बोलें या नीचे टाइप करें (Speak closer or type below).
        </p>
      )}

      {/* Error hint + typed fallback */}
      {isError && (
        <div className="text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
          <span>
            {errorMessage ||
              'माइक उपलब्ध नहीं है — ब्राउज़र सेटिंग में Mic अनुमति दें या टाइप करें। (Allow mic or type below.)'}
          </span>
          {onFocusFallbackInput && (
            <button
              type="button"
              onClick={onFocusFallbackInput}
              className="underline text-rose-800 font-black shrink-0 cursor-pointer"
            >
              टाइप करें
            </button>
          )}
        </div>
      )}
    </div>
  );
};
