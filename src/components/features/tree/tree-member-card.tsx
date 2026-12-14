import { memo, useRef, useState } from 'react';
import { MemberWithRelations } from '@/types/member';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import {
  HandDrawnUnderline,
  PencilCrossHatch,
  PencilSketchFrame,
} from './archival-sketch-elements';
import { hashSeed } from './hand-drawn-paths';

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

  const birthYear = member.birthDate ? new Date(member.birthDate).getFullYear() : null;
  const deathYear = member.deathDate ? new Date(member.deathDate).getFullYear() : null;
  const isValidBirth = birthYear !== null && !Number.isNaN(birthYear);
  const isValidDeath = deathYear !== null && !Number.isNaN(deathYear);

  let displayDates = '';
  if (isValidBirth && isValidDeath) {
    displayDates = `${birthYear} – ${deathYear}`;
  } else if (isValidBirth) {
    displayDates = `${birthYear} – Present`;
  } else if (isValidDeath) {
    displayDates = `d. ${deathYear}`;
  }

  const fullBirthTitle = member.birthDate
    ? new Date(member.birthDate).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : undefined;

  const initials = `${member.firstName?.charAt(0) || ''}${member.lastName?.charAt(0) || ''}`.toUpperCase();
  const safeId = member.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const seed = hashSeed(member.id);
  const frameTiltDeg = ((seed % 7) - 3) * 0.28; // -0.84deg .. +0.84deg subtle archival variance
  const frameVariant = seed % 3;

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
        'group relative flex flex-col w-[212px] h-[280px] rounded-md cursor-pointer text-center transition-all duration-300 outline-none select-none',
        'bg-transparent hover:bg-card/25',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background',
        isSelected
          ? 'bg-card/45 ring-2 ring-[var(--color-brand-bronze)]/75 dark:ring-[var(--color-brand-gold)]/75 shadow-lg -translate-y-0.5'
          : 'hover:-translate-y-0.5',
        className
      )}
    >
      {/* Prominent Photograph Area with Charcoal Cross-Hatching & Hand-Drawn Sketch Frame */}
      <div className="photo-area w-full h-[186px] pt-2 px-3 relative flex items-center justify-center shrink-0">
        <div
          className="relative w-[176px] h-[172px] flex items-center justify-center transition-transform duration-300 group-hover:rotate-0"
          style={{ transform: `rotate(${frameTiltDeg.toFixed(2)}deg)` }}
        >
          {/* Directional charcoal cross-hatching emerging around the portrait */}
          <div
            aria-hidden="true"
            className="absolute inset-1 rounded-sm pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 70% 70% at 50% 50%, var(--color-sketch-hatch) 32%, transparent 82%)',
            }}
          />
          <PencilCrossHatch idSuffix={safeId} className="opacity-100" />

          {/* Portrait window with gentle warm archival vignette preserving natural facial identity */}
          <div
            className="relative w-[150px] h-[146px] overflow-hidden bg-secondary/45"
            style={{
              WebkitMaskImage:
                'radial-gradient(ellipse 88% 86% at 50% 48%, #000 72%, rgba(0,0,0,0.68) 90%, rgba(0,0,0,0.18) 100%)',
              maskImage:
                'radial-gradient(ellipse 88% 86% at 50% 48%, #000 72%, rgba(0,0,0,0.68) 90%, rgba(0,0,0,0.18) 100%)',
            }}
          >
            {member.imageUrl && !hasLoadError ? (
              <Image
                src={member.imageUrl}
                alt={`${member.firstName} ${member.lastName}`}
                fill
                className="object-cover sepia-[0.22] contrast-[1.06] saturate-[0.82] transition-all duration-500 group-hover:scale-[1.03] group-hover:sepia-[0.06] group-hover:saturate-100"
                sizes="170px"
                onError={() => setHasLoadError(true)}
                unoptimized
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-secondary/80 text-foreground/85">
                <span className="font-hand text-4xl tracking-wider opacity-85">
                  {initials}
                </span>
              </div>
            )}
            {/* Restrained warm vignette integrating photo into paper */}
            <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_22px_rgba(44,28,14,0.28)]" />
          </div>

          {/* Rough multi-stroke hand-drawn pencil outline */}
          <PencilSketchFrame isSelected={isSelected} variant={frameVariant} />

          {/* Subtle memorial dot for deceased members */}
          {member.deathDate && (
            <span
              className="absolute top-3 right-3 w-2 h-2 rounded-full bg-[var(--color-brand-bronze)] dark:bg-[var(--color-brand-gold)] ring-2 ring-card z-20"
              title="In loving memory"
            />
          )}
        </div>
      </div>

      {/* Handwritten Ink Annotation directly on Parchment */}
      <div className="flex-1 px-2 pt-1 pb-2 flex flex-col justify-start items-center relative z-10">
        <h3 className="font-hand text-[16px] font-normal text-foreground leading-[1.18] tracking-wide line-clamp-2 break-words max-w-full">
          {member.firstName} {member.lastName}
        </h3>
        {displayDates && (
          <span
            title={fullBirthTitle}
            className="font-hand text-[12.5px] text-foreground/78 mt-0.5 tracking-wide leading-tight"
          >
            ({displayDates})
          </span>
        )}
        <HandDrawnUnderline className="mt-1.5 w-24" />
      </div>

      {isSelected && (
        <div className="absolute inset-0 rounded-md bg-[var(--color-brand-bronze)]/[0.04] dark:bg-[var(--color-brand-gold)]/[0.05] pointer-events-none z-20" />
      )}
    </div>
  );
}

export const TreeMemberCard = memo(TreeMemberCardComponent);
