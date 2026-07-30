import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, Check, Copy, ExternalLink, Loader2, Save, Image } from 'lucide-react';
import PageContainer from '../../components/common/PageContainer';
import SectionHeader from '../../components/common/SectionHeader';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import ProgressBar from '../../components/ui/ProgressBar';
import { DEMO_SETUP_ITEMS, DemoSetupItem } from '../../lib/demoData';

const Setup: React.FC = () => {
  const [setupItems, setSetupItems] = useState<DemoSetupItem[]>(DEMO_SETUP_ITEMS);
  const [inputValues, setInputValues] = useState<Record<string, string>>(
    () => Object.fromEntries(DEMO_SETUP_ITEMS.map(i => [i.id, i.value || '']))
  );
  const [savingItems, setSavingItems] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const completedCount = setupItems.filter(i => i.completed).length;
  const progress = setupItems.length > 0 ? Math.round((completedCount / setupItems.length) * 100) : 0;

  const handleInputChange = (itemId: string, value: string) => {
    setInputValues(prev => ({ ...prev, [itemId]: value }));
  };

  const saveItem = (item: DemoSetupItem) => {
    setSavingItems(prev => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setSetupItems(prev => prev.map(i =>
        i.id === item.id
          ? { ...i, value: inputValues[item.id] || '', completed: true, status: 'submitted' }
          : i
      ));
      setSavingItems(prev => ({ ...prev, [item.id]: false }));
    }, 500);
  };

  const toggleItem = (item: DemoSetupItem) => {
    if (item.completed) return;
    if (item.type === 'logo' && !item.fileUrl) {
      fileInputRef.current?.click();
      return;
    }
    saveItem(item);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, itemId: string) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    setSetupItems(prev => prev.map(i =>
      i.id === itemId ? { ...i, fileUrl: localUrl, completed: true, status: 'submitted' } : i
    ));
  };

  const getInputPlaceholder = (_type: string, label: string) => {
    switch (label) {
      case 'Brand Guidelines':
        return 'Describe your brand style, tone, and visual preferences...';
      case 'Brand Colors':
        return 'e.g., Primary: #F45B29, Secondary: #0A0A0A';
      case 'Domain Info':
        return 'e.g., mycompany.com or subdomain preferences';
      case 'Payment Setup':
        return 'e.g., Stripe Public Key: pk_live_...';
      case 'Analytics Account':
        return 'e.g., G-XXXXXXX or Plausible domain';
      default:
        return 'Enter your information...';
    }
  };

  return (
    <PageContainer>
      <SectionHeader 
        title="Setup & Onboarding" 
        subtitle="Complete these items to prepare your environment." 
      />

      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.45, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-white" data-testid="text-checklist-title">Onboarding Checklist</h3>
              <Badge variant={progress === 100 ? 'success' : 'warning'} data-testid="badge-pending-count">
                {setupItems.length - completedCount} Pending
              </Badge>
            </div>
            
            <div className="space-y-4">
              {setupItems.map((item, idx) => (
                <div 
                  key={item.id}
                  className="p-4 rounded-lg border border-white/10 hover:border-white/20 transition-colors bg-white/[0.02]"
                  data-testid={`setup-item-${idx}`}
                >
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => toggleItem(item)}
                      disabled={item.completed || savingItems[item.id]}
                      className="mt-0.5"
                      data-testid={`checkbox-item-${idx}`}
                    >
                      <div className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
                        item.completed 
                          ? 'bg-primary border-primary text-black' 
                          : 'border-gray-600 hover:border-primary'
                      }`}>
                        {savingItems[item.id] ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : item.completed ? (
                          <Check size={14} strokeWidth={3} />
                        ) : null}
                      </div>
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium mb-1 ${
                        item.completed ? 'text-gray-500 line-through' : 'text-gray-200'
                      }`} data-testid={`text-item-label-${idx}`}>
                        {item.label}
                      </p>
                      <p className="text-xs text-gray-500 mb-3" data-testid={`text-item-description-${idx}`}>
                        {item.description}
                      </p>
                      
                      {item.type === 'logo' ? (
                        <div className="space-y-2">
                          <input
                            ref={idx === 1 ? fileInputRef : undefined}
                            type="file"
                            accept="image/*,.svg,.png"
                            onChange={(e) => handleFileUpload(e, item.id)}
                            className="hidden"
                            data-testid={`input-file-${idx}`}
                          />
                          
                          {item.fileUrl ? (
                            <div className="flex items-center gap-3 p-3 rounded bg-white/5">
                              <Image size={20} className="text-primary" />
                              <span className="text-sm text-gray-300 truncate flex-1">
                                Logo uploaded successfully
                              </span>
                              <a
                                href={item.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline text-sm"
                              >
                                View
                              </a>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                const input = document.querySelector(`[data-testid="input-file-${idx}"]`) as HTMLInputElement;
                                input?.click();
                              }}
                              disabled={item.completed}
                              className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-gray-300 hover:bg-white/10 hover:border-primary/30 transition-colors disabled:opacity-50"
                              data-testid={`button-upload-${idx}`}
                            >
                              <UploadCloud size={16} />
                              Upload Logo File
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={inputValues[item.id] || ''}
                            onChange={(e) => handleInputChange(item.id, e.target.value)}
                            placeholder={getInputPlaceholder(item.type, item.label)}
                            disabled={item.completed}
                            className="flex-1 bg-background border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:border-primary/50 outline-none transition-all placeholder:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                            data-testid={`input-item-${idx}`}
                          />
                          {!item.completed && (
                            <button
                              onClick={() => saveItem(item)}
                              disabled={savingItems[item.id] || !inputValues[item.id]?.trim()}
                              className="px-4 py-2 bg-primary/20 border border-primary/30 rounded-lg text-primary hover:bg-primary/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                              data-testid={`button-save-${idx}`}
                            >
                              {savingItems[item.id] ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <Save size={16} />
                              )}
                              Save
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 pt-6 border-t border-white/5">
              <div className="flex justify-between text-xs text-gray-500 mb-2">
                <span>Progress</span>
                <span data-testid="text-progress-percentage">{progress}%</span>
              </div>
              <ProgressBar progress={progress} className="h-1.5" />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-dashed border-2 border-white/10 bg-transparent hover:bg-white/[0.02] transition-colors">
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 rounded-full bg-surfaceHighlight mb-4 flex items-center justify-center">
                <UploadCloud size={28} className="text-primary" />
              </div>
              <h4 className="text-white font-medium mb-1">Need Help?</h4>
              <p className="text-xs text-gray-500 max-w-[200px]">
                Contact our team if you need assistance with any setup items.
              </p>
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-white mb-4">Quick Links</h3>
            <div className="space-y-3">
              <a href="#" className="flex items-center justify-between p-3 rounded bg-white/5 hover:bg-white/10 transition-colors group" data-testid="link-staging-url">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center">
                    <Copy size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">Staging URL</p>
                    <p className="text-xs text-gray-500">nexus-staging.app</p>
                  </div>
                </div>
                <ExternalLink size={14} className="text-gray-500 group-hover:text-white" />
              </a>
              <a href="#" className="flex items-center justify-between p-3 rounded bg-white/5 hover:bg-white/10 transition-colors group" data-testid="link-figma-design">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-purple-500/20 text-purple-400 flex items-center justify-center">
                    <Copy size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">Figma Design</p>
                    <p className="text-xs text-gray-500">View source file</p>
                  </div>
                </div>
                <ExternalLink size={14} className="text-gray-500 group-hover:text-white" />
              </a>
            </div>
          </Card>
        </div>
      </motion.div>
    </PageContainer>
  );
};

export default Setup;
