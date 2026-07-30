import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '../../lib/utils';

interface CardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  glow?: 'blue' | 'gold' | 'none';
  hoverEffect?: boolean;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, children, glow = 'none', hoverEffect = false, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        whileHover={hoverEffect ? { 
          y: -4,
          transition: { duration: 0.2, ease: 'easeOut' } 
        } : undefined}
        className={cn(
          "relative rounded-2xl border border-white/5 bg-[#0A0A0A]/60 backdrop-blur-xl overflow-hidden group",
          "shadow-lg transition-colors duration-500",
          glow === 'blue' && "shadow-[0_0_40px_-10px_rgba(244,91,41,0.1)] border-[#F45B29]/10",
          glow === 'gold' && "shadow-[0_0_40px_-10px_rgba(255,159,69,0.1)] border-[#FF9F45]/10",
          hoverEffect && "hover:border-white/10 hover:bg-[#111111]/80 hover:shadow-2xl cursor-pointer",
          className
        )}
        {...props}
      >
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-60" />
        
        {hoverEffect && (
           <motion.div 
             className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/[0.03] to-transparent opacity-0"
             whileHover={{ opacity: 1 }}
             transition={{ duration: 0.4 }}
           />
        )}
        
        <div className="relative z-10 p-8 h-full">
          {children}
        </div>
      </motion.div>
    );
  }
);

Card.displayName = "Card";

export default Card;
