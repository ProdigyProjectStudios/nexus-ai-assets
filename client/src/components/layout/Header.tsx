import React from 'react';
import { Bell, Search, Menu, ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  return (
    <header className="sticky top-0 z-30 h-24 w-full bg-[#0A0A0A]/80 backdrop-blur-xl border-b border-white/5">
      <div className="h-full px-8 lg:px-12 flex items-center justify-between">
        <div className="flex items-center gap-6 flex-1">
          <button 
            onClick={onMenuClick}
            className="lg:hidden p-2 -ml-2 text-[#8A8A8A] hover:text-white transition-colors"
          >
            <Menu size={24} />
          </button>
          
          <div className="relative hidden md:block w-full max-w-lg group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8A8A] group-focus-within:text-[#F45B29] transition-colors duration-300" size={18} />
            <motion.input 
              whileFocus={{ scale: 1.01, boxShadow: "0 0 25px -5px rgba(244,91,41,0.1)" }}
              transition={{ duration: 0.3 }}
              type="text"
              placeholder="Search projects, tasks, or agents..."
              className="w-full bg-[#111111] border border-white/5 rounded-2xl py-3 pl-12 pr-6 text-sm text-[#C9C9C9] placeholder-[#8A8A8A] focus:outline-none focus:border-[#F45B29]/30 focus:ring-1 focus:ring-[#F45B29]/30 transition-all shadow-inner"
            />
          </div>
        </div>

        <div className="flex items-center gap-8">
          <motion.button 
            whileHover={{ scale: 1.1, rotate: 10 }}
            whileTap={{ scale: 0.95 }}
            className="relative text-[#8A8A8A] hover:text-white transition-colors p-2"
          >
            <Bell size={22} />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#F45B29] rounded-full shadow-[0_0_10px_#F45B29] ring-2 ring-[#0A0A0A]" />
          </motion.button>
          
          <div className="h-8 w-[1px] bg-white/5" />

          <motion.div 
            whileHover={{ y: -1 }}
            className="flex items-center gap-4 cursor-pointer group"
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-white group-hover:text-[#F45B29] transition-colors tracking-wide">Alex Morgan</p>
              <p className="text-[11px] text-[#8A8A8A] uppercase tracking-wider font-medium">Senior Director</p>
            </div>
            <div className="relative">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="w-11 h-11 rounded-full bg-[#111111] border border-white/10 overflow-hidden shadow-lg group-hover:border-[#F45B29]/50 transition-colors"
              >
                 <img src="https://picsum.photos/100/100" alt="Profile" className="w-full h-full object-cover" />
              </motion.div>
              <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#FF9F45] border-2 border-[#0A0A0A] rounded-full shadow-[0_0_8px_#FF9F45]" />
            </div>
          </motion.div>
        </div>
      </div>
    </header>
  );
};

export default Header;
