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
      className="relative flex items-center gap-6"
    >
      <Handle
        type="target"
        position={Position.Top}
        id="child-target"
        className="opacity-0 pointer-events-none w-0 h-0"
      />

      {members.map((member, index) => (
        <div key={member.id} className="relative w-[190px] h-[250px]">
          <TreeMemberCard
            member={member}
            generationName={index === 0 ? generationName : undefined}
            isSelected={selectedMemberId === member.id}
            onClick={handleMemberClick}
          />
          {/* Gold Flow Card Perimeter Animation for each partner */}
          <svg
            className="absolute inset-0 pointer-events-none z-30"
            viewBox="0 0 190 250"
          >
            <rect
              id={`glow-rect-${member.id}`}
              x="1"
              y="1"
              width="188"
              height="248"
              rx="6"
              fill="none"
              stroke="var(--color-tree-gold, #b57d2c)"
              strokeWidth="2"
              className="gold-flow-card-perimeter opacity-0 transition-opacity"
              style={{ strokeDasharray: '864', strokeDashoffset: '864' }}
            />
          </svg>
        </div>
      ))}

      {/* Hand-drawn horizontal graphite spouse stroke aligned to portrait mid-height */}
      <svg
        viewBox="0 0 34 10"
        fill="none"
        aria-hidden="true"
        className="absolute top-[79px] left-[185px] w-[34px] h-[10px] pointer-events-none z-0 text-[var(--color-tree-spouse)]"
      >
        <path
          d="M 0 5.4 C 10 4.0, 22 6.2, 34 4.8"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>

      {/* Interlocking hand-drawn marriage rings */}
      <button
        type="button"
        onClick={handleCoupleClick}
        aria-label={`Marriage connection between ${members[0].firstName} and ${members[1].firstName}`}
        title={`${members[0].firstName} & ${members[1].firstName}`}
        className={cn(
          'absolute left-1/2 top-[84px] -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-10 h-7 rounded-full cursor-pointer transition-all',
          'bg-background/90 backdrop-blur-[2px] border border-transparent',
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
