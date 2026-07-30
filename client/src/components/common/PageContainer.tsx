import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
}

const PageContainer: React.FC<PageContainerProps> = ({ children, className }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15, ease: 'easeOut' }} 
      className={cn("p-6 lg:p-10 w-full max-w-[1600px] mx-auto", className)}
    >
      {children}
    </motion.div>
  );
};

export default PageContainer;