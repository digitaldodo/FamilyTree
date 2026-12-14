'use client';

import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] w-full gap-3">
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
      </motion.div>
      <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
        Opening archive…
      </p>
    </div>
  );
}
