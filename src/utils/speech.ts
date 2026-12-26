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
    onError('Speech recognition is not supported in this browser.');
    onEnd();
    return () => {};
  }

  const recognition = new Ctor();
  recognition.lang = currentAccent;
  recognition.interimResults = Boolean(onInterim);
  recognition.maxAlternatives = 1;

  let gotResult = false;
  let gotError = false;

  recognition.onresult = (event) => {
    const startIdx = event.resultIndex ?? 0;
    let finalText = '';
    let interimText = '';

    for (let i = startIdx; i < (event.results?.length ?? 1); i++) {
      const res = event.results[i];
      const text = res?.[0]?.transcript || '';
      if (res?.isFinal === false) {
        interimText += text;
      } else {
        finalText += text;
      }
    }

    if (interimText.trim()) {
      onInterim?.(interimText.trim());
    }
    if (finalText.trim()) {
      gotResult = true;
      onResult(finalText.trim());
    }
  };

  recognition.onerror = (event) => {
    gotError = true;
    onError(event.error || 'Recognition error');
  };

  recognition.onend = () => {
    if (!gotResult && !gotError) {
      onError('No speech detected. Please speak clearly and try again.');
    }
    onEnd();
  };

  try {
    recognition.start();
  } catch {
    gotError = true;
    onError('Could not start microphone');
    onEnd();
  }

  return () => {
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
