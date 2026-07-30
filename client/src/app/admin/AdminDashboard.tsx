import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Users,
  Briefcase,
  AlertCircle,
  Plus,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  MessageSquare,
  FileText,
  ArrowRight,
  Calendar,
  ChevronDown,
  Zap,
  Activity,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer';
import ScrollReveal from '../../components/common/ScrollReveal';

// ─────────────────────── Helpers ───────────────────────────
const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};

const todayLong = new Date().toLocaleDateString('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

// ─────────────────────── Sparkline ─────────────────────────
const sparkPath = (values: number[], width = 100, height = 32) => {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const step = width / (values.length - 1);
  return values
    .map((v, i) => {
      const x = i * step;
      const y = height - ((v - min) / range) * height;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
};

const Sparkline: React.FC<{ values: number[]; color?: string; className?: string }> = ({
  values,
  color = '#F45B29',
  className = '',
}) => {
  const path = sparkPath(values);
  const area = `${path} L 100 32 L 0 32 Z`;
  const id = useMemo(() => `sp-${Math.random().toString(36).slice(2, 9)}`, []);
  return (
    <svg viewBox="0 0 100 32" className={className} preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ─────────────────────── Area Chart ────────────────────────
const AreaChart: React.FC<{
  current: number[];
  target: number[];
  labels: string[];
  height?: number;
}> = ({ current, target, labels, height = 200 }) => {
  const width = 600;
  const pad = { top: 16, right: 12, bottom: 28, left: 44 };
  const cW = width - pad.left - pad.right;
  const cH = height - pad.top - pad.bottom;
  const all = [...current, ...target];
  const max = Math.max(...all) * 1.12;
  const xFor = (i: number, arr: number[]) => pad.left + (i / (arr.length - 1)) * cW;
  const yFor = (v: number) => pad.top + cH - (v / max) * cH;
  const buildPath = (arr: number[]) => arr.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i, arr)} ${yFor(v)}`).join(' ');
  const buildArea = (arr: number[]) =>
    `${buildPath(arr)} L ${xFor(arr.length - 1, arr)} ${pad.top + cH} L ${pad.left} ${pad.top + cH} Z`;
  const ticks = 4;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" preserveAspectRatio="none">
      <defs>
        <linearGradient id="ac-curr" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#F45B29" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#F45B29" stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: ticks + 1 }, (_, i) => {
        const v = (max / ticks) * i;
        const y = yFor(v);
        return (
          <g key={i}>
            <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="rgba(255,255,255,0.04)" strokeDasharray="3 5" />
            <text x={pad.left - 8} y={y + 4} fontSize="9" fill="#5A5A5A" textAnchor="end" fontFamily="Inter,sans-serif">
              ${Math.round(v / 1000)}k
            </text>
          </g>
        );
      })}
      {labels.map((l, i) => {
        if (i % Math.ceil(labels.length / 7) !== 0 && i !== labels.length - 1) return null;
        return (
          <text key={i} x={xFor(i, current)} y={height - 6} fontSize="9" fill="#5A5A5A" textAnchor="middle" fontFamily="Inter,sans-serif">
            {l}
          </text>
        );
      })}
      <path d={buildArea(target)} fill="rgba(255,255,255,0.03)" />
      <path d={buildPath(target)} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d={buildArea(current)} fill="url(#ac-curr)" />
      <path d={buildPath(current)} fill="none" stroke="#F45B29" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        style={{ filter: 'drop-shadow(0 2px 8px rgba(244,91,41,0.5))' }} />
      <circle cx={xFor(current.length - 1, current)} cy={yFor(current[current.length - 1])} r="5" fill="#FF9F45"
        style={{ filter: 'drop-shadow(0 0 6px #FF9F45)' }} />
    </svg>
  );
};

// ─────────────────────── Arc Gauge ─────────────────────────
// 240° speedometer-style gauge, open at the bottom.
const ArcGauge: React.FC<{ value: number; color?: string }> = ({ value, color = '#F45B29' }) => {
  const pct = Math.max(0, Math.min(100, value)) / 100;
  const r = 38;
  const cx = 50;
  const cy = 46;
  const sweep = 240;
  const startDeg = 150; // bottom-left
  const toRad = (d: number) => (d * Math.PI) / 180;
  const pt = (deg: number) => ({
    x: cx + r * Math.cos(toRad(deg)),
    y: cy + r * Math.sin(toRad(deg)),
  });
  const start = pt(startDeg);
  const trackEnd = pt(startDeg + sweep);
  const fillEnd = pt(startDeg + pct * sweep);
  const fillLarge = pct * sweep > 180 ? 1 : 0;
  return (
    <svg viewBox="0 0 100 72" className="w-full h-auto">
      <path
        d={`M ${start.x} ${start.y} A ${r} ${r} 0 1 1 ${trackEnd.x} ${trackEnd.y}`}
        fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="9" strokeLinecap="round"
      />
      {pct > 0 && (
        <path
          d={`M ${start.x} ${start.y} A ${r} ${r} 0 ${fillLarge} 1 ${fillEnd.x} ${fillEnd.y}`}
          fill="none" stroke={color} strokeWidth="9" strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${color}80)` }}
        />
      )}
      <text x={cx} y={cy + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill="white" fontFamily="Inter,sans-serif">
        {value}%
      </text>
    </svg>
  );
};

// ─────────────────────── Donut Chart ───────────────────────
const DonutChart: React.FC<{
  segments: { value: number; color: string }[];
  centerLabel?: string;
  size?: number;
}> = ({ segments, centerLabel, size = 88 }) => {
  const total = segments.reduce((s, g) => s + g.value, 0);
  const r = 32;
  const cx = 44;
  const cy = 44;
  const circ = 2 * Math.PI * r;
  let consumed = 0;
  const slices = segments.map((seg, i) => {
    const dash = (seg.value / total) * circ - 2;
    const gap = circ - dash;
    const offset = circ * 0.25 - consumed;
    const el = (
      <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={seg.color}
        strokeWidth="9" strokeDasharray={`${dash} ${gap}`} strokeDashoffset={offset} strokeLinecap="butt"
        style={{ filter: `drop-shadow(0 0 4px ${seg.color}60)` }} />
    );
    consumed += (seg.value / total) * circ;
    return el;
  });
  return (
    <svg viewBox="0 0 88 88" width={size} height={size}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="9" />
      {slices}
      {centerLabel && (
        <text x={cx} y={cy + 5} textAnchor="middle" fontSize="12" fontWeight="700" fill="white" fontFamily="Inter,sans-serif">
          {centerLabel}
        </text>
      )}
    </svg>
  );
};

// ─────────────────────── Mini KPI Card ─────────────────────
const KpiCard: React.FC<{
  label: string;
  value: string;
  delta: string;
  trend: 'up' | 'down' | 'flat';
  spark: number[];
  icon: React.ReactNode;
  delay?: number;
}> = ({ label, value, delta, trend, spark, icon, delay = 0 }) => {
  const upColor = 'text-emerald-400';
  const dnColor = 'text-rose-400';
  const trendColor = trend === 'up' ? upColor : trend === 'down' ? dnColor : 'text-[#8A8A8A]';
  const sparkColor = trend === 'down' ? '#fb7185' : '#F45B29';
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      className="relative rounded-2xl border border-white/[0.06] bg-gradient-to-b from-[#111111] to-[#0A0A0A] p-5 overflow-hidden group hover:border-[#F45B29]/20 transition-colors"
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-[#F45B29]/[0.04] rounded-full blur-2xl group-hover:bg-[#F45B29]/[0.08] transition-all" />
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#6A6A6A] font-bold">{label}</p>
          <div className="w-8 h-8 rounded-lg bg-[#F45B29]/10 border border-[#F45B29]/15 flex items-center justify-center text-[#F45B29]">
            {icon}
          </div>
        </div>
        <p className="text-2xl font-bold text-white tracking-tight mb-1">{value}</p>
        <div className="flex items-center justify-between">
          <div className={`flex items-center gap-1 text-xs font-semibold ${trendColor}`}>
            {trend === 'up' && <ArrowUpRight size={12} />}
            {trend === 'down' && <ArrowDownRight size={12} />}
            <span>{delta}</span>
          </div>
          <div className="w-16 h-7">
            <Sparkline values={spark} color={sparkColor} />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ─────────────────────── Static data ───────────────────────
const revenueCurrent = [180, 195, 210, 225, 215, 238, 245, 255, 248, 262, 270, 278, 283, 285];
const revenueTarget  = [170, 185, 200, 210, 220, 230, 238, 244, 250, 256, 260, 265, 270, 275];
const revenueLabels  = ['Jun 1','Jun 3','Jun 5','Jun 7','Jun 9','Jun 11','Jun 13','Jun 15','Jun 17','Jun 19','Jun 21','Jun 23','Jun 25','Jun 27'];

const insights = [
  { icon: TrendingUp, color: '#F45B29', title: 'Revenue is up 24.6%', sub: "You're outperforming target this month." },
  { icon: AlertCircle, color: '#fb7185', title: '7 requests need attention', sub: '3 are past SLA. Review now.' },
  { icon: Activity, color: '#34d399', title: 'Project velocity improving', sub: '1.2× vs last month.' },
];

const initiatives = [
  { id: 'HLX-024', name: 'Helix — Brand Platform v2', progress: 64, day: 9, total: 14, status: 'TOP PRIORITY', tone: '#F45B29' },
  { id: 'ATL-019', name: 'Atlas — Investor portal', progress: 38, day: 5, total: 14, status: 'On track', tone: '#FF9F45' },
];

const strategic = [
  { title: 'Expand enterprise client base', progress: 75, icon: Users },
  { title: 'Accelerate product innovation', progress: 60, icon: Zap },
  { title: 'Optimise operational efficiency', progress: 85, icon: CheckCircle2 },
];

const milestones = [
  { month: 'JUN', day: '30', title: 'Helix v2 — Design Handoff', tag: 'Delivery' },
  { month: 'JUL', day: '07', title: 'Q3 Planning Workshop', tag: 'Internal' },
  { month: 'JUL', day: '15', title: 'Client Advisory Board', tag: 'Meeting' },
];

const activity = [
  { who: 'Devon Park', what: 'shipped Day 8 on Helix', when: '12 min ago', icon: Sparkles, tag: 'milestone' },
  { who: 'Atlas Ventures', what: 'paid milestone 2 invoice ($24k)', when: '1h ago', icon: DollarSign, tag: 'payment' },
  { who: 'Nova Audio', what: 'opened a new service request', when: '2h ago', icon: MessageSquare, tag: 'request' },
  { who: 'Maya Chen', what: 'completed Loom Labs onboarding', when: '4h ago', icon: CheckCircle2, tag: 'onboarding' },
  { who: 'Iris Walker', what: 'uploaded handoff package for Arcadia', when: 'Yesterday', icon: FileText, tag: 'file' },
];

// ─────────────────────── Main ──────────────────────────────
const AdminDashboard: React.FC = () => {
  const [chartRange, setChartRange] = useState<'Weekly' | 'Monthly' | 'Quarterly'>('Monthly');

  return (
    <PageContainer>
      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"
      >
        <div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#F45B29] font-bold mb-2">Command Center</p>
          <h1 className="text-4xl font-bold text-white tracking-tight">
            {greeting()}, <span className="brand-gradient-text">Admin.</span>
          </h1>
          <p className="text-[#8A8A8A] mt-1.5 text-sm">Here's your executive overview for {todayLong}.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-sm text-[#C9C9C9] hover:bg-white/[0.06] transition-colors">
            <Calendar size={14} />
            This month
            <ChevronDown size={13} className="text-[#6A6A6A]" />
          </button>
          <Link
            to="/admin/projects"
            className="flex items-center gap-2 brand-gradient text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-[#F45B29]/30 hover:shadow-[#F45B29]/50 hover:scale-[1.02] transition-all"
            data-testid="link-new-initiative"
          >
            <Plus size={15} />
            New initiative
          </Link>
        </div>
      </motion.div>

      {/* ── Two-column layout ── */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_288px] gap-5">

        {/* ── LEFT COLUMN ── */}
        <div className="space-y-5 min-w-0">

          {/* KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Revenue" value="$284,920" delta="24.6% vs May" trend="up"
              spark={[180,195,210,225,215,238,255,270,285]} icon={<DollarSign size={15} />} delay={0} />
            <KpiCard label="Active Clients" value="24" delta="3 this month" trend="up"
              spark={[18,19,20,21,20,22,23,24,24]} icon={<Users size={15} />} delay={0.07} />
            <KpiCard label="Active Projects" value="12" delta="2 this week" trend="up"
              spark={[8,9,10,10,11,11,12,12,12]} icon={<Briefcase size={15} />} delay={0.14} />
            <KpiCard label="Open Requests" value="7" delta="3 vs last month" trend="down"
              spark={[4,6,8,10,9,8,9,10,7]} icon={<AlertCircle size={15} />} delay={0.21} />
          </div>

          {/* Portfolio Performance */}
          <ScrollReveal>
            <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-b from-[#111111] to-[#0A0A0A] p-6 overflow-hidden">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#6A6A6A] font-bold mb-1">Portfolio Performance</p>
                  <div className="flex items-center gap-5 text-xs text-[#8A8A8A]">
                    <span className="flex items-center gap-1.5"><span className="w-6 h-0.5 bg-[#F45B29] inline-block rounded-full" />Revenue (Actual)</span>
                    <span className="flex items-center gap-1.5"><span className="w-6 h-0.5 bg-white/30 inline-block rounded-full border-dashed border-t border-white/30" />Revenue (Target)</span>
                  </div>
                </div>
                <div className="flex gap-1 bg-white/[0.03] rounded-lg p-1 border border-white/5">
                  {(['Weekly','Monthly','Quarterly'] as const).map(r => (
                    <button
                      key={r}
                      onClick={() => setChartRange(r)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        chartRange === r ? 'bg-white/10 text-white' : 'text-[#6A6A6A] hover:text-[#C9C9C9]'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <AreaChart current={revenueCurrent} target={revenueTarget} labels={revenueLabels} height={200} />
            </div>
          </ScrollReveal>

          {/* Metrics Row */}
          <ScrollReveal delay={0.04}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

              {/* Project Velocity */}
              <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-b from-[#111111] to-[#0A0A0A] p-5">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#6A6A6A] font-bold mb-3">Project Velocity</p>
                <div className="flex items-end gap-2 mb-2">
                  <span className="text-3xl font-bold text-white">1.2<span className="text-lg">×</span></span>
                </div>
                <div className="flex items-center gap-1 text-xs text-emerald-400 font-semibold mb-3">
                  <ArrowUpRight size={12} /><span>0.2 vs last sprint</span>
                </div>
                <div className="h-10">
                  <Sparkline values={[0.8,0.9,0.95,1.0,1.0,1.05,1.1,1.15,1.2]} color="#F45B29" className="h-full w-full" />
                </div>
              </div>

              {/* Utilization */}
              <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-b from-[#111111] to-[#0A0A0A] p-5">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#6A6A6A] font-bold mb-1">Utilization</p>
                <div className="flex items-center gap-1 text-xs text-emerald-400 font-semibold mb-1">
                  <ArrowUpRight size={12} /><span>4% vs May</span>
                </div>
                <ArcGauge value={72} color="#F45B29" />
                <div className="flex justify-between text-[9px] text-[#6A6A6A] -mt-1 font-bold">
                  <span>0%</span><span>100%</span>
                </div>
              </div>

              {/* Pipeline Health */}
              <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-b from-[#111111] to-[#0A0A0A] p-5">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#6A6A6A] font-bold mb-2">Pipeline Health</p>
                <div className="flex items-center gap-3">
                  <DonutChart
                    segments={[
                      { value: 2, color: '#fb7185' },
                      { value: 3, color: '#fbbf24' },
                      { value: 18, color: '#34d399' },
                    ]}
                    centerLabel="83"
                    size={80}
                  />
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-400 flex-shrink-0" /><span className="text-[#8A8A8A]">High risk</span><span className="text-white font-semibold ml-auto pl-2">2</span></div>
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" /><span className="text-[#8A8A8A]">At risk</span><span className="text-white font-semibold ml-auto pl-2">3</span></div>
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" /><span className="text-[#8A8A8A]">On track</span><span className="text-white font-semibold ml-auto pl-2">18</span></div>
                  </div>
                </div>
                <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider mt-2">Excellent</p>
              </div>

              {/* Cashflow */}
              <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-b from-[#111111] to-[#0A0A0A] p-5">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#6A6A6A] font-bold mb-1">Cashflow</p>
                <p className="text-2xl font-bold text-white mb-2">$312,400</p>
                <div className="flex items-center gap-3">
                  <DonutChart
                    segments={[
                      { value: 312400, color: '#F45B29' },
                      { value: 40000, color: '#3b82f6' },
                    ]}
                    size={72}
                  />
                  <div className="space-y-1.5 text-[11px]">
                    <div><span className="text-[#6A6A6A]">Invoiced</span><br /><span className="text-white font-semibold">$352,400</span></div>
                    <div><span className="text-[#6A6A6A]">Outstanding</span><br /><span className="text-blue-400 font-semibold">$40,000</span></div>
                  </div>
                </div>
              </div>

            </div>
          </ScrollReveal>

          {/* Bottom Row: Strategic + Milestones */}
          <ScrollReveal delay={0.06}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

              {/* Strategic Priorities */}
              <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-b from-[#111111] to-[#0A0A0A] p-6">
                <div className="flex items-center justify-between mb-5">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#6A6A6A] font-bold">Strategic Priorities</p>
                  <Link to="/admin/projects" className="text-[10px] uppercase tracking-wider text-[#F45B29] font-bold flex items-center gap-1 hover:text-[#FF9F45]">
                    View all <ArrowRight size={10} />
                  </Link>
                </div>
                <div className="space-y-5">
                  {strategic.map((s, i) => {
                    const Icon = s.icon;
                    return (
                      <div key={i} data-testid={`strategic-${i}`}>
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 rounded-lg bg-[#F45B29]/10 border border-[#F45B29]/15 flex items-center justify-center text-[#F45B29] flex-shrink-0">
                            <Icon size={14} />
                          </div>
                          <p className="text-sm text-[#C9C9C9] font-medium flex-1">{s.title}</p>
                          <span className="text-xs font-bold text-white">{s.progress}%</span>
                        </div>
                        <div className="ml-11 h-1 bg-white/[0.04] rounded-full overflow-hidden">
                          <motion.div
                            className="h-full rounded-full bg-gradient-to-r from-[#F45B29] to-[#FF9F45]"
                            initial={{ width: 0 }}
                            whileInView={{ width: `${s.progress}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: i * 0.1, ease: 'easeOut' }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Upcoming Milestones */}
              <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-b from-[#111111] to-[#0A0A0A] p-6">
                <div className="flex items-center justify-between mb-5">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#6A6A6A] font-bold">Upcoming Milestones</p>
                  <Link to="/roadmap" className="text-[10px] uppercase tracking-wider text-[#F45B29] font-bold flex items-center gap-1 hover:text-[#FF9F45]">
                    View roadmap <ArrowRight size={10} />
                  </Link>
                </div>
                <div className="space-y-3">
                  {milestones.map((m, i) => (
                    <div key={i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/[0.03] transition-colors group cursor-default" data-testid={`milestone-${i}`}>
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl border border-[#F45B29]/20 bg-[#F45B29]/08 flex flex-col items-center justify-center">
                        <span className="text-[8px] uppercase tracking-wider text-[#F45B29] font-bold">{m.month}</span>
                        <span className="text-lg font-bold text-white leading-none">{m.day}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white font-semibold truncate group-hover:text-[#FF9F45] transition-colors">{m.title}</p>
                        <p className="text-[11px] text-[#6A6A6A] mt-0.5">{m.tag}</p>
                      </div>
                      <Calendar size={14} className="text-[#6A6A6A] flex-shrink-0" />
                    </div>
                  ))}
                </div>

                {/* Activity feed below milestones */}
                <div className="mt-5 pt-5 border-t border-white/[0.04]">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#6A6A6A] font-bold mb-4">Live Activity</p>
                  <div className="space-y-3">
                    {activity.slice(0, 3).map((a, i) => {
                      const Icon = a.icon;
                      return (
                        <div key={i} className="flex gap-3" data-testid={`activity-${i}`}>
                          <div className="w-7 h-7 rounded-lg bg-white/[0.04] border border-white/5 flex items-center justify-center text-[#8A8A8A] flex-shrink-0">
                            <Icon size={12} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-[#C9C9C9] leading-snug">
                              <span className="text-white font-semibold">{a.who}</span> {a.what}
                            </p>
                            <p className="text-[10px] text-[#5A5A5A] mt-0.5">{a.when}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

            </div>
          </ScrollReveal>
        </div>

        {/* ── RIGHT SIDEBAR ── */}
        <div className="space-y-5">

          {/* Insights */}
          <ScrollReveal>
            <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-b from-[#111111] to-[#0A0A0A] p-5">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles size={13} className="text-[#F45B29]" />
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#6A6A6A] font-bold">Insights</p>
              </div>
              <div className="space-y-4">
                {insights.map((ins, i) => {
                  const Icon = ins.icon;
                  return (
                    <div key={i} className="flex gap-3 group" data-testid={`insight-${i}`}>
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: `${ins.color}15`, border: `1px solid ${ins.color}30` }}
                      >
                        <Icon size={14} style={{ color: ins.color }} />
                      </div>
                      <div>
                        <p className="text-[13px] text-white font-semibold leading-snug">{ins.title}</p>
                        <p className="text-[11px] text-[#6A6A6A] mt-0.5">{ins.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Link to="/admin" className="mt-4 flex items-center gap-1 text-[11px] text-[#F45B29] font-bold uppercase tracking-wider hover:text-[#FF9F45]">
                View all insights <ArrowRight size={11} />
              </Link>
            </div>
          </ScrollReveal>

          {/* Initiative Spotlight */}
          <ScrollReveal delay={0.08}>
            <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-b from-[#111111] to-[#0A0A0A] p-5 overflow-hidden relative">
              <div className="absolute -top-16 -right-16 w-48 h-48 bg-[#F45B29]/[0.06] rounded-full blur-3xl" />
              <div className="relative">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#6A6A6A] font-bold mb-4">Initiative Spotlight</p>

                {initiatives.map((init, i) => (
                  <div key={i} className={i > 0 ? 'mt-5 pt-5 border-t border-white/[0.04]' : ''} data-testid={`initiative-${i}`}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="text-[13px] font-bold text-white leading-snug">{init.name}</p>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md flex-shrink-0 ${
                        i === 0 ? 'bg-[#F45B29]/15 text-[#F45B29] border border-[#F45B29]/30' : 'bg-white/5 text-[#8A8A8A] border border-white/10'
                      }`}>
                        {init.status}
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex-1 h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: `linear-gradient(90deg, ${init.tone}, ${init.tone}aa)` }}
                          initial={{ width: 0 }}
                          whileInView={{ width: `${init.progress}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1, ease: 'easeOut', delay: 0.2 + i * 0.1 }}
                        />
                      </div>
                      <span className="text-xs font-bold text-white">{init.progress}%</span>
                    </div>

                    <p className="text-[11px] text-[#6A6A6A]">
                      Day <span className="text-white font-semibold">{init.day}</span> of {init.total} · Design phase complete
                    </p>

                    {i === 0 && (
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex -space-x-2">
                          {['MC','DP','IW','SL'].map((initials, j) => (
                            <div key={j} className="w-7 h-7 rounded-full border-2 border-[#0A0A0A] bg-gradient-to-br from-[#F45B29] to-[#FF9F45] flex items-center justify-center text-[8px] font-bold text-white">
                              {initials}
                            </div>
                          ))}
                          <div className="w-7 h-7 rounded-full border-2 border-[#0A0A0A] bg-white/10 flex items-center justify-center text-[8px] text-[#8A8A8A] font-bold">+6</div>
                        </div>
                        <Link to="/admin/projects" className="text-[11px] text-[#F45B29] font-bold flex items-center gap-1 hover:text-[#FF9F45]">
                          View <ArrowRight size={11} />
                        </Link>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Quick links */}
          <ScrollReveal delay={0.12}>
            <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-b from-[#111111] to-[#0A0A0A] p-5">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#6A6A6A] font-bold mb-3">Quick access</p>
              <div className="space-y-1">
                {[
                  { label: 'Client approvals', to: '/admin/approvals', icon: CheckCircle2, count: 3 },
                  { label: 'Open requests', to: '/admin/requests', icon: MessageSquare, count: 7 },
                  { label: 'Project updates', to: '/admin/updates', icon: Activity, count: null },
                ].map((link, i) => {
                  const Icon = link.icon;
                  return (
                    <Link key={i} to={link.to}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.04] transition-colors group"
                      data-testid={`quicklink-${i}`}
                    >
                      <Icon size={14} className="text-[#6A6A6A] group-hover:text-[#F45B29] transition-colors" />
                      <span className="flex-1 text-sm text-[#C9C9C9] group-hover:text-white transition-colors">{link.label}</span>
                      {link.count !== null && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F45B29]/15 text-[#F45B29] border border-[#F45B29]/25">
                          {link.count}
                        </span>
                      )}
                      <ArrowRight size={12} className="text-[#3A3A3A] group-hover:text-[#6A6A6A] transition-colors" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>

        </div>
      </div>
    </PageContainer>
  );
};

export default AdminDashboard;
