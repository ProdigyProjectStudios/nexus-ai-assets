import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface ProgressBarProps {
  progress: number;
  className?: string;
  color?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, className, color = "brand-gradient" }) => {
  return (
    <div className={cn("h-2 w-full bg-[#111111] rounded-full overflow-hidden", className)}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
        className={cn("h-full rounded-full shadow-[0_0_10px_rgba(244,91,41,0.4)]", color)}
      />
    </div>
  );
};

export default ProgressBar;
