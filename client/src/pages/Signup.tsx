import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Signup: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);

    const result = await signup(email, password);
    
    if (result.success) {
      setSuccess(true);
    } else {
      setError(result.message);
    }
    
    setIsLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#F45B29]/5 via-transparent to-[#FF9F45]/5" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#F45B29]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#FF9F45]/10 rounded-full blur-3xl" />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md relative z-10 text-center"
        >
          <div className="glass-panel rounded-2xl p-10 shadow-2xl">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-20 h-20 rounded-full bg-[#F45B29]/10 border border-[#F45B29]/30 flex items-center justify-center mx-auto mb-6"
            >
              <CheckCircle2 size={40} className="text-[#F45B29]" />
            </motion.div>
            
            <h2 className="text-2xl font-bold text-white mb-3">Account Created!</h2>
            <p className="text-[#C9C9C9] mb-8">
              Your account is pending approval. An admin will review your request shortly.
            </p>
            
            <motion.button
              onClick={() => navigate('/login')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              data-testid="button-go-to-login"
              className="w-full py-3 px-4 brand-gradient text-white font-semibold rounded-xl shadow-lg shadow-[#F45B29]/20 hover:shadow-[#F45B29]/30 transition-all flex items-center justify-center gap-2"
            >
              Go to Login
              <ArrowRight size={18} />
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#F45B29]/5 via-transparent to-[#FF9F45]/5" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#F45B29]/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#FF9F45]/10 rounded-full blur-3xl" />
      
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
            <div className="w-12 h-12 rounded-xl brand-gradient flex items-center justify-center shadow-lg shadow-[#F45B29]/20">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="3" width="8" height="8" rx="2" fill="white"/>
                <rect x="13" y="3" width="8" height="8" rx="2" fill="white"/>
                <rect x="3" y="13" width="8" height="8" rx="2" fill="white"/>
                <rect x="13" y="13" width="8" height="8" rx="2" fill="white" fillOpacity="0.5"/>
              </svg>
            </div>
            <div className="flex flex-col items-start">
              <span className="text-2xl font-bold text-white tracking-tight">NEXUS</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#8A8A8A] font-bold">AI ASSETS</span>
            </div>
          </motion.div>
          <h1 className="text-3xl font-bold text-white mb-2">Create Account</h1>
          <p className="text-[#C9C9C9]">Join us and start building your SaaS</p>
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
                  placeholder="Create a strong password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8A8A8A] hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#C9C9C9] mb-2">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                data-testid="input-confirm-password"
                className="w-full px-4 py-3 bg-[#0A0A0A] border border-white/10 rounded-xl text-white placeholder-[#8A8A8A] focus:outline-none focus:border-[#F45B29]/50 focus:ring-1 focus:ring-[#F45B29]/50 transition-all"
                placeholder="Confirm your password"
              />
            </div>

            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              data-testid="button-signup"
              className="w-full py-3 px-4 brand-gradient text-white font-semibold rounded-xl shadow-lg shadow-[#F45B29]/20 hover:shadow-[#F45B29]/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>
                  Create Account
                  <ArrowRight size={18} />
                </>
              )}
            </motion.button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-[#C9C9C9] text-sm">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-[#F45B29] hover:text-[#FF9F45] font-medium transition-colors"
                data-testid="link-login"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 p-4 bg-[#F45B29]/5 rounded-xl border border-[#F45B29]/10"
        >
          <p className="text-xs text-[#F45B29]/80 text-center">
            New accounts require admin approval before you can access the dashboard.
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Signup;
