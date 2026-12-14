import Link from 'next/link';
import { FileQuestion, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="archival-paper-canvas flex min-h-screen flex-col items-center justify-center p-6">
      <div className="relative z-10 flex flex-col items-center">
        <div className="w-20 h-20 archival-card rounded-full flex items-center justify-center mb-6">
          <FileQuestion className="w-8 h-8 text-muted-foreground/70" />
        </div>
        <h1 className="text-4xl font-serif font-bold text-foreground mb-3 text-center">Page Not Found</h1>
        <p className="text-muted-foreground text-center max-w-sm mb-8 leading-relaxed">
          We couldn&apos;t find the page you were looking for. It might have been moved or removed from the archive.
        </p>
        
        <Link href="/dashboard">
          <Button className="rounded-full shadow-sm" size="lg">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
