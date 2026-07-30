import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Target,
  Zap,
  Calendar,
  FileText,
  MessageSquare,
  TrendingUp,
  Users,
  Flame,
  Bell,
  Download,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer';
import ScrollReveal from '../../components/common/ScrollReveal';
import Card from '../../components/ui/Card';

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

interface SparklineProps {
  values: number[];
  color?: string;
  className?: string;
}

const Sparkline: React.FC<SparklineProps> = ({ values, color = '#F45B29', className = '' }) => {
  const path = sparkPath(values);
  const area = `${path} L 100 32 L 0 32 Z`;
  const id = useMemo(() => `spark-${Math.random().toString(36).slice(2, 9)}`, []);
  return (
    <svg viewBox="0 0 100 32" className={className} preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const KpiCard: React.FC<{
  label: string;
  value: string;
  delta: string;
  trend: 'up' | 'down' | 'flat';
  spark: number[];
  icon: React.ReactNode;
  delay?: number;
}> = ({ label, value, delta, trend, spark, icon, delay = 0 }) => {
  const trendColor =
    trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-rose-400' : 'text-[#8A8A8A]';
  const sparkColor = trend === 'down' ? '#fb7185' : '#F45B29';
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay / 1000, ease: 'easeOut' }}
      className="relative rounded-2xl border border-white/[0.06] bg-gradient-to-b from-[#0E0E0E] to-[#080808] p-6 overflow-hidden group hover:border-white/[0.12] transition-colors"
    >
      <div className="absolute top-0 right-0 w-40 h-40 bg-[#F45B29]/[0.04] rounded-full blur-3xl group-hover:bg-[#F45B29]/[0.08] transition-all" />
      <div className="relative">
        <div className="flex items-start justify-between mb-6">
          <div className="text-[10px] uppercase tracking-[0.2em] text-[#8A8A8A] font-bold">{label}</div>
          <div className="w-9 h-9 rounded-xl bg-[#F45B29]/10 border border-[#F45B29]/20 flex items-center justify-center text-[#F45B29]">
            {icon}
          </div>
        </div>
        <div className="text-3xl font-bold text-white tracking-tight mb-1">{value}</div>
        <div className="flex items-center justify-between">
          <div className={`text-xs font-semibold flex items-center gap-1 ${trendColor}`}>
            {trend === 'up' && <ArrowUpRight size={12} />}
            {trend === 'down' && <ArrowUpRight size={12} className="rotate-90" />}
            <span>{delta}</span>
          </div>
          <div className="w-20 h-8">
            <Sparkline values={spark} color={sparkColor} />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const Overview: React.FC = () => {
  const project = {
    name: 'Helix — Brand Platform v2',
    code: 'HLX-024',
    status: 'In Active Sprint',
    progress: 64,
    daysElapsed: 9,
    totalDays: 14,
    startDate: 'Apr 28, 2026',
    targetDate: 'May 12, 2026',
    velocity: 1.2,
    budgetUsed: 0.72,
    budgetTotal: 48000,
  };

  const sprintDays = [
    { day: 1, status: 'done', label: 'Discovery & audit' },
    { day: 2, status: 'done', label: 'IA + sitemap' },
    { day: 3, status: 'done', label: 'Wireframe sprint' },
    { day: 4, status: 'done', label: 'Brand foundation' },
    { day: 5, status: 'done', label: 'Component library' },
    { day: 6, status: 'done', label: 'Hero + nav design' },
    { day: 7, status: 'done', label: 'Inner page design' },
    { day: 8, status: 'done', label: 'Motion language' },
    { day: 9, status: 'in_progress', label: 'Engineering kickoff' },
    { day: 10, status: 'pending', label: 'Frontend build I' },
    { day: 11, status: 'pending', label: 'Frontend build II' },
    { day: 12, status: 'pending', label: 'CMS integration' },
    { day: 13, status: 'pending', label: 'QA + polish' },
    { day: 14, status: 'pending', label: 'Launch' },
  ];

  const team = [
    { name: 'Maya Chen', role: 'Strategy lead', initials: 'MC', tone: '#F45B29' },
    { name: 'Devon Park', role: 'Design director', initials: 'DP', tone: '#FF9F45' },
    { name: 'Iris Walker', role: 'Engineering', initials: 'IW', tone: '#F16529' },
    { name: 'Sasha Lin', role: 'Producer', initials: 'SL', tone: '#FFB870' },
  ];

  const activity = [
    { type: 'milestone', who: 'Devon Park', what: 'shipped Day 8 — motion language', when: '12 min ago', icon: Sparkles },
    { type: 'comment', who: 'Maya Chen', what: 'commented on the hero variant', when: '1h ago', icon: MessageSquare },
    { type: 'file', who: 'Iris Walker', what: 'uploaded component-tokens.json', when: '3h ago', icon: FileText },
    { type: 'milestone', who: 'Sasha Lin', what: 'closed Day 7 — inner page design', when: 'Yesterday', icon: CheckCircle2 },
    { type: 'payment', who: 'Finance', what: 'released milestone 2 invoice', when: '2 days ago', icon: TrendingUp },
  ];

  const upcoming = [
    { title: 'Engineering kickoff sync', when: 'Today · 4:00 PM', tag: 'Meeting' },
    { title: 'Frontend build kickoff', when: 'Tomorrow', tag: 'Milestone' },
    { title: 'Mid-sprint review', when: 'Fri, May 8', tag: 'Review' },
  ];

  const files = [
    { name: 'Brand-system-v2.fig', size: '14.2 MB', when: '1h ago' },
    { name: 'Helix-roadmap.pdf', size: '2.1 MB', when: 'Yesterday' },
    { name: 'Tokens.json', size: '48 KB', when: '2 days ago' },
  ];

  const sprintPercent = Math.round((project.daysElapsed / project.totalDays) * 100);

  return (
    <PageContainer>
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10"
      >
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#8A8A8A] font-bold mb-2">{todayLong}</p>
          <h1 className="text-4xl font-bold text-white tracking-tight">
            {greeting()}, <span className="brand-gradient-text">Alex</span>
          </h1>
          <p className="text-[#C9C9C9] mt-2 text-sm">
            Your sprint is <span className="text-white font-medium">on track</span> — 5 milestones remaining this cycle.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            data-testid="button-notifications"
            className="w-10 h-10 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] flex items-center justify-center text-[#C9C9C9] hover:text-white transition-colors relative"
          >
            <Bell size={16} />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#F45B29] shadow-[0_0_8px_#F45B29]" />
          </button>
          <div className="flex items-center gap-3 pl-3 border-l border-white/10">
            <div className="text-right">
              <p className="text-sm font-medium text-white">Alex Rivera</p>
              <p className="text-[11px] text-[#8A8A8A]">Helix Studios · Founder</p>
            </div>
            <div className="w-10 h-10 rounded-full brand-gradient flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-[#F45B29]/30">
              AR
            </div>
          </div>
        </div>
      </motion.div>

      {/* Hero project card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.05 }}
        className="relative rounded-3xl border border-white/[0.06] bg-gradient-to-br from-[#121212] via-[#0C0C0C] to-[#080808] p-8 md:p-10 mb-8 overflow-hidden"
      >
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#F45B29]/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-[#FF9F45]/[0.06] rounded-full blur-3xl" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 mb-5">
              <span className="px-2.5 py-1 rounded-md bg-[#F45B29]/10 border border-[#F45B29]/20 text-[#F45B29] text-[10px] font-bold uppercase tracking-[0.2em]">
                {project.code}
              </span>
              <div className="flex items-center gap-1.5 text-xs text-[#C9C9C9]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse" />
                {project.status}
              </div>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-3" data-testid="text-project-name">
              {project.name}
            </h2>
            <p className="text-[#C9C9C9] text-base leading-relaxed max-w-xl mb-8">
              Day {project.daysElapsed} of {project.totalDays}. Design phase complete; engineering kickoff begins this
              afternoon. You're tracking <span className="text-white font-semibold">{project.velocity}× velocity</span>{' '}
              against the baseline.
            </p>

            <div className="flex flex-wrap gap-x-10 gap-y-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A8A8A] font-bold mb-1.5">Start</p>
                <p className="text-white font-medium" data-testid="text-start-date">{project.startDate}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A8A8A] font-bold mb-1.5">Target launch</p>
                <p className="text-white font-medium" data-testid="text-target-date">{project.targetDate}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A8A8A] font-bold mb-1.5">Project value</p>
                <p className="text-white font-medium">${project.budgetTotal.toLocaleString()}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-8">
              <Link
                to="/roadmap"
                className="inline-flex items-center gap-2 brand-gradient text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-lg shadow-[#F45B29]/30 hover:shadow-[#F45B29]/50 hover:scale-[1.02] transition-all"
                data-testid="link-view-roadmap"
              >
                View roadmap <ArrowRight size={14} />
              </Link>
              <Link
                to="/chat"
                className="inline-flex items-center gap-2 border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] text-white text-sm px-5 py-2.5 rounded-xl transition-colors"
                data-testid="link-message-team"
              >
                Message team
              </Link>
            </div>
          </div>

          {/* Progress ring */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="relative w-64 h-64">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
                <defs>
                  <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F16529" />
                    <stop offset="100%" stopColor="#FF9F45" />
                  </linearGradient>
                </defs>
                <circle cx="100" cy="100" r="86" stroke="rgba(255,255,255,0.06)" strokeWidth="10" fill="none" />
                <motion.circle
                  cx="100"
                  cy="100"
                  r="86"
                  stroke="url(#ring-grad)"
                  strokeWidth="10"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 86}
                  initial={{ strokeDashoffset: 2 * Math.PI * 86 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 86 * (1 - project.progress / 100) }}
                  transition={{ duration: 1.4, ease: 'easeOut', delay: 0.2 }}
                  style={{ filter: 'drop-shadow(0 0 12px rgba(244,91,41,0.5))' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#8A8A8A] font-bold mb-2">Sprint progress</p>
                <p className="text-6xl font-bold brand-gradient-text leading-none" data-testid="text-progress">
                  {project.progress}
                  <span className="text-2xl">%</span>
                </p>
                <p className="text-xs text-[#C9C9C9] mt-3">
                  Day <span className="text-white font-semibold">{project.daysElapsed}</span> of {project.totalDays}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <KpiCard
          label="Tasks completed"
          value="38 / 52"
          delta="+12 this week"
          trend="up"
          spark={[12, 18, 15, 22, 28, 31, 38]}
          icon={<CheckCircle2 size={16} />}
          delay={0}
        />
        <KpiCard
          label="Days remaining"
          value="5"
          delta="On schedule"
          trend="flat"
          spark={[14, 13, 12, 11, 9, 7, 5]}
          icon={<Clock size={16} />}
          delay={80}
        />
        <KpiCard
          label="Budget used"
          value={`${Math.round(project.budgetUsed * 100)}%`}
          delta="Under by 4%"
          trend="up"
          spark={[10, 18, 28, 39, 51, 62, 72]}
          icon={<Target size={16} />}
          delay={160}
        />
        <KpiCard
          label="Velocity"
          value={`${project.velocity}×`}
          delta="+0.2 vs last sprint"
          trend="up"
          spark={[0.8, 0.9, 1.0, 1.0, 1.1, 1.15, 1.2]}
          icon={<Flame size={16} />}
          delay={240}
        />
      </div>

      {/* Bento grid */}
      <ScrollReveal className="grid grid-cols-1 lg:grid-cols-12 gap-5" y={16} delay={0.05}>
        {/* Sprint timeline */}
        <Card className="lg:col-span-8 !p-0">
          <div className="p-7">
            <div className="flex items-center justify-between mb-7">
              <div>
                <h3 className="text-lg font-bold text-white tracking-tight">Sprint timeline</h3>
                <p className="text-xs text-[#8A8A8A] mt-1">14-day delivery cycle · {sprintPercent}% elapsed</p>
              </div>
              <Link
                to="/roadmap"
                className="text-xs text-[#F45B29] hover:text-[#FF9F45] font-semibold uppercase tracking-wider flex items-center gap-1"
                data-testid="link-roadmap-detail"
              >
                Detail <ArrowRight size={12} />
              </Link>
            </div>

            <div className="grid grid-cols-7 gap-2.5 mb-6">
              {sprintDays.map((d) => {
                const isDone = d.status === 'done';
                const isActive = d.status === 'in_progress';
                return (
                  <motion.div
                    key={d.day}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.02 * d.day }}
                    className={`relative aspect-square rounded-xl border flex flex-col items-center justify-center text-center group cursor-default ${
                      isDone
                        ? 'border-[#F45B29]/30 bg-[#F45B29]/10'
                        : isActive
                        ? 'border-[#FF9F45]/50 bg-gradient-to-br from-[#F45B29]/20 to-[#FF9F45]/10 shadow-[0_0_20px_-5px_rgba(244,91,41,0.5)]'
                        : 'border-white/5 bg-white/[0.02]'
                    }`}
                    data-testid={`sprint-day-${d.day}`}
                  >
                    {isActive && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#FF9F45] shadow-[0_0_8px_#FF9F45] animate-pulse" />
                    )}
                    <span
                      className={`text-[10px] uppercase tracking-wider font-bold ${
                        isDone || isActive ? 'text-[#FF9F45]' : 'text-[#5A5A5A]'
                      }`}
                    >
                      Day
                    </span>
                    <span
                      className={`text-lg font-bold leading-none mt-0.5 ${
                        isDone || isActive ? 'text-white' : 'text-[#5A5A5A]'
                      }`}
                    >
                      {d.day}
                    </span>
                    {isDone && <CheckCircle2 size={10} className="text-[#FF9F45] mt-1" />}
                  </motion.div>
                );
              })}
            </div>

            <div className="border-t border-white/5 pt-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F45B29]/20 to-[#FF9F45]/10 border border-[#FF9F45]/30 flex items-center justify-center text-[#FF9F45] flex-shrink-0">
                <Zap size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A8A8A] font-bold mb-1">Active today</p>
                <p className="text-white font-semibold truncate">Day 9 — Engineering kickoff</p>
                <p className="text-xs text-[#C9C9C9] mt-1">
                  Iris Walker is leading the handoff. Component tokens are ready for review.
                </p>
              </div>
              <div className="text-xs text-[#8A8A8A] whitespace-nowrap font-medium">In progress</div>
            </div>
          </div>
        </Card>

        {/* Activity feed */}
        <Card className="lg:col-span-4 !p-0">
          <div className="p-7">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white tracking-tight">Activity</h3>
              <span className="text-[10px] text-[#8A8A8A] uppercase tracking-wider font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live
              </span>
            </div>
            <div className="space-y-5">
              {activity.map((a, i) => {
                const Icon = a.icon;
                return (
                  <div key={i} className="flex gap-3 group" data-testid={`activity-item-${i}`}>
                    <div className="relative">
                      <div className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/5 flex items-center justify-center text-[#C9C9C9] group-hover:border-[#F45B29]/30 group-hover:text-[#F45B29] transition-colors">
                        <Icon size={14} />
                      </div>
                      {i < activity.length - 1 && (
                        <div className="absolute left-1/2 top-full w-px h-5 bg-white/5 -translate-x-1/2" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 pb-1">
                      <p className="text-sm text-[#C9C9C9] leading-snug">
                        <span className="text-white font-semibold">{a.who}</span> {a.what}
                      </p>
                      <p className="text-[11px] text-[#6A6A6A] mt-1">{a.when}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Pod / team */}
        <Card className="lg:col-span-4 !p-0">
          <div className="p-7">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white tracking-tight">Your pod</h3>
                <p className="text-xs text-[#8A8A8A] mt-1">4 specialists assigned</p>
              </div>
              <Users size={16} className="text-[#8A8A8A]" />
            </div>
            <div className="space-y-3">
              {team.map((m, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-2 -mx-2 rounded-xl hover:bg-white/[0.03] transition-colors"
                  data-testid={`team-member-${i}`}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0"
                    style={{ background: `linear-gradient(135deg, ${m.tone}, ${m.tone}99)` }}
                  >
                    {m.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-medium truncate">{m.name}</p>
                    <p className="text-[11px] text-[#8A8A8A] truncate">{m.role}</p>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Upcoming */}
        <Card className="lg:col-span-4 !p-0">
          <div className="p-7">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white tracking-tight">Upcoming</h3>
                <p className="text-xs text-[#8A8A8A] mt-1">Next 7 days</p>
              </div>
              <Calendar size={16} className="text-[#8A8A8A]" />
            </div>
            <div className="space-y-3">
              {upcoming.map((u, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:border-[#F45B29]/20 hover:bg-[#F45B29]/[0.04] transition-colors group cursor-pointer"
                  data-testid={`upcoming-item-${i}`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <p className="text-sm text-white font-semibold leading-snug">{u.title}</p>
                    <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-white/5 text-[#8A8A8A] font-bold flex-shrink-0">
                      {u.tag}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#8A8A8A]">{u.when}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Files */}
        <Card className="lg:col-span-4 !p-0">
          <div className="p-7">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white tracking-tight">Recent files</h3>
                <p className="text-xs text-[#8A8A8A] mt-1">Shared with your pod</p>
              </div>
              <FileText size={16} className="text-[#8A8A8A]" />
            </div>
            <div className="space-y-2">
              {files.map((f, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-2.5 -mx-2 rounded-xl hover:bg-white/[0.03] transition-colors group"
                  data-testid={`file-item-${i}`}
                >
                  <div className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/5 flex items-center justify-center text-[#C9C9C9] flex-shrink-0">
                    <FileText size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-medium truncate">{f.name}</p>
                    <p className="text-[11px] text-[#8A8A8A]">
                      {f.size} · {f.when}
                    </p>
                  </div>
                  <button
                    className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-lg bg-white/[0.04] hover:bg-[#F45B29]/10 hover:text-[#F45B29] text-[#8A8A8A] flex items-center justify-center"
                    data-testid={`button-download-${i}`}
                  >
                    <Download size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* AI nudge */}
        <Card className="lg:col-span-12 !p-0 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-[#F45B29]/[0.08] via-transparent to-[#FF9F45]/[0.08]" />
          <div className="absolute top-0 right-0 w-96 h-full bg-[#F45B29]/[0.06] blur-3xl" />
          <div className="relative p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl brand-gradient flex items-center justify-center text-white shadow-lg shadow-[#F45B29]/40 flex-shrink-0">
                <Sparkles size={20} />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF9F45] font-bold mb-1.5">AI insight</p>
                <h3 className="text-lg font-bold text-white tracking-tight mb-1">
                  Your sprint is pacing 18% ahead of similar projects
                </h3>
                <p className="text-sm text-[#C9C9C9] max-w-2xl">
                  Based on the past 30 client engagements at this stage, your team is shipping faster and burning less budget.
                  Want to ask the agent for a specific breakdown?
                </p>
              </div>
            </div>
            <Link
              to="/agent"
              className="inline-flex items-center gap-2 brand-gradient text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-lg shadow-[#F45B29]/30 hover:shadow-[#F45B29]/50 hover:scale-[1.02] transition-all whitespace-nowrap"
              data-testid="link-ask-ai"
            >
              Ask the agent <ArrowRight size={14} />
            </Link>
          </div>
        </Card>
      </ScrollReveal>
    </PageContainer>
  );
};

export default Overview;
