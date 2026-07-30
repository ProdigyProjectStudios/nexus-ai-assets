import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Map, 
  CreditCard, 
  MessageSquare, 
  Zap, 
  Bot, 
  LogOut,
  Settings,
  Users,
  Briefcase,
  FileEdit,
  Inbox,
  ShieldCheck,
  ChevronRight,
  Building2,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';
import NexusLogo from '../common/NexusLogo';

const CLIENT_NAV_ITEMS = [
  { label: 'Overview', icon: <LayoutDashboard size={18} />, href: '/dashboard' },
  { label: 'Setup', icon: <CheckSquare size={18} />, href: '/projects' },
  { label: 'Roadmap', icon: <Map size={18} />, href: '/roadmap' },
  { label: 'Payments', icon: <CreditCard size={18} />, href: '/payments' },
  { label: 'Chat', icon: <MessageSquare size={18} />, href: '/chat' },
  { label: 'Services', icon: <Zap size={18} />, href: '/services' },
  { label: 'White Label', icon: <Building2 size={18} />, href: '/white-label' },
  { label: 'AI Agent', icon: <Bot size={18} />, href: '/agent' },
  { label: 'Settings', icon: <Settings size={18} />, href: '/settings' },
];

const ADMIN_NAV_ITEMS = [
  { label: 'Dashboard', icon: <LayoutDashboard size={18} />, href: '/admin' },
  { label: 'Approvals', icon: <ShieldCheck size={18} />, href: '/admin/approvals' },
  { label: 'Clients', icon: <Users size={18} />, href: '/admin/clients' },
  { label: 'Projects', icon: <Briefcase size={18} />, href: '/admin/projects' },
  { label: 'Updates', icon: <FileEdit size={18} />, href: '/admin/updates' },
  { label: 'Requests', icon: <Inbox size={18} />, href: '/admin/requests' },
  { label: 'Settings', icon: <Settings size={18} />, href: '/admin/settings' },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mode?: 'client' | 'admin';
}

const EXPANDED_W = 280;
const COLLAPSED_W = 64;

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  collapsed,
  onToggleCollapse,
  mode = 'client',
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const navItems = mode === 'admin' ? ADMIN_NAV_ITEMS : CLIENT_NAV_ITEMS;

  const [isLg, setIsLg] = useState(() => window.innerWidth >= 1024);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handler = (e: MediaQueryListEvent) => setIsLg(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const effectiveCollapsed = isLg && collapsed;
  const sidebarWidth = effectiveCollapsed ? COLLAPSED_W : EXPANDED_W;

  return (
    <>
      {/* Mobile overlay backdrop */}
      <AnimatePresence>
        {isOpen && !isLg && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-40 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{
          x: isOpen || isLg ? 0 : -EXPANDED_W,
          width: sidebarWidth,
          opacity: isOpen || isLg ? 1 : 0.5,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className={cn(
          'fixed top-0 left-0 h-full bg-[#0A0A0A] border-r border-white/5 z-50 overflow-hidden',
          'lg:static flex flex-col shadow-2xl lg:shadow-none flex-shrink-0'
        )}
        style={{ willChange: 'width' }}
      >
        {/* Header — logo + collapse toggle */}
        <div className="h-[72px] flex items-center justify-between px-4 flex-shrink-0 relative">
          {/* Logo area */}
          <Link
            to={mode === 'admin' ? '/admin' : '/dashboard'}
            className="flex items-center gap-3 min-w-0 overflow-hidden"
            onClick={() => !isLg && onClose()}
          >
            <motion.div
              whileHover={{ scale: 1.05, rotate: 5 }}
              className="flex-shrink-0"
            >
              <NexusLogo size={36} glow={false} />
            </motion.div>

            <AnimatePresence initial={false}>
              {!effectiveCollapsed && (
                <motion.div
                  key="wordmark"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col overflow-hidden whitespace-nowrap"
                >
                  <span className="text-[15px] font-bold tracking-tight text-white leading-none">NEXUS</span>
                  <span className="text-[9px] uppercase tracking-[0.22em] text-[#8A8A8A] font-bold mt-0.5">
                    AI ASSETS
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>

          {/* Collapse toggle — desktop only */}
          {isLg && (
            <motion.button
              onClick={onToggleCollapse}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              title={effectiveCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={cn(
                'flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-lg',
                'text-[#8A8A8A] hover:text-white hover:bg-white/8 transition-colors',
                effectiveCollapsed && 'mx-auto'
              )}
              data-testid="button-toggle-sidebar"
            >
              {effectiveCollapsed
                ? <PanelLeftOpen size={15} />
                : <PanelLeftClose size={15} />
              }
            </motion.button>
          )}
        </div>

        {/* Divider */}
        <div className="mx-4 h-px bg-white/[0.04]" />

        {/* Nav items */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-2 space-y-0.5">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                title={effectiveCollapsed ? item.label : undefined}
                onClick={() => !isLg && onClose()}
                className="block relative group"
              >
                <motion.div
                  className={cn(
                    'relative flex items-center gap-3.5 rounded-xl transition-colors duration-200 border border-transparent',
                    effectiveCollapsed ? 'justify-center px-0 py-3' : 'px-3 py-3',
                    isActive ? 'text-white' : 'text-[#8A8A8A] hover:text-[#C9C9C9]'
                  )}
                  whileHover={{ x: effectiveCollapsed ? 0 : 3 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                  {/* Active background */}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavBackground"
                      className="absolute inset-0 bg-white/[0.04] border border-white/5 rounded-xl -z-10"
                      initial={false}
                    />
                  )}

                  {/* Active indicator bar */}
                  {isActive && !effectiveCollapsed && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute left-0 w-[3px] h-5 rounded-r-full bg-[#F45B29] shadow-[0_0_10px_rgba(244,91,41,0.6)]"
                    />
                  )}

                  {/* Icon */}
                  <span
                    className={cn(
                      'flex-shrink-0 transition-colors duration-200',
                      isActive
                        ? 'text-[#F45B29] drop-shadow-[0_0_6px_rgba(244,91,41,0.5)]'
                        : 'text-[#8A8A8A] group-hover:text-[#C9C9C9]'
                    )}
                  >
                    {item.icon}
                  </span>

                  {/* Label */}
                  <AnimatePresence initial={false}>
                    {!effectiveCollapsed && (
                      <motion.span
                        key="label"
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.18 }}
                        className={cn(
                          'font-medium text-sm tracking-wide flex-1 whitespace-nowrap overflow-hidden',
                          isActive && 'font-semibold'
                        )}
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* Chevron */}
                  <AnimatePresence initial={false}>
                    {isActive && !effectiveCollapsed && (
                      <motion.span
                        key="chevron"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-white/20 flex-shrink-0"
                      >
                        <ChevronRight size={13} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Link>
            );
          })}
        </div>

        {/* Footer — sign out */}
        <div className={cn('p-2 border-t border-white/[0.04]', effectiveCollapsed && 'flex justify-center')}>
          <motion.button
            onClick={handleLogout}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            data-testid="button-logout"
            title={effectiveCollapsed ? 'Sign Out' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-xl text-[#8A8A8A] hover:text-white',
              'hover:bg-white/5 border border-transparent hover:border-white/5 transition-all',
              effectiveCollapsed ? 'w-10 h-10 justify-center p-0' : 'w-full px-3 py-3'
            )}
          >
            <LogOut size={18} className="flex-shrink-0" />
            <AnimatePresence initial={false}>
              {!effectiveCollapsed && (
                <motion.span
                  key="signout-label"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.18 }}
                  className="text-sm font-medium tracking-wide whitespace-nowrap overflow-hidden"
                >
                  Sign Out
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
