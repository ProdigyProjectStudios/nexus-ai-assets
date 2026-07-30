import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Paperclip, Image as ImageIcon, MoreVertical, ArrowLeft, Loader2, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { io, Socket } from 'socket.io-client';
import Button from '../../components/ui/Button';
import { cn } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../lib/api';
import { format } from 'date-fns';

interface Message {
  id: string;
  projectId: string;
  fromUserId: string;
  type: 'text' | 'audio' | 'video';
  text?: string;
  fileUrl?: string;
  createdAt: string;
  readAt?: string;
  isAI?: boolean;
}

interface Project {
  id: string;
  _id?: string;
  name: string;
  clientId: string;
}

type ConnectionStatus = 'connecting' | 'connected' | 'disconnected';

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isAITyping, setIsAITyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom, isAITyping]);

  useEffect(() => {
    const initializeChat = async () => {
      try {
        const token = localStorage.getItem('nexus_token');
        if (!token) {
          console.error('No token found');
          setIsLoading(false);
          return;
        }

        const { projects } = await api.client.getProjects();
        if (!projects || projects.length === 0) {
          console.error('No projects found');
          setIsLoading(false);
          return;
        }

        const userProject = projects[0];
        const projId = userProject.id || userProject._id;
        setProject(userProject);

        const { messages: chatHistory } = await api.chat.getMessages(projId);
        setMessages(chatHistory || []);

        const socket = io({
          auth: { token },
          transports: ['websocket', 'polling'],
        });

        socketRef.current = socket;

        socket.on('connect', () => {
          console.log('Socket connected');
          setConnectionStatus('connected');
          socket.emit('joinProject', { projectId: projId });
        });

        socket.on('disconnect', () => {
          console.log('Socket disconnected');
          setConnectionStatus('disconnected');
        });

        socket.on('connect_error', (error) => {
          console.error('Socket connection error:', error);
          setConnectionStatus('disconnected');
        });

        socket.on('joinedProject', (data) => {
          console.log('Joined project room:', data);
        });

        socket.on('chat:message', (newMessage: Message) => {
          setMessages(prev => {
            const exists = prev.some(m => m.id === newMessage.id);
            if (exists) return prev;
            return [...prev, newMessage];
          });
        });

        socket.on('error', (error) => {
          console.error('Socket error:', error);
        });

        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing chat:', error);
        setIsLoading(false);
      }
    };

    initializeChat();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, []);

  const handleSend = useCallback(async () => {
    if (!inputValue.trim() || !project) return;
    
    const projId = project.id || project._id || '';
    if (!projId) return;
    
    const messageText = inputValue.trim();
    
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      projectId: projId || '',
      fromUserId: user?.id || '',
      type: 'text',
      text: messageText,
      createdAt: new Date().toISOString(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    
    if (socketRef.current) {
      socketRef.current.emit('chat:message', {
        projectId: projId,
        type: 'text',
        text: messageText,
      });
    }
    
    setIsAITyping(true);
    
    try {
      const response = await api.ai.askSupport(projId, messageText);
      
      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        projectId: projId || '',
        fromUserId: 'ai-assistant',
        type: 'text',
        text: response.reply,
        createdAt: new Date().toISOString(),
        isAI: true,
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('AI response error:', error);
      const errorMessage: Message = {
        id: `ai-error-${Date.now()}`,
        projectId: projId || '',
        fromUserId: 'ai-assistant',
        type: 'text',
        text: "I'm having trouble connecting right now. Please try again in a moment.",
        createdAt: new Date().toISOString(),
        isAI: true,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsAITyping(false);
    }
  }, [inputValue, project, user]);

  const handleFileUpload = useCallback(async (file: File) => {
    if (!project) return;

    try {
      setIsUploading(true);
      
      const projId = project.id || project._id || '';
      if (!projId) return;
      
      const { uploadUrl, fileUrl } = await api.chat.getPresignedUrl(
        projId,
        file.name,
        file.type
      );

      await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      const messageType = file.type.startsWith('video/') ? 'video' : 
                          file.type.startsWith('audio/') ? 'audio' : 'text';

      socketRef.current?.emit('chat:message', {
        projectId: projId,
        type: messageType,
        fileUrl: fileUrl,
      });

      setIsUploading(false);
    } catch (error) {
      console.error('File upload error:', error);
      setIsUploading(false);
    }
  }, [project]);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
    e.target.value = '';
  }, [handleFileUpload]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatMessageTime = (dateString: string) => {
    try {
      return format(new Date(dateString), 'h:mm a');
    } catch {
      return '';
    }
  };

  const isOwnMessage = (msg: Message) => {
    return user?.id === msg.fromUserId && !msg.isAI;
  };
  
  const isAIMessage = (msg: Message) => {
    return msg.isAI || msg.fromUserId === 'ai-assistant';
  };

  const ConnectionIndicator = () => {
    switch (connectionStatus) {
      case 'connected':
        return (
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 bg-green-500 rounded-full" />
            <span className="text-[10px] text-green-500 font-medium">Online</span>
          </div>
        );
      case 'connecting':
        return (
          <div className="flex items-center gap-1.5">
            <Loader2 className="w-2.5 h-2.5 animate-spin text-yellow-400" />
            <span className="text-[10px] text-yellow-400 font-medium">Connecting...</span>
          </div>
        );
      case 'disconnected':
        return (
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 bg-red-500 rounded-full" />
            <span className="text-[10px] text-red-400 font-medium">Offline</span>
          </div>
        );
    }
  };

  const renderMessageContent = (msg: Message) => {
    if (msg.type === 'text' && msg.text) {
      return <p className="break-words whitespace-pre-wrap">{msg.text}</p>;
    }

    if (msg.type === 'video' && msg.fileUrl) {
      return (
        <video 
          src={msg.fileUrl} 
          controls 
          className="max-w-full rounded-lg"
          style={{ maxHeight: '300px' }}
        />
      );
    }

    if (msg.type === 'audio' && msg.fileUrl) {
      return (
        <audio src={msg.fileUrl} controls className="max-w-full" />
      );
    }

    if (msg.fileUrl) {
      return (
        <a 
          href={msg.fileUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-[#F45B29] underline hover:text-[#FF9F45]"
        >
          View Attachment
        </a>
      );
    }

    return null;
  };

  if (isLoading) {
    return (
      <div className="chat-wrapper items-center justify-center md:flex md:p-6 lg:p-10">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="chat-wrapper md:p-6 lg:p-10">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        className="hidden"
        accept="image/*,video/*,audio/*"
      />
      
      <div className="flex flex-col h-full md:bg-surface/30 md:border md:border-white/10 md:rounded-2xl md:shadow-2xl overflow-hidden">
        <div className="h-14 md:h-16 border-b border-white/5 px-4 md:px-6 flex items-center justify-between bg-[#000]/80 backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate(-1)} 
              className="md:hidden text-gray-400 hover:text-white p-1 -ml-1"
              data-testid="button-back"
            >
              <ArrowLeft size={22} />
            </button>

            <div className="relative">
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center border border-orange-500/30">
                <Bot size={18} className="text-white" />
              </div>
              {connectionStatus === 'connected' && (
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-black" />
              )}
            </div>
            <div className="flex flex-col justify-center">
              <h3 className="text-white font-semibold text-sm leading-tight" data-testid="text-project-name">
                NEXUS AI Assistant
              </h3>
              <ConnectionIndicator />
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-gray-400 hover:text-white h-9 w-9"
            data-testid="button-menu"
          >
            <MoreVertical size={20} />
          </Button>
        </div>

        <div className="chat-messages-container p-4 md:p-6 space-y-4 bg-[#000]" style={{ paddingBottom: '100px' }}>
          {messages.length === 0 && !isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-500 to-orange-600 flex items-center justify-center mb-4">
                <Bot size={32} className="text-white" />
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">NEXUS AI Assistant</h3>
              <p className="text-gray-500 text-sm">Ask me anything about your project!</p>
            </div>
          )}
          
          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              const isOwn = isOwnMessage(msg);
              const isAI = isAIMessage(msg);
              return (
                <motion.div 
                  key={msg.id} 
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className={cn("flex w-full gap-2", isOwn ? "justify-end" : "justify-start")}
                  data-testid={`message-${msg.id}`}
                >
                  {isAI && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shrink-0">
                      <Bot size={14} className="text-white" />
                    </div>
                  )}
                  <div className={cn(
                    "max-w-[80%] md:max-w-[70%] rounded-[20px] p-3 md:p-4 text-[15px] leading-relaxed relative shadow-sm break-words",
                    isOwn 
                      ? "bg-orange-600 text-white rounded-tr-none shadow-[0_2px_8px_-2px_rgba(249,115,22,0.3)]"
                      : "bg-[#1A1A1A] text-gray-200 rounded-tl-none border border-white/5"
                  )}>
                    {renderMessageContent(msg)}
                    <span className={cn(
                      "text-[10px] mt-1.5 block font-medium opacity-70",
                      isOwn ? "text-white/80" : "text-gray-500"
                    )}>
                      {formatMessageTime(msg.createdAt)}
                    </span>
                  </div>
                </motion.div>
              );
            })}
            
            {isAITyping && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex w-full gap-2 justify-start"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shrink-0">
                  <Bot size={14} className="text-white" />
                </div>
                <div className="bg-[#1A1A1A] text-gray-200 rounded-[20px] rounded-tl-none border border-white/5 p-4">
                  <div className="flex gap-1.5">
                    <motion.div
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: 0 }}
                      className="w-2 h-2 rounded-full bg-orange-500"
                    />
                    <motion.div
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }}
                      className="w-2 h-2 rounded-full bg-orange-500"
                    />
                    <motion.div
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: 0.4 }}
                      className="w-2 h-2 rounded-full bg-orange-500"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-container border-t border-white/5">
          <div className="flex items-center gap-3 w-full">
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-full bg-[#1A1A1A] text-gray-400 hover:text-white shrink-0 h-11 w-11 min-w-[44px] border border-white/5"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || connectionStatus !== 'connected'}
              data-testid="button-attach"
            >
              {isUploading ? <Loader2 size={18} className="animate-spin" /> : <Paperclip size={18} />}
            </Button>

            <div className="flex-1 min-w-0 bg-[#1A1A1A] border border-white/10 rounded-full flex items-center px-4 py-2 focus-within:border-orange-500/50 transition-all">
              <input 
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything..."
                disabled={isAITyping}
                className="flex-1 min-w-0 bg-transparent border-none outline-none text-white placeholder-gray-500 text-[15px] py-1 disabled:opacity-50"
                data-testid="input-message"
              />
              <button 
                className="text-gray-400 hover:text-white p-1 transition-colors shrink-0 ml-1"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || connectionStatus !== 'connected'}
                data-testid="button-image"
              >
                <ImageIcon size={20} />
              </button>
            </div>
            
            <Button 
              onClick={handleSend}
              variant="primary" 
              size="icon" 
              disabled={!inputValue.trim() || isAITyping}
              className="rounded-full h-11 w-11 min-w-[44px] bg-orange-600 hover:bg-orange-500 border-none flex items-center justify-center disabled:opacity-50 shrink-0"
              data-testid="button-send"
            >
              {isAITyping ? (
                <Loader2 size={18} className="animate-spin text-white" />
              ) : (
                <Send size={18} className="text-white" fill="currentColor" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
