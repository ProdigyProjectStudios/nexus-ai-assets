import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, ArrowLeft, Loader2, Zap, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import NexusLogo from '../components/common/NexusLogo';

const DEMO_ADMIN = { email: 'admin@nexus.ai', password: 'admin123' };
const DEMO_CLIENT = { email: 'demo@nexus.ai', password: 'demo123' };

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<'admin' | 'client' | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    const result = await login(email, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
    setIsLoading(false);
  };

  const handleDemoLogin = async (type: 'admin' | 'client') => {
    setError('');
    setDemoLoading(type);
    const creds = type === 'admin' ? DEMO_ADMIN : DEMO_CLIENT;
    setEmail(creds.email);
    setPassword(creds.password);
    const result = await login(creds.email, creds.password);
    if (result.success) {
      navigate(type === 'admin' ? '/admin' : '/dashboard');
    } else {
      setError(result.message || 'Demo login failed — please try again.');
    }
    setDemoLoading(null);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#F45B29]/5 via-transparent to-[#FF9F45]/5" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#F45B29]/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#FF9F45]/10 rounded-full blur-3xl" />

      <Link
        to="/"
        className="absolute top-6 left-6 z-20 inline-flex items-center gap-2 text-sm text-[#8A8A8A] hover:text-white transition-colors group"
        data-testid="link-back-home"
      >
        <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
        Back to home
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring' }}
            className="inline-flex items-center gap-3 mb-6"
          >
            <NexusLogo size={48} />
            <div className="flex flex-col items-start">
              <span className="text-2xl font-bold text-white tracking-tight">NEXUS</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#8A8A8A] font-bold">AI ASSETS</span>
            </div>
          </motion.div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome back</h1>
          <p className="text-[#C9C9C9]">Sign in to access your dashboard</p>
        </div>

        {/* One-click demo logins */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-4 grid grid-cols-2 gap-3"
        >
          <button
            type="button"
            onClick={() => handleDemoLogin('admin')}
            disabled={!!demoLoading || isLoading}
            data-testid="button-demo-admin"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-[#F45B29]/40 bg-[#F45B29]/10 text-[#F45B29] hover:bg-[#F45B29]/20 hover:border-[#F45B29]/60 transition-all text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {demoLoading === 'admin' ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Shield size={15} />
            )}
            Admin Demo
          </button>
          <button
            type="button"
            onClick={() => handleDemoLogin('client')}
            disabled={!!demoLoading || isLoading}
            data-testid="button-demo-client"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-white/20 bg-white/5 text-white hover:bg-white/10 hover:border-white/30 transition-all text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {demoLoading === 'client' ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Zap size={15} />
            )}
            Client Demo
          </button>
        </motion.div>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-xs text-[#8A8A8A]">or sign in manually</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <div className="glass-panel rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm"
                data-testid="error-message"
              >
                {error}
              </motion.div>
            )}

            <div>
              <label className="block text-sm font-medium text-[#C9C9C9] mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                data-testid="input-email"
                className="w-full px-4 py-3 bg-[#0A0A0A] border border-white/10 rounded-xl text-white placeholder-[#8A8A8A] focus:outline-none focus:border-[#F45B29]/50 focus:ring-1 focus:ring-[#F45B29]/50 transition-all"
                placeholder="you@company.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#C9C9C9] mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  data-testid="input-password"
                  className="w-full px-4 py-3 bg-[#0A0A0A] border border-white/10 rounded-xl text-white placeholder-[#8A8A8A] focus:outline-none focus:border-[#F45B29]/50 focus:ring-1 focus:ring-[#F45B29]/50 transition-all pr-12"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8A8A8A] hover:text-white transition-colors"
                  data-testid="button-toggle-password"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={isLoading || !!demoLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              data-testid="button-login"
              className="w-full py-3 px-4 brand-gradient text-white font-semibold rounded-xl shadow-lg shadow-[#F45B29]/20 hover:shadow-[#F45B29]/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}
            </motion.button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-[#C9C9C9] text-sm">
              Don't have an account?{' '}
              <Link
                to="/signup"
                className="text-[#F45B29] hover:text-[#FF9F45] font-medium transition-colors"
                data-testid="link-signup"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
