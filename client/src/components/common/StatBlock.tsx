import React from 'react';
import { ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import Card from '../ui/Card';
import { cn } from '../../lib/utils';

interface StatBlockProps {
  label: string;
  value: string;
  trend?: number;
  trendLabel?: string;
  icon?: React.ReactNode;
  delay?: number;
  'data-testid'?: string;
}

const StatBlock: React.FC<StatBlockProps> = ({ label, value, trend, trendLabel, icon, delay = 0, ...rest }) => {
  const isPositive = trend && trend >= 0;

  return (
    <Card 
      className="flex flex-col justify-between h-full hover:border-white/10" 
      hoverEffect 
      style={{ transitionDelay: `${delay}ms` }}
      {...rest}
    >
      <div className="flex justify-between items-start mb-6">
        <span className="text-[#8A8A8A] text-[11px] font-bold uppercase tracking-[0.15em]">{label}</span>
        <div className="p-2.5 bg-[#F45B29]/10 rounded-xl text-[#F45B29] border border-[#F45B29]/20 shadow-inner">
          {icon || <Activity size={18} />}
        </div>
      </div>
      <div>
        <h3 className="text-4xl font-bold text-white tracking-tight mb-3">{value}</h3>
        {trend !== undefined && (
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex items-center text-xs font-bold px-2.5 py-1 rounded-full border",
                isPositive 
                  ? "text-[#F45B29] bg-[#F45B29]/10 border-[#F45B29]/20 shadow-[0_0_10px_-2px_rgba(244,91,41,0.3)]" 
                  : "text-rose-400 bg-rose-950/30 border-rose-500/20"
              )}
            >
              {isPositive ? <ArrowUpRight size={12} className="mr-1" /> : <ArrowDownRight size={12} className="mr-1" />}
              {Math.abs(trend)}%
            </span>
            {trendLabel && <span className="text-[#8A8A8A] text-xs font-medium">{trendLabel}</span>}
          </div>
        )}
      </div>
    </Card>
  );
};

export default StatBlock;
