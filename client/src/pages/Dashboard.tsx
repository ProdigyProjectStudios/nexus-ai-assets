import React from 'react';
import { DollarSign, Users, Activity, Layers, ArrowRight } from 'lucide-react';
import PageContainer from '../components/common/PageContainer';
import SectionHeader from '../components/common/SectionHeader';
import StatBlock from '../components/common/StatBlock';
import Card from '../components/ui/Card';

const Dashboard: React.FC = () => {
  return (
    <PageContainer>
      <SectionHeader 
        title="Dashboard Overview" 
        subtitle="Real-time metrics and system performance."
        action={
          <button className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 transition-colors text-sm">
            <span>Export Report</span>
            <ArrowRight size={16} />
          </button>
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatBlock 
          label="Total Revenue" 
          value="$124,592.00" 
          trend={12.5} 
          trendLabel="vs last month"
          icon={<DollarSign size={20} />}
          delay={100}
        />
        <StatBlock 
          label="Active Users" 
          value="8,549" 
          trend={8.2} 
          trendLabel="vs last month"
          icon={<Users size={20} />}
          delay={200}
        />
        <StatBlock 
          label="System Health" 
          value="99.9%" 
          trend={0.1} 
          trendLabel="Uptime"
          icon={<Activity size={20} />}
          delay={300}
        />
        <StatBlock 
          label="Active Projects" 
          value="42" 
          trend={-2.4} 
          trendLabel="Completion rate"
          icon={<Layers size={20} />}
          delay={400}
        />
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart Area (Placeholder) */}
        <div className="lg:col-span-2">
          <Card className="h-[400px] flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-white">Revenue Analytics</h3>
              <select className="bg-white/5 border border-white/10 text-xs text-gray-400 rounded-md px-2 py-1 outline-none focus:border-primary/50">
                <option>Last 30 Days</option>
                <option>Last Quarter</option>
                <option>Year to Date</option>
              </select>
            </div>
            <div className="flex-1 flex items-center justify-center border border-dashed border-white/10 rounded-lg bg-white/[0.02]">
              <p className="text-gray-600 font-medium">Chart Visualization Placeholder</p>
            </div>
          </Card>
        </div>

        {/* Recent Activity / Side Panel */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-4 items-start pb-4 border-b border-white/5 last:border-0 last:pb-0">
                  <div className="w-8 h-8 rounded-full bg-surfaceHighlight flex items-center justify-center border border-white/10 shrink-0">
                    <span className="text-xs text-primary font-bold">JD</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-300">
                      <span className="text-white font-medium">John Doe</span> deployed a new version to <span className="text-primary">Staging</span>.
                    </p>
                    <span className="text-xs text-gray-600 mt-1 block">2 hours ago</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

           <Card glow="gold" className="relative overflow-hidden">
             <div className="relative z-10">
                <h3 className="text-lg font-bold text-white mb-1">Upgrade Plan</h3>
                <p className="text-sm text-gray-400 mb-4">Unlock advanced AI agents and unlimited projects.</p>
                <button className="w-full py-2 bg-secondary text-black font-bold rounded-lg hover:bg-yellow-400 transition-colors text-sm">
                  Upgrade Now
                </button>
             </div>
             {/* Decorative blob */}
             <div className="absolute -top-10 -right-10 w-32 h-32 bg-secondary/20 rounded-full blur-3xl pointer-events-none" />
           </Card>
        </div>
      </div>
    </PageContainer>
  );
};

export default Dashboard;
