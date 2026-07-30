import React from 'react';
import { motion } from 'framer-motion';
import { Play, MessageSquare, Lock, CheckCircle2, Loader2 } from 'lucide-react';
import PageContainer from '../../components/common/PageContainer';
import SectionHeader from '../../components/common/SectionHeader';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { DEMO_ROADMAP, DemoRoadmapDay } from '../../lib/demoData';

const Roadmap: React.FC = () => {
  const updates = DEMO_ROADMAP;

  const getStatusBadge = (status: DemoRoadmapDay['status']) => {
    switch (status) {
      case 'done':
        return <Badge variant="success" className="flex items-center gap-1"><CheckCircle2 size={12} /> Done</Badge>;
      case 'in-progress':
        return <Badge variant="warning" className="animate-pulse">In Progress</Badge>;
      case 'pending':
      default:
        return <Badge variant="default" className="opacity-60">Pending</Badge>;
    }
  };

  const getCardStyles = (status: DemoRoadmapDay['status']) => {
    switch (status) {
      case 'done':
        return 'border-[#FF9F45]/30 bg-[#FF9F45]/5';
      case 'in-progress':
        return 'border-[#F45B29]/50 shadow-[0_0_30px_rgba(244,91,41,0.15)]';
      case 'pending':
      default:
        return 'opacity-70';
    }
  };

  return (
    <PageContainer>
      <SectionHeader 
        title="14-Day Sprint Roadmap" 
        subtitle="Follow the daily progress of your build." 
      />

      <div className="relative w-full">
        <div className="flex overflow-x-auto pb-8 gap-6 snap-x snap-mandatory scrollbar-hide mask-fade-right">
          {updates.map((item, index) => (
            <motion.div
              key={`day-${item.dayIndex}`}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: index * 0.04, duration: 0.4 }}
              className="snap-center shrink-0"
              data-testid={`roadmap-day-${item.dayIndex}`}
            >
              <Card className={`w-[280px] h-[380px] flex flex-col transition-all duration-300 ${getCardStyles(item.status)}`}>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm font-mono text-[#8A8A8A]">DAY {item.dayIndex.toString().padStart(2, '0')}</span>
                  {getStatusBadge(item.status)}
                </div>

                <h3 className={`text-xl font-bold mb-2 ${item.status === 'pending' ? 'text-[#8A8A8A]' : 'text-white'}`}>
                  {item.title}
                </h3>

                {item.description && (
                  <p className="text-sm text-[#C9C9C9] mb-4 line-clamp-2" data-testid={`notes-day-${item.dayIndex}`}>
                    {item.description}
                  </p>
                )}

                <div className="flex-1 rounded-lg bg-[#111111] border border-white/5 mb-4 relative overflow-hidden group cursor-pointer">
                  {item.status === 'pending' ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Lock size={32} className="text-[#8A8A8A]/50" />
                    </div>
                  ) : (
                    <>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        {item.videoUrl ? (
                          <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform border border-white/20">
                            <Play size={20} className="text-white fill-white ml-1" />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                            {item.status === 'done' ? (
                              <CheckCircle2 size={24} className="text-[#FF9F45]" />
                            ) : (
                              <Loader2 size={24} className="text-[#F45B29] animate-spin" />
                            )}
                          </div>
                        )}
                      </div>
                      <div className="absolute bottom-3 left-3 right-3">
                        <p className="text-xs text-[#C9C9C9]">Daily Update</p>
                        <p className="text-xs text-[#8A8A8A]">
                          {item.videoUrl ? 'Video available' : item.status === 'in-progress' ? 'In progress...' : 'Completed'}
                        </p>
                      </div>
                    </>
                  )}
                </div>

                <button 
                  disabled={item.status === 'pending'}
                  className={`w-full py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors ${
                    item.status === 'pending' 
                      ? 'bg-white/5 text-[#8A8A8A]/60 cursor-not-allowed' 
                      : item.status === 'done'
                      ? 'bg-[#FF9F45]/20 text-[#FF9F45] hover:bg-[#FF9F45]/30'
                      : 'bg-[#F45B29]/20 text-[#F45B29] hover:bg-[#F45B29]/30'
                  }`}
                  data-testid={`feedback-btn-day-${item.dayIndex}`}
                >
                  <MessageSquare size={16} />
                  {item.status === 'done' ? 'View Feedback' : item.status === 'in-progress' ? 'Give Feedback' : 'Locked'}
                </button>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </PageContainer>
  );
};

export default Roadmap;
