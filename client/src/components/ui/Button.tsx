import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'gradient';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  glow?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, leftIcon, rightIcon, children, glow = false, ...props }, ref) => {
    
    const variants = {
      primary: "bg-[#F45B29] text-white border border-[#F45B29]/20 hover:bg-[#FF6B3D] hover:border-[#FF6B3D]/30",
      gradient: "text-white border border-[#F16529]/20 hover:border-[#FF9F45]/30",
      secondary: "bg-[#F45B29]/10 text-[#F45B29] border border-[#F45B29]/20 hover:bg-[#F45B29]/20 hover:border-[#F45B29]/30",
      outline: "bg-transparent text-[#C9C9C9] border border-white/10 hover:bg-white/5 hover:text-white hover:border-white/20",
      ghost: "bg-transparent text-[#8A8A8A] hover:text-white hover:bg-white/5",
      danger: "bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20",
    };

    const sizes = {
      sm: "h-9 px-3 text-xs tracking-wide",
      md: "h-11 px-5 text-sm tracking-wide",
      lg: "h-14 px-8 text-base tracking-wide",
      icon: "h-11 w-11 p-0 flex items-center justify-center",
    };

    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.02, y: -1 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 400, damping: 15 }}
        className={cn(
          "relative inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-300 focus:outline-none disabled:opacity-50 disabled:pointer-events-none select-none overflow-hidden",
          variants[variant],
          variant === 'gradient' && "brand-gradient",
          sizes[size],
          glow && (variant === 'primary' || variant === 'gradient') && "shadow-[0_0_25px_-5px_rgba(244,91,41,0.4)] hover:shadow-[0_0_35px_-5px_rgba(244,91,41,0.5)]",
          glow && variant === 'secondary' && "shadow-[0_0_25px_-5px_rgba(244,91,41,0.2)] hover:shadow-[0_0_35px_-5px_rgba(244,91,41,0.3)]",
          className
        )}
        {...props}
      >
        <motion.div 
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full"
          variants={{
            hover: { x: "100%", transition: { duration: 0.6, ease: "easeInOut" } }
          }}
        />
        
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {!isLoading && leftIcon}
        <span className="relative z-10">{children as React.ReactNode}</span>
        {!isLoading && rightIcon}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
export default Button;
