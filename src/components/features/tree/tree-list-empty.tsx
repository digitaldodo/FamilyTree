'use client';

import { Library, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';

interface TreeListEmptyProps {
  onCreateTree: () => void;
}

export function TreeListEmpty({ onCreateTree }: TreeListEmptyProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center text-center py-20 px-6 relative"
    >
      {/* Subtle warm sepia halo */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-[var(--color-brand-bronze)]/10 rounded-full blur-[80px] pointer-events-none -z-10" />

      <div className="w-20 h-20 archival-card rounded-full flex items-center justify-center mb-7">
        <div className="w-13 h-13 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-xs">
          <Library className="w-6 h-6" />
        </div>
      </div>

      <h2 className="text-2xl font-serif font-semibold tracking-tight mb-3">
        Start Your Family Archive
      </h2>
      <p className="text-muted-foreground max-w-md mb-8 leading-relaxed">
        Create your first family tree to begin preserving your family&apos;s
        stories, portraits, and connections across generations.
      </p>

      <Button size="lg" onClick={onCreateTree} className="h-11 px-7 text-sm">
        <Plus className="w-4 h-4 mr-2" />
        Create Your First Tree
      </Button>
    </motion.div>
  );
}
