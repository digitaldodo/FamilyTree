import { Skeleton } from '@/components/ui/skeleton';

export function TreeSkeleton() {
  return (
    <div className="archival-paper-canvas w-full h-full min-h-[540px] flex flex-col items-center justify-center p-8 overflow-hidden relative">
      <div className="relative z-10 flex flex-col items-center gap-12 w-full max-w-4xl">
        {/* Top Node */}
        <div className="flex flex-col items-center gap-2">
          <Skeleton className="w-44 h-24 rounded-md shadow-sm" />
        </div>

        {/* Connector Lines & Second Row */}
        <div className="relative w-full flex justify-center gap-14">
          <div className="absolute top-[-24px] left-1/2 w-px h-6 bg-border -translate-x-1/2" />
          <div className="absolute top-[-24px] left-[25%] right-[25%] h-px bg-border" />
          <div className="absolute top-[-24px] left-[25%] w-px h-6 bg-border" />
          <div className="absolute top-[-24px] right-[25%] w-px h-6 bg-border" />

          <Skeleton className="w-44 h-24 rounded-md shadow-sm" />
          <Skeleton className="w-44 h-24 rounded-md shadow-sm" />
        </div>

        {/* Connector Lines & Third Row */}
        <div className="relative w-full flex justify-between px-4 sm:px-8 gap-4">
          <div className="hidden sm:block absolute top-[-24px] left-[20%] w-px h-6 bg-border" />
          <div className="hidden sm:block absolute top-[-24px] left-[10%] right-[30%] h-px bg-border" />
          <div className="hidden sm:block absolute top-[-24px] left-[10%] w-px h-6 bg-border" />
          <div className="hidden sm:block absolute top-[-24px] left-[30%] w-px h-6 bg-border" />

          <div className="hidden sm:block absolute top-[-24px] right-[20%] w-px h-6 bg-border" />
          <div className="hidden sm:block absolute top-[-24px] right-[10%] left-[70%] h-px bg-border" />
          <div className="hidden sm:block absolute top-[-24px] right-[10%] w-px h-6 bg-border" />
          <div className="hidden sm:block absolute top-[-24px] right-[30%] w-px h-6 bg-border" />

          <Skeleton className="w-36 h-24 rounded-md shadow-sm" />
          <Skeleton className="w-36 h-24 rounded-md shadow-sm" />
          <Skeleton className="hidden sm:block w-36 h-24 rounded-md shadow-sm" />
          <Skeleton className="hidden md:block w-36 h-24 rounded-md shadow-sm" />
        </div>
      </div>

      <div className="absolute bottom-8 flex gap-2">
        <Skeleton className="w-32 h-9 rounded-full" />
      </div>
    </div>
  );
}
