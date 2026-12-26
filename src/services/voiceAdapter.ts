import {
  isSpeechRecognitionSupported,
  speakEnglish,
  startEnglishRecognition,
} from '../utils/speech';

export interface VoiceSpeakOptions {
  slow?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

export interface IVoiceAdapter {
  readonly providerName: string;
  speak: (text: string, options?: VoiceSpeakOptions) => Promise<void>;
  isRecognitionSupported: () => boolean;
  startListening: (
    onResult: (transcript: string) => void,
    onError: (err: string) => void,
    onEnd: () => void,
    onInterim?: (interim: string) => void
  ) => () => void;
}

/**
 * Default zero-cost voice adapter using browser Web Speech API (TTS + SpeechRecognition).
 */
export class BrowserVoiceAdapter implements IVoiceAdapter {
  public readonly providerName = 'Browser Web Speech (Free)';

  public async speak(text: string, options?: VoiceSpeakOptions): Promise<void> {
    speakEnglish(text, Boolean(options?.slow), {
      onStart: options?.onStart,
      onEnd: options?.onEnd,
      onError: options?.onError,
    });
  }

  public isRecognitionSupported(): boolean {
    return isSpeechRecognitionSupported();
  }

  public startListening(
    onResult: (transcript: string) => void,
    onError: (err: string) => void,
    onEnd: () => void,
    onInterim?: (interim: string) => void
  ): () => void {
    return startEnglishRecognition(onResult, onError, onEnd, onInterim);
  }
}

/**
 * Swappable Cloud Voice Adapter:
 * - Hooks into `/api/voice-tts` (e.g. ElevenLabs) and `/api/voice-stt` (e.g. Sarvam AI Hinglish STT)
 * - Gracefully falls back to BrowserVoiceAdapter when server keys are not configured.
 */
export class CloudVoiceAdapter implements IVoiceAdapter {
  public readonly providerName = 'Cloud Voice (Sarvam/ElevenLabs + Browser Fallback)';
  private fallback = new BrowserVoiceAdapter();

  public async speak(text: string, options?: VoiceSpeakOptions): Promise<void> {
    try {
      const res = await fetch('/api/voice-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, slow: Boolean(options?.slow) }),
      });
      if (!res.ok) throw new Error('TTS endpoint unavailable');
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('audio/')) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        options?.onStart?.();
        audio.onended = () => {
          URL.revokeObjectURL(url);
          options?.onEnd?.();
        };
        audio.onerror = () => {
          URL.revokeObjectURL(url);
          this.fallback.speak(text, options);
        };
        await audio.play();
        return;
      }
    } catch {
      // Fallback to zero-cost browser TTS
    }
    await this.fallback.speak(text, options);
  }

  public isRecognitionSupported(): boolean {
    return this.fallback.isRecognitionSupported();
  }

  public startListening(
    onResult: (transcript: string) => void,
    onError: (err: string) => void,
    onEnd: () => void,
    onInterim?: (interim: string) => void
  ): () => void {
    // Uses browser SpeechRecognition by default; can be swapped to MediaRecorder -> /api/voice-stt
    return this.fallback.startListening(onResult, onError, onEnd, onInterim);
  }
}

let activeVoiceAdapter: IVoiceAdapter = new BrowserVoiceAdapter();

export function getVoiceAdapter(): IVoiceAdapter {
  return activeVoiceAdapter;
}

export function setVoiceAdapter(adapter: IVoiceAdapter): void {
  activeVoiceAdapter = adapter;
}
