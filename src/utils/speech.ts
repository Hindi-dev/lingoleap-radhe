// Web Speech API utilities for English pronunciation (TTS) and speaking exercises
import type { EnglishAccent } from '../types/bhashasetu';

let currentAccent: EnglishAccent = 'en-IN';
let activeUtterance: SpeechSynthesisUtterance | null = null;
let speakTimer: ReturnType<typeof setTimeout> | null = null;

export function setSpeechAccent(accent: EnglishAccent): void {
  currentAccent = accent;
}

export function getSpeechAccent(): EnglishAccent {
  return currentAccent;
}

// Pre-warm voices list on browsers where getVoices() loads asynchronously
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    window.speechSynthesis.getVoices();
  });
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakEnglish(
  text: string,
  slow: boolean = false,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (reason: string) => void;
  }
): void {
  if (!isSpeechSynthesisSupported()) {
    callbacks?.onError?.('Text-to-speech is not supported in this browser.');
    callbacks?.onEnd?.();
    return;
  }

  const synth = window.speechSynthesis;

  if (speakTimer) {
    clearTimeout(speakTimer);
    speakTimer = null;
  }

  const doSpeak = () => {
    // Chrome/Android bug: speechSynthesis can get stuck in paused state
    if (synth.paused) {
      synth.resume();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    activeUtterance = utterance; // Prevent premature garbage collection in Chrome
    utterance.lang = currentAccent;
    utterance.rate = slow ? 0.65 : 0.95;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    const voices = synth.getVoices();
    const targetLower = currentAccent.toLowerCase();
    const preferred =
      voices.find(
        (v) =>
          v.lang.toLowerCase() === targetLower &&
          (v.name.includes('Natural') || v.name.includes('Google'))
      ) ||
      voices.find((v) => v.lang.toLowerCase() === targetLower) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(targetLower)) ||
      voices.find((v) => v.lang.startsWith('en'));

    if (preferred) {
      utterance.voice = preferred;
    }

    utterance.onstart = () => {
      callbacks?.onStart?.();
    };

    utterance.onend = () => {
      if (activeUtterance === utterance) activeUtterance = null;
      callbacks?.onEnd?.();
    };

    utterance.onerror = (e) => {
      if (activeUtterance === utterance) activeUtterance = null;
      // 'interrupted' / 'canceled' happens when user taps again quickly; not a real failure
      if (e.error !== 'interrupted' && e.error !== 'canceled') {
        callbacks?.onError?.(e.error || 'Could not play audio');
      }
      callbacks?.onEnd?.();
    };

    try {
      synth.speak(utterance);
    } catch {
      callbacks?.onError?.('Audio playback failed.');
      callbacks?.onEnd?.();
    }
  };

  // Calling cancel() and speak() in the same tick causes Chrome/Android to drop the new utterance
  if (synth.speaking || synth.pending) {
    synth.cancel();
    speakTimer = setTimeout(doSpeak, 60);
  } else {
    doSpeak();
  }
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
  );
}

interface SpeechRecognitionEventLike {
  resultIndex?: number;
  results: {
    length: number;
    [index: number]: {
      isFinal?: boolean;
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function startEnglishRecognition(
  onResult: (transcript: string) => void,
  onError: (err: string) => void,
  onEnd: () => void,
  onInterim?: (interim: string) => void
): () => void {
  const Ctor =
    (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
    (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
      .webkitSpeechRecognition;

  if (!Ctor) {
    onError('इस ब्राउज़र में स्पीच पहचान उपलब्ध नहीं है (Speech recognition unsupported).');
    onEnd();
    return () => {};
  }

  // Stop any ongoing TTS playback before opening the mic
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }

  const recognition = new Ctor();
  recognition.lang = currentAccent;
  recognition.interimResults = Boolean(onInterim);
  recognition.maxAlternatives = 1;

  let gotResult = false;
  let gotError = false;
  let manualStop = false;
  let latestTranscript = '';

  recognition.onresult = (event) => {
    let finalText = '';
    let interimText = '';

    const len = event.results?.length ?? 0;
    for (let i = 0; i < len; i++) {
      const res = event.results[i];
      const text = res?.[0]?.transcript || '';
      if (res?.isFinal) {
        finalText += text + ' ';
      } else {
        interimText += text + ' ';
      }
    }

    const combined = (finalText + interimText).trim();
    if (combined) {
      latestTranscript = combined;
      onInterim?.(combined);
    }

    // Only emit final result once all segments are finalized or when interimResults is off
    const trimmedFinal = finalText.trim();
    if (trimmedFinal && !interimText.trim()) {
      gotResult = true;
      onResult(trimmedFinal);
    }
  };

  recognition.onerror = (event) => {
    if (manualStop && event.error === 'aborted') {
      return;
    }
    gotError = true;
    const errCode = event.error || 'Recognition error';
    const friendly =
      errCode === 'not-allowed' || errCode === 'service-not-allowed'
        ? 'माइक की अनुमति बंद है — ब्राउज़र सेटिंग में Mic Allow करें। (Mic permission denied.)'
        : errCode === 'audio-capture'
          ? 'माइक्रोफ़ोन नहीं मिला या किसी अन्य ऐप में व्यस्त है। (No mic / busy.)'
          : errCode === 'no-speech'
            ? 'कोई आवाज़ नहीं सुनी गई — कृपया दोबारा बोलें। (No speech detected.)'
            : errCode === 'network'
              ? 'नेटवर्क समस्या के कारण आवाज़ पहचान विफल रही। (Network error.)'
              : errCode;
    onError(friendly);
  };

  recognition.onend = () => {
    if (!gotResult && !gotError) {
      if (latestTranscript.trim()) {
        gotResult = true;
        onResult(latestTranscript.trim());
      } else {
        onError('कोई आवाज़ नहीं सुनी गई — कृपया स्पष्ट बोलें या टाइप करें। (No speech detected.)');
      }
    }
    onEnd();
  };

  try {
    recognition.start();
  } catch {
    gotError = true;
    onError('माइक शुरू नहीं हो सका — कृपया दोबारा टैप करें। (Could not start microphone.)');
    onEnd();
  }

  return () => {
    manualStop = true;
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}

export function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .replace(/[.,!?;:'"’‘“”\-—]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
