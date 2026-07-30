import React from 'react';
import { cn } from '../../lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'outline' | 'brand';
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className }) => {
  const variants = {
    default: "bg-[#111111] text-[#C9C9C9] border-white/10",
    success: "bg-[#FF9F45]/10 text-[#FF9F45] border-[#FF9F45]/20",
    warning: "bg-[#F45B29]/10 text-[#F45B29] border-[#F45B29]/20",
    danger: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    outline: "bg-transparent text-[#8A8A8A] border-white/20",
    brand: "bg-[#F45B29]/10 text-[#F45B29] border-[#F45B29]/20",
  };

  return (
    <span className={cn(
      "px-2.5 py-0.5 rounded-full text-xs font-medium border",
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
};

export default Badge;
