import { Loader2 } from 'lucide-react';
import { SmritiWordmark } from '@/components/brand/smriti-wordmark';

export default function Loading() {
  return (
    <div className="archival-paper-canvas flex min-h-screen flex-col items-center justify-center gap-4 px-6">
      <div className="relative z-10 flex flex-col items-center gap-3">
        <SmritiWordmark size="lg" showStroke showTransliteration className="items-center" />
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground tracking-widest uppercase mt-2">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          <span>Opening family archive…</span>
        </div>
      </div>
    </div>
  );
}
