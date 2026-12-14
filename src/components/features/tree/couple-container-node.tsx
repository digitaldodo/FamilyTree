'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';
import { Handle, Position } from '@xyflow/react';
import { MemberWithRelations } from '@/types/member';
import { useAppStore } from '@/store/use-app-store';
import { cn } from '@/lib/utils';
import { TreeMemberCard } from './tree-member-card';
import { InterlockingRings } from './archival-sketch-elements';

interface CoupleContainerNodeProps {
  data: {
    members: MemberWithRelations[];
    generationName?: string;
  };
}

function CoupleContainerNodeComponent({ data }: CoupleContainerNodeProps) {
  const { members, generationName } = data;
  const setSelectedMemberId = useAppStore((s) => s.setSelectedMemberId);
  const setIsMemberModalOpen = useAppStore((s) => s.setIsMemberModalOpen);
  const selectedMemberId = useAppStore((s) => s.selectedMemberId);

  if (!members || members.length !== 2) {
    return null;
  }

  const isSelected =
    selectedMemberId === members[0].id || selectedMemberId === members[1].id;

  const handleCoupleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedMemberId(members[0].id);
    setIsMemberModalOpen(true);
  };

  const handleMemberClick = (e: React.MouseEvent, memberId: string) => {
    e.stopPropagation();
    setSelectedMemberId(memberId);
    setIsMemberModalOpen(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="relative flex items-center gap-7"
    >
      <Handle
        type="target"
        position={Position.Top}
        id="child-target"
        className="opacity-0 pointer-events-none w-0 h-0"
      />

      {members.map((member, index) => (
        <div key={member.id} className="relative w-[212px] h-[280px]">
          <TreeMemberCard
            member={member}
            generationName={index === 0 ? generationName : undefined}
            isSelected={selectedMemberId === member.id}
            onClick={handleMemberClick}
          />
          {/* Gold Flow Card Perimeter Animation for each partner */}
          <svg
            className="absolute inset-0 pointer-events-none z-30"
            viewBox="0 0 212 280"
          >
            <rect
              id={`glow-rect-${member.id}`}
              x="1"
              y="1"
              width="210"
              height="278"
              rx="6"
              fill="none"
              stroke="var(--color-tree-gold, #b57d2c)"
              strokeWidth="2"
              className="gold-flow-card-perimeter opacity-0 transition-opacity"
              style={{ strokeDasharray: '976', strokeDashoffset: '976' }}
            />
          </svg>
        </div>
      ))}

      {/* Hand-drawn horizontal graphite spouse stroke aligned to portrait mid-height */}
      <svg
        viewBox="0 0 42 12"
        fill="none"
        aria-hidden="true"
        className="absolute top-[94px] left-[205px] w-[42px] h-[12px] pointer-events-none z-0 text-[var(--color-tree-spouse)]"
      >
        <path
          d="M 0 6.4 C 12 4.6, 28 7.4, 42 5.4"
          stroke="currentColor"
          strokeWidth="1.95"
          strokeLinecap="round"
        />
        <path
          d="M 1 7.3 C 14 5.8, 28 8.2, 41 6.2"
          stroke="currentColor"
          strokeWidth="0.85"
          strokeLinecap="round"
          opacity="0.34"
        />
      </svg>

      {/* Interlocking hand-drawn marriage rings */}
      <button
        type="button"
        onClick={handleCoupleClick}
        aria-label={`Marriage connection between ${members[0].firstName} and ${members[1].firstName}`}
        title={`${members[0].firstName} & ${members[1].firstName}`}
        className={cn(
          'absolute left-1/2 top-[100px] -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-11 h-7 rounded-full cursor-pointer transition-all',
          'bg-background/92 backdrop-blur-[2px] border border-transparent',
          'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
          isSelected
            ? 'text-[var(--color-tree-spouse-active)] scale-110 border-[var(--color-tree-spouse)]/40 shadow-xs'
            : 'text-[var(--color-tree-spouse)] hover:text-[var(--color-tree-spouse-active)] hover:scale-105'
        )}
      >
        <InterlockingRings isSelected={isSelected} />
      </button>

      <Handle
        type="source"
        position={Position.Bottom}
        id="parent-source"
        className="opacity-0 pointer-events-none w-0 h-0"
      />
    </motion.div>
  );
}

export const CoupleContainerNode = memo(CoupleContainerNodeComponent);
