import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * Rich graphite cross-hatching & charcoal shading around portrait frames,
 * reminiscent of pencil shading around an archival photograph on paper.
 */
export function PencilCrossHatch({
  idSuffix,
  className,
}: {
  idSuffix: string;
  className?: string;
}) {
  const patternId = `pencil-hatch-${idSuffix}`;
  const maskId = `pencil-hatch-mask-${idSuffix}`;

  return (
    <svg
      aria-hidden="true"
      className={cn(
        'absolute inset-0 w-full h-full pointer-events-none',
        className
      )}
    >
      <defs>
        <pattern
          id={patternId}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(26)"
        >
          <path
            d="M 0 2.2 L 8 2.2 M 0 6.1 L 8 6.1"
            stroke="var(--color-sketch-hatch)"
            strokeWidth="0.95"
          />
          <path
            d="M 2.4 0 L 2.4 8 M 6.2 0 L 6.2 8"
            stroke="var(--color-sketch-hatch)"
            strokeWidth="0.65"
            opacity="0.72"
          />
        </pattern>
        <radialGradient id={maskId} cx="50%" cy="50%" r="54%">
          <stop offset="46%" stopColor="white" stopOpacity="1" />
          <stop offset="78%" stopColor="white" stopOpacity="0.82" />
          <stop offset="100%" stopColor="white" stopOpacity="0.08" />
        </radialGradient>
        <mask id={`${maskId}-alpha`}>
          <rect width="100%" height="100%" fill={`url(#${maskId})`} />
        </mask>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill={`url(#${patternId})`}
        mask={`url(#${maskId}-alpha)`}
        rx="4"
      />
    </svg>
  );
}

const FRAME_VARIANTS = [
  {
    primary:
      'M 3 11.5 C 52 8.2, 118 11.8, 173 9.2 M 167.2 4.5 C 169.4 54, 165.6 112, 167.8 168.5 M 172.5 162.2 C 122 164.8, 56 161.4, 4.5 163.6 M 9.6 168.5 C 7.9 114, 10.6 58, 8.8 5.2',
    secondary:
      'M 6.5 13 C 62 14.2, 114 9.5, 169.5 11.6 M 164.8 7.5 C 163.2 60, 167.6 108, 165.4 165.8 M 169.5 160.2 C 114 159.0, 62 163.8, 7.2 161.4 M 11.8 166.2 C 13.0 110, 9.5 60, 11.4 8.0',
    whisper:
      'M 12 7.8 C 68 6.8, 130 8.5, 175 7.4 M 170 10 C 171.2 62, 168.8 116, 170.4 164 M 5.5 165.8 C 58 166.8, 118 164.2, 168 165.4',
  },
  {
    primary:
      'M 4.5 9.2 C 58 11.4, 122 7.9, 172 10.6 M 166.5 5.2 C 168.2 58, 169.6 114, 166.8 167.2 M 172.2 163.4 C 118 161.2, 54 165.0, 4.2 162.2 M 8.8 167.4 C 10.2 110, 7.6 54, 9.8 4.8',
    secondary:
      'M 7.2 11.6 C 54 9.2, 124 12.6, 169 12.8 M 164.5 8.0 C 166.2 64, 164.0 118, 164.8 164.5 M 168.8 161.2 C 112 162.8, 60 159.4, 7.0 163.6 M 11.2 164.8 C 9.8 106, 12.2 58, 10.8 7.6',
    whisper:
      'M 10 13.6 C 64 12.2, 122 14.0, 174 12.4 M 6.4 6.8 C 7.6 58, 6.0 114, 7.4 162',
  },
  {
    primary:
      'M 3.8 10.6 C 60 9.0, 114 12.2, 173.4 9.6 M 168.0 4.2 C 166.2 56, 169.2 118, 167.2 168.0 M 171.8 162.8 C 120 164.2, 58 160.8, 3.8 163.0 M 10.2 168.2 C 8.4 116, 10.8 54, 8.6 5.6',
    secondary:
      'M 6.0 12.2 C 58 13.6, 118 9.8, 170.2 11.4 M 165.4 7.2 C 167.0 62, 164.8 112, 165.0 165.2 M 170.0 160.4 C 116 158.8, 56 163.2, 6.8 160.8 M 12.0 165.4 C 10.8 108, 12.4 58, 11.2 8.4',
    whisper:
      'M 14 8.2 C 74 7.2, 126 9.2, 171 7.8 M 169 12 C 170.4 66, 168.0 114, 169.6 163',
  },
];

/**
 * Rough triple-stroke hand-drawn pencil frame with organic corner overshoots.
 * Contains zero masking tape, leaves, or ornate borders.
 */
export function PencilSketchFrame({
  isSelected = false,
  variant = 0,
  className,
}: {
  isSelected?: boolean;
  variant?: number;
  className?: string;
}) {
  const frame = FRAME_VARIANTS[Math.abs(variant) % FRAME_VARIANTS.length];

  return (
    <svg
      viewBox="0 0 178 174"
      fill="none"
      aria-hidden="true"
      className={cn(
        'absolute inset-0 w-full h-full pointer-events-none overflow-visible transition-colors duration-200',
        isSelected
          ? 'text-[var(--color-tree-connector-active)]'
          : 'text-[var(--color-sketch-stroke)]',
        className
      )}
    >
      {/* Primary rough graphite frame with corner overshoots */}
      <path
        d={frame.primary}
        stroke="currentColor"
        strokeWidth={isSelected ? '1.95' : '1.45'}
        strokeLinecap="round"
        strokeOpacity={isSelected ? '0.96' : '0.84'}
      />
      {/* Secondary sketch contour */}
      <path
        d={frame.secondary}
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeOpacity={isSelected ? '0.58' : '0.42'}
      />
      {/* Delicate outer pencil grain trace */}
      <path
        d={frame.whisper}
        stroke="currentColor"
        strokeWidth="0.65"
        strokeLinecap="round"
        strokeOpacity={isSelected ? '0.35' : '0.24'}
      />
    </svg>
  );
}

/**
 * Two interlocking hand-drawn graphite/bronze rings representing marriage.
 */
export function InterlockingRings({
  isSelected = false,
  className,
}: {
  isSelected?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 44 26"
      fill="none"
      aria-hidden="true"
      className={cn('w-9 h-5 overflow-visible', className)}
    >
      {/* Left ring */}
      <path
        d="M 15.2 4.6 C 20.6 4.4, 24.4 8.0, 24.2 13.1 C 24.0 18.2, 19.7 21.8, 14.7 21.6 C 9.4 21.4, 5.6 17.6, 5.9 12.6 C 6.2 7.6, 10.1 4.7, 15.2 4.6 Z"
        stroke="currentColor"
        strokeWidth={isSelected ? '1.9' : '1.6'}
        strokeLinecap="round"
      />
      <path
        d="M 14.8 5.2 C 19.8 5.1, 23.4 8.5, 23.2 13.0"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Right ring */}
      <path
        d="M 28.9 4.5 C 34.3 4.7, 38.2 8.4, 38.0 13.4 C 37.8 18.4, 33.4 21.7, 28.4 21.5 C 23.1 21.3, 19.6 17.5, 19.8 12.6 C 20.0 7.7, 23.7 4.3, 28.9 4.5 Z"
        stroke="currentColor"
        strokeWidth={isSelected ? '1.9' : '1.6'}
        strokeLinecap="round"
      />
      <path
        d="M 29.2 20.9 C 33.8 20.8, 37.2 17.6, 37.2 13.2"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}

/**
 * Restrained hand-drawn underline beneath card captions or section headings.
 */
export function HandDrawnUnderline({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 6"
      fill="none"
      aria-hidden="true"
      className={cn('w-24 h-1.5 text-[var(--color-sketch-stroke)] opacity-55', className)}
    >
      <path
        d="M 2 3.5 C 32 1.8, 74 4.6, 118 2.6"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Small organic graphite junction knot where parent lines branch to children.
 */
export function GraphiteJunctionDot({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={cn('w-3 h-3 text-[var(--color-tree-junction)]', className)}
    >
      <path
        d="M 7.1 2.4 C 9.8 2.2, 11.7 4.4, 11.5 7.1 C 11.3 9.9, 9.2 11.6, 6.8 11.5 C 4.2 11.4, 2.4 9.5, 2.5 6.9 C 2.6 4.2, 4.5 2.6, 7.1 2.4 Z"
        fill="currentColor"
        fillOpacity="0.88"
        stroke="currentColor"
        strokeWidth="0.9"
      />
    </svg>
  );
}
