import { memo, useRef, useState } from 'react';
import { MemberWithRelations } from '@/types/member';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import {
  HandDrawnUnderline,
  PencilCrossHatch,
  PencilSketchFrame,
} from './archival-sketch-elements';

interface TreeMemberCardProps {
  member: MemberWithRelations;
  generationName?: string; // kept for API compatibility; no longer rendered on card
  isSelected?: boolean;
  onClick?: (e: React.MouseEvent, memberId: string) => void;
  className?: string;
}

function TreeMemberCardComponent({
  member,
  isSelected,
  onClick,
  className,
}: TreeMemberCardProps) {
  const [hasLoadError, setHasLoadError] = useState(false);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  // Format dates: DD/MM/YYYY when full date is available, else YYYY
  const formatCardDate = (dateStr: string | null | undefined): string | null => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const birthFormatted = formatCardDate(member.birthDate);
  const birthYear = member.birthDate ? new Date(member.birthDate).getFullYear() : null;
  const deathFormatted = formatCardDate(member.deathDate);
  const deathYear = member.deathDate ? new Date(member.deathDate).getFullYear() : null;

  let displayDates = '';
  if (birthFormatted && deathFormatted) {
    displayDates = `${birthFormatted} – ${deathFormatted}`;
  } else if (birthYear && deathYear) {
    displayDates = `${birthYear} – ${deathYear}`;
  } else if (birthFormatted) {
    displayDates = birthFormatted;
  } else if (birthYear) {
    displayDates = String(birthYear);
  }

  const age =
    birthYear && !deathYear
      ? new Date().getFullYear() - birthYear
      : null;

  const initials = `${member.firstName?.charAt(0) || ''}${member.lastName?.charAt(0) || ''}`.toUpperCase();
  const safeId = member.id.replace(/[^a-zA-Z0-9_-]/g, '');

  const handlePointerDown = (e: React.PointerEvent) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e: React.MouseEvent) => {
    if (pointerDownPos.current) {
      const dist = Math.hypot(
        e.clientX - pointerDownPos.current.x,
        e.clientY - pointerDownPos.current.y
      );
      pointerDownPos.current = null;
      if (dist > 6) return;
    }
    onClick?.(e, member.id);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.(e as unknown as React.MouseEvent, member.id);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`View ${member.firstName} ${member.lastName}`}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        'group relative flex flex-col w-[190px] h-[250px] rounded-md cursor-pointer text-center transition-all duration-300 outline-none',
        'bg-transparent hover:bg-card/45',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background',
        isSelected
          ? 'bg-card/65 ring-2 ring-[var(--color-brand-bronze)]/75 dark:ring-[var(--color-brand-gold)]/75 shadow-lg -translate-y-0.5'
          : 'hover:-translate-y-0.5 hover:shadow-sm',
        className
      )}
    >
      {/* Photograph Area with Pencil Cross-Hatching & Hand-Drawn Sketch Frame */}
      <div className="photo-area w-full h-[158px] pt-2.5 px-3 relative flex items-center justify-center shrink-0">
        <div className="relative w-[152px] h-[142px] flex items-center justify-center">
          {/* Subtle pencil cross-hatching around the photograph */}
          <PencilCrossHatch idSuffix={safeId} className="opacity-95" />

          {/* Portrait window */}
          <div className="relative w-[132px] h-[122px] overflow-hidden bg-secondary/80 shadow-inner">
            {member.imageUrl && !hasLoadError ? (
              <Image
                src={member.imageUrl}
                alt={`${member.firstName} ${member.lastName}`}
                fill
                className="object-cover sepia-[0.16] contrast-[1.04] saturate-[0.86] transition-all duration-500 group-hover:scale-[1.03] group-hover:sepia-[0.04] group-hover:saturate-100"
                sizes="150px"
                onError={() => setHasLoadError(true)}
                unoptimized
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-secondary/90 text-foreground/80">
                <span className="font-serif text-3xl font-medium tracking-wider opacity-85">
                  {initials}
                </span>
              </div>
            )}
            {/* Restrained warm vignette integrating photo into paper */}
            <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_16px_rgba(36,26,19,0.22)]" />
          </div>

          {/* Rough hand-drawn pencil outline */}
          <PencilSketchFrame isSelected={isSelected} />

          {/* Subtle memorial dot for deceased members */}
          {member.deathDate && (
            <span
              className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[var(--color-brand-bronze)] dark:bg-[var(--color-brand-gold)] ring-2 ring-card z-20"
              title="In loving memory"
            />
          )}
        </div>
      </div>

      {/* Handwritten Archival Caption Area */}
      <div className="flex-1 px-2.5 pt-0.5 pb-2 flex flex-col justify-start items-center relative z-10">
        <h3 className="font-serif font-semibold text-[14px] text-foreground leading-tight line-clamp-2 break-words max-w-full">
          {member.firstName} {member.lastName}
        </h3>
        {displayDates && (
          <span className="text-[11px] text-muted-foreground font-medium mt-0.5 tracking-tight">
            ({displayDates})
          </span>
        )}
        <HandDrawnUnderline className="mt-1 w-20" />
        {age !== null && (
          <span className="text-[10px] text-muted-foreground/85 mt-0.5">
            Age {age}
          </span>
        )}
      </div>

      {isSelected && (
        <div className="absolute inset-0 rounded-md bg-[var(--color-brand-bronze)]/[0.04] dark:bg-[var(--color-brand-gold)]/[0.05] pointer-events-none z-20" />
      )}
    </div>
  );
}

export const TreeMemberCard = memo(TreeMemberCardComponent);
