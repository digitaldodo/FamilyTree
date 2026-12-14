'use client';

import { SmritiWordmark } from '@/components/brand/smriti-wordmark';

interface TreeBackgroundProps {
  treeName?: string;
}

export function TreeBackground({ treeName }: TreeBackgroundProps) {
  const rawHeading = treeName?.trim() || '';
  const headingLines =
    rawHeading && rawHeading.toLowerCase() !== 'family tree'
      ? [rawHeading.toUpperCase(), 'FAMILY TREE']
      : ['OUR', 'FAMILY', 'TREE'];

  return (
    <>
      {/* Subtle handwritten block-letter archive heading (desktop/tablet) */}
      <div
        className="tree-watermark hidden md:flex flex-col items-start absolute top-24 left-6 z-0 pointer-events-none select-none max-w-[180px] print:hidden -rotate-[4deg]"
        aria-hidden="true"
      >
        <div className="flex flex-col items-start font-hand uppercase tracking-[0.06em] leading-[1.06] text-foreground/72">
          {headingLines.map((line, i) => (
            <span
              key={line + i}
              className={
                i === 0
                  ? 'text-base lg:text-lg ml-1'
                  : i === 1
                    ? 'text-lg lg:text-xl'
                    : 'text-lg lg:text-xl ml-2'
              }
            >
              {line}
            </span>
          ))}
        </div>
        <svg
          viewBox="0 0 180 12"
          fill="none"
          className="w-36 h-3 mt-1 text-[var(--color-sketch-stroke)] opacity-55"
        >
          <path
            d="M 3 5.2 C 52 2.4, 118 6.4, 176 3.2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M 14 8.6 C 64 6.6, 118 9.2, 162 6.8"
            stroke="currentColor"
            strokeWidth="1.0"
            strokeLinecap="round"
            opacity="0.72"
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
