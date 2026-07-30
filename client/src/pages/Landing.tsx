import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Zap,
  Bot,
  MessageSquare,
  Map,
  CreditCard,
  Building2,
  ShieldCheck,
  Check,
  Star,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import NexusLogo from '../components/common/NexusLogo';

const Landing: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -100]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(user?.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const features = [
    {
      icon: <Map size={22} />,
      title: '14-Day Roadmaps',
      desc: 'Crystal-clear day-by-day delivery tracking with live status, notes, and video updates.',
    },
    {
      icon: <Bot size={22} />,
      title: 'AI Agent, On-Brand',
      desc: 'A custom GPT-4o assistant that knows your project, your data, and your tone.',
    },
    {
      icon: <MessageSquare size={22} />,
      title: 'Real-Time Chat',
      desc: 'Lightning-fast messaging with file uploads, presence, and intelligent auto-responses.',
    },
    {
      icon: <CreditCard size={22} />,
      title: 'Payment Tracking',
      desc: 'Stripe-ready invoicing with milestone-based releases and frictionless settlements.',
    },
    {
      icon: <Building2 size={22} />,
      title: 'White Label Ready',
      desc: 'Your brand, your colors, your domain. We disappear so you take all the credit.',
    },
    {
      icon: <ShieldCheck size={22} />,
      title: 'Enterprise Security',
      desc: 'Role-based access, JWT auth, encrypted at rest. Built for the boardroom.',
    },
  ];

  const stats = [
    { value: '14', label: 'Days to launch' },
    { value: '99.9%', label: 'Uptime SLA' },
    { value: '<200ms', label: 'API response' },
    { value: '24/7', label: 'AI support' },
  ];

  const steps = [
    {
      num: '01',
      title: 'Onboard in minutes',
      desc: 'Drop in your brief, connect your stack, and watch your client portal materialize.',
    },
    {
      num: '02',
      title: 'Ship in 14 days',
      desc: 'Daily updates, video walkthroughs, and a live roadmap keep momentum unstoppable.',
    },
    {
      num: '03',
      title: 'Scale without friction',
      desc: 'White-label everything. Your clients see you. We power the engine quietly.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white overflow-x-hidden relative">
      {/* Ambient gradient mesh */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-[#F45B29]/20 rounded-full blur-[160px]" />
        <div className="absolute top-1/3 right-0 w-[600px] h-[600px] bg-[#FF9F45]/15 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 left-0 w-[700px] h-[700px] bg-[#F16529]/10 rounded-full blur-[160px]" />
      </div>

      {/* Subtle grid overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Navigation */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-black/60 backdrop-blur-xl border-b border-white/5'
            : 'bg-transparent'
        }`}
        data-testid="nav-landing"
      >
        <div className="w-full px-6 py-4 grid grid-cols-3 items-center">
          <div className="flex justify-start">
            <Link to="/" className="flex items-center gap-3" data-testid="link-logo">
              <NexusLogo size={36} />
              <div className="flex flex-col items-start leading-none">
                <span className="text-base font-bold tracking-tight">NEXUS</span>
                <span className="text-[9px] uppercase tracking-[0.25em] text-[#8A8A8A] font-bold mt-0.5">
                  AI Assets
                </span>
              </div>
            </Link>
          </div>

          <div className="hidden md:flex items-center justify-center gap-8 text-sm text-[#C9C9C9]">
            <a href="#features" className="hover:text-white transition-colors" data-testid="link-features">
              Features
            </a>
            <a href="#how" className="hover:text-white transition-colors" data-testid="link-how">
              How it works
            </a>
            <a href="#pricing" className="hover:text-white transition-colors" data-testid="link-pricing">
              Pricing
            </a>
          </div>
          <div className="md:hidden" />

          <div className="flex items-center justify-end gap-3">
            <Link
              to="/login"
              className="hidden sm:inline-flex text-sm text-[#C9C9C9] hover:text-white transition-colors px-4 py-2"
              data-testid="link-login"
            >
              Sign in
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-white brand-gradient px-4 py-2.5 rounded-xl shadow-lg shadow-[#F45B29]/30 hover:shadow-[#F45B29]/50 hover:scale-[1.02] transition-all"
              data-testid="link-get-started"
            >
              Get started
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* Hero */}
      <motion.section
        style={{ y: heroY, opacity: heroOpacity }}
        className="relative z-10 pt-40 pb-32 px-6"
      >
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/[0.03] text-[11px] uppercase tracking-[0.2em] font-medium text-[#C9C9C9] mb-10"
            data-testid="badge-hero"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF9F45] animate-pulse" />
            <span>Now in private preview</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl md:text-7xl lg:text-[5.5rem] font-semibold tracking-[-0.03em] leading-[1.02] mb-8"
            data-testid="text-hero-title"
          >
            <span className="text-white">The quiet infrastructure</span>
            <br />
            <span className="text-white">behind </span>
            <span className="bg-gradient-to-r from-[#F45B29] via-[#FF9F45] to-[#F16529] bg-clip-text text-transparent italic pr-2 inline-block">
              exceptional
            </span>
            <span className="text-white"> work.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="text-lg md:text-xl text-[#9A9A9A] max-w-2xl mx-auto mb-12 leading-[1.6] font-light"
            data-testid="text-hero-sub"
          >
            Nexus composes roadmaps, conversations, and intelligence into a single, considered
            surface — so your craft speaks first, and the operations disappear.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16"
          >
            <Link
              to="/login"
              className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full brand-gradient text-white font-medium text-[15px] shadow-[0_8px_30px_rgb(244,91,41,0.3)] hover:shadow-[0_8px_40px_rgb(244,91,41,0.45)] transition-all"
              data-testid="button-hero-primary"
            >
              Request access
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-white/15 bg-white/[0.02] text-white font-medium text-[15px] hover:bg-white/[0.06] hover:border-white/25 transition-all"
              data-testid="button-hero-secondary"
            >
              Explore the portal
            </Link>
          </motion.div>

          {/* Floating product preview card */}
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto max-w-4xl"
          >
            <div className="absolute -inset-4 brand-gradient rounded-[2rem] blur-2xl opacity-30" />
            <div className="relative rounded-3xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl p-2 shadow-2xl">
              <div className="rounded-2xl bg-[#0A0A0A] border border-white/5 overflow-hidden">
                <div className="flex items-center gap-2 px-5 py-3 border-b border-white/5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
                  <div className="ml-3 text-xs text-[#8A8A8A]">nexus.ai/dashboard</div>
                </div>
                <div className="grid md:grid-cols-3 gap-4 p-6">
                  {[
                    { label: 'Active days', value: '7 / 14', tone: 'orange' },
                    { label: 'Open tasks', value: '12', tone: 'white' },
                    { label: 'AI replies today', value: '38', tone: 'orange' },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-white/5 bg-white/[0.02] p-4 text-left"
                    >
                      <div className="text-xs text-[#8A8A8A] mb-1">{stat.label}</div>
                      <div
                        className={`text-2xl font-bold ${
                          stat.tone === 'orange'
                            ? 'bg-gradient-to-r from-[#F45B29] to-[#FF9F45] bg-clip-text text-transparent'
                            : 'text-white'
                        }`}
                      >
                        {stat.value}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="px-6 pb-6">
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm font-semibold text-white">14-Day Roadmap</div>
                      <div className="text-xs text-[#FF9F45]">50% complete</div>
                    </div>
                    <div className="grid grid-cols-14 gap-1.5" style={{ gridTemplateColumns: 'repeat(14, 1fr)' }}>
                      {Array.from({ length: 14 }).map((_, i) => (
                        <div
                          key={i}
                          className={`h-8 rounded-md ${
                            i < 7
                              ? 'bg-gradient-to-b from-[#F45B29] to-[#FF9F45]'
                              : 'bg-white/5 border border-white/5'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Trusted strip */}
      <section className="relative z-10 py-16 px-6 border-y border-white/5 bg-black/20 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto">
          <p className="text-center text-xs uppercase tracking-[0.3em] text-[#8A8A8A] mb-8">
            Powering studios, agencies & solo operators
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 opacity-60">
            {['LUMEN', 'NORTHFIELD', 'CIPHER&CO', 'ATLAS LABS', 'KAIRO', 'STUDIO 88'].map((name) => (
              <span
                key={name}
                className="text-lg font-bold tracking-[0.15em] text-[#C9C9C9] hover:text-white transition-colors"
                data-testid={`logo-${name}`}
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
            className="text-center mb-20"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs text-[#FF9F45] mb-6">
              <Zap size={12} />
              Everything you need
            </div>
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              An obsession with{' '}
              <span className="bg-gradient-to-r from-[#F45B29] to-[#FF9F45] bg-clip-text text-transparent">
                the details
              </span>
            </h2>
            <p className="text-lg text-[#C9C9C9] max-w-2xl mx-auto">
              Every pixel, every interaction, every micro-animation engineered to make your clients
              say "wow" before they say "approved."
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                className="group relative rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-white/[0.01] p-7 hover:border-[#F45B29]/30 transition-all overflow-hidden"
                data-testid={`card-feature-${i}`}
              >
                <div className="absolute -top-20 -right-20 w-40 h-40 brand-gradient rounded-full blur-3xl opacity-0 group-hover:opacity-30 transition-opacity duration-500" />
                <div className="relative">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F45B29]/20 to-[#FF9F45]/10 border border-[#F45B29]/20 flex items-center justify-center text-[#FF9F45] mb-5">
                    {f.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-[#C9C9C9] leading-relaxed">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative z-10 py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="text-center"
                data-testid={`stat-${i}`}
              >
                <div className="text-4xl md:text-6xl font-bold mb-2 bg-gradient-to-b from-white to-[#C9C9C9] bg-clip-text text-transparent">
                  {s.value}
                </div>
                <div className="text-xs uppercase tracking-[0.2em] text-[#8A8A8A]">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative z-10 py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              From kickoff to{' '}
              <span className="bg-gradient-to-r from-[#F45B29] to-[#FF9F45] bg-clip-text text-transparent">
                applause
              </span>
              .
            </h2>
            <p className="text-lg text-[#C9C9C9] max-w-2xl mx-auto">
              Three frictionless steps. Zero meetings about meetings.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 relative">
            <div className="hidden md:block absolute top-12 left-[16.66%] right-[16.66%] h-px bg-gradient-to-r from-transparent via-[#F45B29]/40 to-transparent" />
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                className="relative text-center px-4"
                data-testid={`step-${i}`}
              >
                <div className="relative w-24 h-24 mx-auto mb-6">
                  <div className="absolute inset-0 brand-gradient rounded-full blur-xl opacity-40" />
                  <div className="relative w-full h-full rounded-full border border-[#F45B29]/40 bg-[#0A0A0A] flex items-center justify-center text-2xl font-bold bg-gradient-to-r from-[#F45B29] to-[#FF9F45] bg-clip-text text-transparent">
                    {step.num}
                  </div>
                </div>
                <h3 className="text-2xl font-semibold text-white mb-3">{step.title}</h3>
                <p className="text-[#C9C9C9] leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="relative z-10 py-32 px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="max-w-4xl mx-auto"
        >
          <div className="relative rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.01] backdrop-blur-xl p-12 md:p-16">
            <div className="absolute -top-6 -left-6 w-12 h-12 brand-gradient rounded-2xl flex items-center justify-center shadow-2xl shadow-[#F45B29]/40">
              <Sparkles size={20} className="text-white" />
            </div>
            <div className="flex gap-1 mb-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={18} className="text-[#FF9F45] fill-[#FF9F45]" />
              ))}
            </div>
            <p className="text-2xl md:text-3xl font-medium text-white leading-relaxed mb-8">
              "The first portal that made my clients feel like they were inside a Spotify launch.
              We closed three retainers in the first month — Nexus paid for itself before our coffee
              went cold."
            </p>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full brand-gradient flex items-center justify-center text-white font-bold">
                MR
              </div>
              <div>
                <div className="font-semibold text-white">Mara Reyes</div>
                <div className="text-sm text-[#8A8A8A]">Founder, Northfield Studio</div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Pricing teaser */}
      <section id="pricing" className="relative z-10 py-32 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              One plan. <span className="bg-gradient-to-r from-[#F45B29] to-[#FF9F45] bg-clip-text text-transparent">Zero gotchas.</span>
            </h2>
            <p className="text-lg text-[#C9C9C9]">Charge what you're worth. We'll handle the rest.</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative rounded-3xl border border-[#F45B29]/30 bg-gradient-to-br from-[#F45B29]/10 via-transparent to-[#FF9F45]/5 backdrop-blur-xl p-10 md:p-14 max-w-2xl mx-auto overflow-hidden"
          >
            <div className="absolute -top-32 -right-32 w-64 h-64 brand-gradient rounded-full blur-3xl opacity-30" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F45B29]/20 border border-[#F45B29]/40 text-xs font-semibold text-[#FF9F45] mb-6">
                <Sparkles size={12} />
                Founder pricing — limited
              </div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-6xl font-bold text-white">$149</span>
                <span className="text-[#C9C9C9]">/ month</span>
              </div>
              <p className="text-[#C9C9C9] mb-8">Unlimited clients. Unlimited projects. Unlimited applause.</p>
              <ul className="space-y-3 mb-10">
                {[
                  'Unlimited client portals',
                  '14-day roadmap engine',
                  'GPT-4o AI agent included',
                  'White-label domain & branding',
                  'Stripe payments built-in',
                  'Priority support, real humans',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-[#C9C9C9]">
                    <div className="w-5 h-5 rounded-full bg-[#F45B29]/20 border border-[#F45B29]/40 flex items-center justify-center flex-shrink-0">
                      <Check size={12} className="text-[#FF9F45]" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                to="/login"
                className="group flex items-center justify-center gap-2 w-full py-4 rounded-2xl brand-gradient text-white font-semibold shadow-2xl shadow-[#F45B29]/40 hover:shadow-[#F45B29]/60 hover:scale-[1.02] transition-all"
                data-testid="button-pricing-cta"
              >
                Start free trial
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 py-32 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-5xl mx-auto text-center relative"
        >
          <div className="absolute inset-0 brand-gradient rounded-[3rem] blur-3xl opacity-20" />
          <div className="relative rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.01] backdrop-blur-xl p-16 md:p-24">
            <ChevronDown
              size={32}
              className="text-[#FF9F45] mx-auto mb-6 animate-bounce"
              style={{ animationDuration: '2s' }}
            />
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Ready to make your clients{' '}
              <span className="bg-gradient-to-r from-[#F45B29] to-[#FF9F45] bg-clip-text text-transparent">
                obsessed
              </span>
              ?
            </h2>
            <p className="text-lg text-[#C9C9C9] max-w-xl mx-auto mb-10">
              Spin up your first portal in under sixty seconds. No credit card. No setup fees. Just a
              cinematic experience your clients won't shut up about.
            </p>
            <Link
              to="/login"
              className="group inline-flex items-center gap-2 px-8 py-4 rounded-2xl brand-gradient text-white font-semibold text-lg shadow-2xl shadow-[#F45B29]/50 hover:shadow-[#F45B29]/70 hover:scale-[1.03] transition-all"
              data-testid="button-final-cta"
            >
              Launch my portal
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 px-6 py-12">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <NexusLogo size={32} />
            <div className="flex flex-col items-start leading-none">
              <span className="text-sm font-bold tracking-tight">NEXUS</span>
              <span className="text-[8px] uppercase tracking-[0.25em] text-[#8A8A8A] font-bold mt-0.5">
                AI Assets
              </span>
            </div>
          </div>
          <div className="text-xs text-[#8A8A8A]">
            © {new Date().getFullYear()} Nexus AI Assets. Crafted with obsession.
          </div>
          <div className="flex items-center gap-6 text-xs text-[#8A8A8A]">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
