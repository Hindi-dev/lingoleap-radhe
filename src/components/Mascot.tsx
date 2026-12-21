import React from 'react';

export type MascotMood = 'happy' | 'cheering' | 'sad' | 'thinking';

interface MascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

export const Mascot: React.FC<MascotProps> = ({
  mood = 'happy',
  size = 64,
  className = '',
}) => {
  const bodyColor = mood === 'sad' ? '#78c800' : '#58cc02';
  const bellyColor = '#d7ffb8';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="LingoLeap mascot"
    >
      {/* Ear tufts */}
      <path d="M22 28 L16 12 L34 22 Z" fill="#46a302" />
      <path d="M78 28 L84 12 L66 22 Z" fill="#46a302" />

      {/* Main body */}
      <rect x="16" y="18" width="68" height="68" rx="34" fill={bodyColor} />
      {/* Belly */}
      <ellipse cx="50" cy="64" rx="22" ry="18" fill={bellyColor} />

      {/* Wings */}
      {mood === 'cheering' ? (
        <>
          <path d="M18 46 Q4 30 14 20 Q24 28 24 48 Z" fill="#46a302" />
          <path d="M82 46 Q96 30 86 20 Q76 28 76 48 Z" fill="#46a302" />
        </>
      ) : (
        <>
          <ellipse cx="15" cy="56" rx="7" ry="15" transform="rotate(12 15 56)" fill="#46a302" />
          <ellipse cx="85" cy="56" rx="7" ry="15" transform="rotate(-12 85 56)" fill="#46a302" />
        </>
      )}

      {/* Eyes background */}
      <circle cx="36" cy="42" r="13" fill="#ffffff" />
      <circle cx="64" cy="42" r="13" fill="#ffffff" />

      {/* Pupils */}
      {mood === 'sad' ? (
        <>
          <circle cx="37" cy="45" r="6" fill="#2b2b2b" />
          <circle cx="65" cy="45" r="6" fill="#2b2b2b" />
          <path d="M24 32 L44 37" stroke="#46a302" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M76 32 L56 37" stroke="#46a302" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : mood === 'thinking' ? (
        <>
          <circle cx="39" cy="39" r="6" fill="#2b2b2b" />
          <circle cx="67" cy="39" r="6" fill="#2b2b2b" />
          <circle cx="41" cy="37" r="2" fill="#ffffff" />
          <circle cx="69" cy="37" r="2" fill="#ffffff" />
        </>
      ) : (
        <>
          <circle cx="38" cy="42" r="6.5" fill="#2b2b2b" />
          <circle cx="62" cy="42" r="6.5" fill="#2b2b2b" />
          <circle cx="40" cy="39.5" r="2.2" fill="#ffffff" />
          <circle cx="64" cy="39.5" r="2.2" fill="#ffffff" />
        </>
      )}

      {/* Beak */}
      <path d="M44 49 L56 49 L50 58 Z" fill="#ffc800" stroke="#e5a500" strokeWidth="1.5" strokeLinejoin="round" />

      {/* Cheeks */}
      {mood === 'cheering' && (
        <>
          <circle cx="24" cy="52" r="4" fill="#ff9600" opacity="0.45" />
          <circle cx="76" cy="52" r="4" fill="#ff9600" opacity="0.45" />
        </>
      )}

      {/* Feet */}
      <ellipse cx="38" cy="87" rx="7" ry="4" fill="#ff9600" />
      <ellipse cx="62" cy="87" rx="7" ry="4" fill="#ff9600" />
    </svg>
  );
};
