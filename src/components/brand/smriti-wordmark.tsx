import * as React from 'react';
import { cn } from '@/lib/utils';

export type SmritiWordmarkSize = 'sm' | 'md' | 'lg' | 'watermark';

interface SmritiWordmarkProps {
  size?: SmritiWordmarkSize;
  showStroke?: boolean;
  showTransliteration?: boolean;
  className?: string;
  wordmarkClassName?: string;
}

const sizeClasses: Record<SmritiWordmarkSize, string> = {
  sm: 'text-[22px] sm:text-[24px] leading-[1.45] py-0.5',
  md: 'text-[28px] leading-[1.42] py-0.5',
  lg: 'text-[42px] md:text-[48px] leading-[1.38] py-1',
  watermark: 'text-[88px] sm:text-[124px] leading-[1.35] py-2',
};

/**
 * Typography-first Devanagari wordmark for Smriti (स्मृति).
 * Uses generous line-height and padding so vowel signs (ि, ृ) never clip.
 */
export function SmritiWordmark({
  size = 'sm',
  showStroke = false,
  showTransliteration = false,
  className,
  wordmarkClassName,
}: SmritiWordmarkProps) {
  return (
    <span
      className={cn('inline-flex flex-col items-start select-none', className)}
      aria-label="Smriti"
      title="Smriti"
    >
      <span
        lang="hi"
        className={cn(
          'font-devanagari font-semibold tracking-[0.01em] text-foreground inline-block',
          sizeClasses[size],
          wordmarkClassName
        )}
      >
        स्मृति
      </span>
      {showStroke && (
        <svg
          viewBox="0 0 120 8"
          fill="none"
          aria-hidden="true"
          className={cn(
            'text-[var(--color-brand-bronze)] dark:text-[var(--color-brand-gold)] opacity-75 -mt-1.5',
            size === 'lg' ? 'w-24 h-2' : size === 'md' ? 'w-16 h-1.5' : 'w-14 h-1.5'
          )}
        >
          <path
            d="M3 4.8 C 28 2.9, 64 5.4, 117 3.2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      )}
      {showTransliteration && (
        <span className="mt-1 text-[10px] font-sans font-semibold uppercase tracking-[0.26em] text-muted-foreground">
          Smriti
        </span>
      )}
    </span>
  );
}
