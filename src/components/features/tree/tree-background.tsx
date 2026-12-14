'use client';

import { SmritiWordmark } from '@/components/brand/smriti-wordmark';

interface TreeBackgroundProps {
  treeName?: string;
}

export function TreeBackground({ treeName }: TreeBackgroundProps) {
  const headingText = treeName?.trim() || 'Our Family Tree';

  return (
    <>
      {/* Subtle handwritten block-letter archive heading (desktop/tablet) */}
      <div
        className="tree-watermark hidden md:flex flex-col items-start absolute top-28 left-7 z-0 pointer-events-none select-none max-w-[240px] print:hidden"
        aria-hidden="true"
      >
        <span className="font-hand text-xl lg:text-2xl uppercase tracking-[0.09em] leading-[1.12] text-foreground/65 -rotate-[1.5deg]">
          {headingText}
        </span>
        <svg
          viewBox="0 0 180 10"
          fill="none"
          className="w-36 h-2.5 mt-1 text-[var(--color-sketch-stroke)] opacity-45 -rotate-[1.5deg]"
        >
          <path
            d="M 2 4.5 C 52 2.2, 118 5.8, 176 3.0"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M 10 7.6 C 62 6.0, 116 8.2, 162 6.4"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      </div>

      {/* Subtle centered Devanagari wordmark watermark */}
      <div
        className="tree-watermark absolute inset-0 pointer-events-none flex items-center justify-center z-[-1] opacity-[0.035] dark:opacity-[0.045] select-none print:hidden"
        aria-hidden="true"
      >
        <SmritiWordmark size="watermark" />
      </div>
    </>
  );
}
