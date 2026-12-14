import { ReactNode } from 'react';
import Link from 'next/link';
import { SmritiWordmark } from '@/components/brand/smriti-wordmark';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <div className="archival-paper-canvas hidden md:flex flex-1 relative items-center justify-center overflow-hidden p-12 lg:p-24 border-r border-border">
        {/* Restrained archival album margin & ruled line watermark */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.09] dark:opacity-[0.07]"
          aria-hidden="true"
        >
          <div className="absolute top-0 bottom-0 left-12 w-px bg-[var(--color-brand-bronze)]" />
          <div className="absolute top-12 left-0 right-0 h-px bg-[var(--color-border)]" />
        </div>

        <div className="relative z-10 max-w-lg w-full">
          <Link
            href="/"
            aria-label="Smriti home"
            className="inline-block mb-12 rounded-md focus-ring"
          >
            <SmritiWordmark size="lg" showStroke showTransliteration />
          </Link>
          <div className="space-y-6">
            <h1 className="text-4xl lg:text-5xl font-serif font-semibold tracking-tight text-foreground leading-[1.15]">
              Every family has a story.
              <br />
              <span className="text-[var(--color-brand-bronze)] dark:text-[var(--color-brand-gold)] italic font-serif font-medium mt-2 block">
                Keep it alive across generations.
              </span>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed max-w-md">
              Preserve photographs, relationships, and memories in an archival family record built for generations to explore together.
            </p>
          </div>
        </div>
      </div>

      {/* Form Side */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-24 bg-card safe-area-top safe-area-bottom relative">
        <Link
          href="/"
          aria-label="Smriti home"
          className="md:hidden inline-flex items-center mb-10 w-fit rounded-md focus-ring"
        >
          <SmritiWordmark size="md" showStroke showTransliteration />
        </Link>
        <div className="w-full max-w-sm mx-auto">{children}</div>
      </div>
    </div>
  );
}
