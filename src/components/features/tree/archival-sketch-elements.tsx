import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * Subtle graphite cross-hatching background behind portrait frames,
 * reminiscent of pencil shading on archival paper without obscuring faces.
 */
export function PencilCrossHatch({
  idSuffix,
  className,
}: {
  idSuffix: string;
  className?: string;
}) {
  const patternId = `pencil-hatch-${idSuffix}`;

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
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(28)"
        >
          <path
            d="M 0 3 L 10 3 M 0 8 L 10 8"
            stroke="var(--color-sketch-hatch)"
            strokeWidth="0.7"
          />
          <path
            d="M 3 0 L 3 10"
            stroke="var(--color-sketch-hatch)"
            strokeWidth="0.45"
            opacity="0.7"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} rx="2" />
    </svg>
  );
}

/**
 * Rough double-stroke hand-drawn pencil frame with subtle corner overshoots.
 * Contains zero masking tape, leaves, or ornate borders.
 */
export function PencilSketchFrame({
  isSelected = false,
  className,
}: {
  isSelected?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 156 146"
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
      {/* Primary rough pencil rectangle with natural corner overshoots */}
      <path
        d="M 5 9.5 C 46 7.8, 108 10.6, 151 8.8 M 147.2 5.5 C 148.6 46, 146.4 98, 147.8 140.5 M 151 136.5 C 106 138.2, 48 135.8, 5.5 137.4 M 9.2 140.8 C 7.9 96, 10.1 48, 8.6 5.2"
        stroke="currentColor"
        strokeWidth={isSelected ? '1.85' : '1.4'}
        strokeLinecap="round"
        strokeOpacity={isSelected ? '0.95' : '0.82'}
      />
      {/* Light secondary graphite pass for hand-drawn irregularity */}
      <path
        d="M 7.5 11 C 52 12.1, 102 8.7, 149 10.6 M 145.6 7.5 C 144.4 52, 147.5 94, 145.8 138.5 M 149 135 C 98 134, 54 138, 7.5 135.8 M 11 138.8 C 12.2 92, 9.2 52, 11 7.2"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeLinecap="round"
        strokeOpacity={isSelected ? '0.55' : '0.35'}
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
