import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Sparkles, Send, Loader2, User, ArrowLeft, Cpu } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const SUGGESTION_PROMPTS = [
  { title: 'Project progress', subtitle: 'How far along is my project?', prompt: "How far along is my project and what's left to do?" },
  { title: 'Payment status', subtitle: 'Check my payment balance', prompt: 'What is my payment status? How much have I paid and what is still pending?' },
  { title: 'Setup checklist', subtitle: 'Items I need to complete', prompt: 'What setup items do I still need to complete for my project?' },
  { title: 'Next milestone', subtitle: "What's coming up next?", prompt: 'What is the next milestone on my project roadmap?' },
];

const AIAgent: React.FC = () => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const projectId = 'demo';

  const askMutation = useMutation({
    mutationFn: (message: string) => api.ai.askSupport(projectId, message),
    onSuccess: (data) => {
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to get AI response');
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (messageText?: string) => {
    const text = messageText || query.trim();
    if (!text) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setQuery('');
    inputRef.current?.blur();
    askMutation.mutate(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestionClick = (prompt: string) => {
    handleSend(prompt);
  };

  const showSuggestions = messages.length === 0;

  return (
    <div className="chat-wrapper md:p-6 lg:p-10">
      {/* Ambient background glow - AI specific */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-gradient-to-b from-orange-500/8 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-0 w-[200px] h-[200px] bg-orange-600/5 rounded-full blur-3xl" />
      </div>

      <div className="relative flex flex-col h-full md:bg-[#0A0A0A]/60 md:backdrop-blur-xl md:border md:border-white/5 md:rounded-2xl md:shadow-2xl overflow-hidden max-w-4xl md:mx-auto">
        {/* Premium Header */}
        <div className="h-16 md:h-18 border-b border-orange-500/10 px-2 md:px-6 flex items-center gap-2 bg-gradient-to-r from-[#0A0A0A]/95 via-[#0D0D0D]/95 to-[#0A0A0A]/95 backdrop-blur-xl shrink-0 relative">
          {/* Subtle top border glow */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-orange-500/30 to-transparent" />
          
          <button 
            onClick={() => navigate(-1)} 
            className="md:hidden text-orange-500 p-1 hover:text-orange-400 transition-colors"
            style={{ filter: 'drop-shadow(0 0 8px rgba(244, 91, 41, 0.6))' }}
            data-testid="button-back"
          >
            <ArrowLeft size={24} />
          </button>

          {/* AI Avatar with glow ring */}
          <div className="relative">
            <div 
              className="w-10 h-10 md:w-11 md:h-11 rounded-xl bg-gradient-to-tr from-[#F16529] to-[#FF9F45] flex items-center justify-center"
              style={{ boxShadow: '0 0 20px rgba(244, 91, 41, 0.5), inset 0 1px 1px rgba(255,255,255,0.2)' }}
            >
              <Cpu size={20} className="text-white" />
            </div>
            {/* Online pulse */}
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-black" />
          </div>
          
          <div className="flex flex-col justify-center ml-2">
            <h3 className="text-white font-bold text-sm tracking-wide" data-testid="text-ai-title">
              NEXUS AI
            </h3>
            <span className="text-[10px] text-orange-400/80 font-medium tracking-wider uppercase">
              Project Assistant
            </span>
          </div>
          
          <div className="flex-1" />
          
          {askMutation.isPending && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                <Loader2 size={14} className="text-orange-500" />
              </motion.div>
              <span className="text-[10px] text-orange-400 font-medium uppercase tracking-wide">Processing</span>
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="chat-messages-container p-4 md:p-6 space-y-4 bg-transparent" style={{ paddingBottom: '100px' }}>
          <AnimatePresence mode="popLayout">
            {showSuggestions ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full flex flex-col items-center justify-center px-2 pt-6"
              >
                <div className="text-center mb-8">
                  {/* Large AI icon */}
                  <motion.div 
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#F16529] to-[#FF9F45] mx-auto flex items-center justify-center mb-4 relative"
                    style={{ boxShadow: '0 0 40px rgba(244, 91, 41, 0.4), 0 0 80px rgba(244, 91, 41, 0.2)' }}
                  >
                    <Cpu size={40} className="text-white" />
                    {/* Decorative ring */}
                    <div className="absolute inset-0 rounded-2xl border border-white/20" />
                  </motion.div>
                  <h3 className="text-2xl font-bold text-white mb-2">How can I help?</h3>
                  <p className="text-sm text-gray-500 max-w-sm">
                    I have access to your project data. Ask me anything.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                  {SUGGESTION_PROMPTS.map((suggestion, idx) => (
                    <motion.button
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      onClick={() => handleSuggestionClick(suggestion.prompt)}
                      whileTap={{ scale: 0.98 }}
                      data-testid={`button-suggestion-${idx}`}
                      className="text-left p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-orange-500/20 hover:bg-white/[0.04] active:bg-white/[0.06] transition-all group"
                    >
                      <span className="flex items-center gap-2 text-sm font-semibold text-white mb-1">
                        <Sparkles size={14} className="text-orange-500" style={{ filter: 'drop-shadow(0 0 4px rgba(244, 91, 41, 0.5))' }} />
                        {suggestion.title}
                      </span>
                      <span className="text-xs text-gray-500">{suggestion.subtitle}</span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <>
                {messages.map((message, idx) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {message.role === 'assistant' && (
                      <div 
                        className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#F16529] to-[#FF9F45] flex items-center justify-center shrink-0"
                        style={{ boxShadow: '0 0 12px rgba(244, 91, 41, 0.4)' }}
                      >
                        <Cpu size={14} className="text-white" />
                      </div>
                    )}
                    <div
                      data-testid={`message-${message.role}-${message.id}`}
                      className={`max-w-[80%] rounded-2xl p-4 text-[15px] leading-relaxed ${
                        message.role === 'user'
                          ? 'bg-orange-600 text-white rounded-tr-sm'
                          : 'bg-[#111111] text-gray-200 rounded-tl-sm border border-white/5'
                      }`}
                      style={message.role === 'assistant' ? { 
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03), 0 2px 8px rgba(0,0,0,0.3)'
                      } : {
                        boxShadow: '0 2px 12px rgba(244, 91, 41, 0.2)'
                      }}
                    >
                      <p className="break-words whitespace-pre-wrap">{message.content}</p>
                      <span className={`text-[10px] mt-2 block font-medium ${message.role === 'user' ? 'text-white/60' : 'text-gray-600'}`}>
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {message.role === 'user' && (
                      <div className="w-8 h-8 rounded-lg bg-[#1A1A1A] border border-white/10 flex items-center justify-center shrink-0">
                        <User size={14} className="text-gray-400" />
                      </div>
                    )}
                  </motion.div>
                ))}
                
                {/* Typing indicator */}
                {askMutation.isPending && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3 justify-start"
                  >
                    <div 
                      className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#F16529] to-[#FF9F45] flex items-center justify-center shrink-0"
                      style={{ boxShadow: '0 0 12px rgba(244, 91, 41, 0.4)' }}
                    >
                      <Cpu size={14} className="text-white" />
                    </div>
                    <div className="bg-[#111111] border border-white/5 rounded-2xl rounded-tl-sm px-5 py-4">
                      <div className="flex gap-1.5 items-center">
                        <motion.div
                          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                          className="w-2 h-2 rounded-full bg-orange-500"
                        />
                        <motion.div
                          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 1, repeat: Infinity, delay: 0.15 }}
                          className="w-2 h-2 rounded-full bg-orange-500"
                        />
                        <motion.div
                          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 1, repeat: Infinity, delay: 0.3 }}
                          className="w-2 h-2 rounded-full bg-orange-500"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Premium Input Bar */}
        <div className="chat-input-container border-t border-white/5 bg-gradient-to-t from-[#050505] to-transparent">
          <div className="flex items-center gap-3 w-full max-w-4xl mx-auto">
            <div 
              className="flex-1 min-w-0 bg-[#0D0D0D] border border-white/10 rounded-full flex items-center px-5 py-3 focus-within:border-orange-500/40 focus-within:bg-[#101010] transition-all"
              style={{ boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)' }}
            >
              <input 
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything..."
                disabled={askMutation.isPending}
                className="flex-1 min-w-0 bg-transparent border-none outline-none text-white placeholder-gray-600 text-[15px] disabled:opacity-50"
                data-testid="input-ai-query"
              />
            </div>
            
            <motion.button 
              onClick={() => handleSend()}
              disabled={!query.trim() || askMutation.isPending}
              whileTap={{ scale: 0.95 }}
              className="rounded-full h-12 w-12 min-w-[48px] bg-gradient-to-tr from-orange-600 to-orange-500 flex items-center justify-center disabled:opacity-40 shrink-0 transition-all hover:from-orange-500 hover:to-orange-400"
              style={{ boxShadow: query.trim() ? '0 0 20px rgba(244, 91, 41, 0.5)' : 'none' }}
              data-testid="button-send-ai"
            >
              {askMutation.isPending ? (
                <Loader2 size={20} className="animate-spin text-white" />
              ) : (
                <Send size={18} className="text-white ml-0.5" />
              )}
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAgent;
