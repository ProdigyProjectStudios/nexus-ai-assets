import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Users, DollarSign, Briefcase, TrendingUp, ChevronDown, ChevronUp, Mail } from 'lucide-react';
import PageContainer from '../../components/common/PageContainer';
import SectionHeader from '../../components/common/SectionHeader';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import StatBlock from '../../components/common/StatBlock';
import { Skeleton } from '../../components/ui/skeleton';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';

interface Client {
  id: string;
  email: string;
  status: string;
  createdAt: string;
  projectCount?: number;
  projectsCount?: number;
  totalValue: number;
  totalPaid: number;
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active':
    case 'approved':
      return <Badge variant="success" data-testid="badge-status-active">Active</Badge>;
    case 'pending':
      return <Badge variant="warning" data-testid="badge-status-pending">Pending</Badge>;
    case 'inactive':
    case 'rejected':
      return <Badge variant="danger" data-testid="badge-status-inactive">Inactive</Badge>;
    default:
      return <Badge variant="outline" data-testid="badge-status-default">{status}</Badge>;
  }
};

const TableSkeleton: React.FC = () => (
  <div className="space-y-3">
    {[1, 2, 3, 4, 5].map((i) => (
      <div key={i} className="flex items-center gap-4 p-4">
        <Skeleton className="h-4 w-48 bg-white/5" />
        <Skeleton className="h-6 w-16 rounded-full bg-white/5" />
        <Skeleton className="h-4 w-12 bg-white/5" />
        <Skeleton className="h-4 w-24 bg-white/5" />
        <Skeleton className="h-4 w-24 bg-white/5" />
        <Skeleton className="h-4 w-28 bg-white/5" />
      </div>
    ))}
  </div>
);

const StatsSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
    {[1, 2, 3, 4].map((i) => (
      <Card key={i} className="p-6">
        <Skeleton className="h-4 w-24 mb-4 bg-white/5" />
        <Skeleton className="h-10 w-32 mb-2 bg-white/5" />
        <Skeleton className="h-4 w-20 bg-white/5" />
      </Card>
    ))}
  </div>
);

const EmptyState: React.FC = () => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="p-4 bg-white/5 rounded-2xl border border-white/10 mb-6">
      <Users size={32} className="text-gray-500" />
    </div>
    <h3 className="text-xl font-semibold text-white mb-2" data-testid="empty-state-title">No Clients Yet</h3>
    <p className="text-gray-500 max-w-md" data-testid="empty-state-description">
      When clients sign up and get approved, they'll appear here with their project information.
    </p>
  </div>
);

const ClientList: React.FC = () => {
  const [, setLocation] = useLocation();
  const [expandedClient, setExpandedClient] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'clients'],
    queryFn: () => api.admin.getClients(),
  });

  const clients: Client[] = data?.clients || [];

  const totalClients = clients.length;
  const activeClients = clients.filter(c => c.status.toLowerCase() === 'active' || c.status.toLowerCase() === 'approved').length;
  const totalRevenue = clients.reduce((sum, c) => sum + (c.totalPaid || 0), 0);
  const totalProjectValue = clients.reduce((sum, c) => sum + (c.totalValue || 0), 0);
  const totalProjects = clients.reduce((sum, c) => sum + (c.projectCount ?? c.projectsCount ?? 0), 0);

  const handleRowClick = (clientId: string) => {
    if (expandedClient === clientId) {
      setExpandedClient(null);
    } else {
      setExpandedClient(clientId);
    }
  };

  if (error) {
    return (
      <PageContainer>
        <SectionHeader title="Client Management" subtitle="View and manage all registered clients." />
        <Card className="p-8 text-center">
          <p className="text-rose-400" data-testid="error-message">Failed to load clients. Please try again.</p>
        </Card>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <SectionHeader title="Client Management" subtitle="View and manage all registered clients." />

      {isLoading ? (
        <StatsSkeleton />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatBlock 
            label="Total Clients" 
            value={totalClients.toString()} 
            icon={<Users size={18} />}
            delay={0}
          />
          <StatBlock 
            label="Active Clients" 
            value={activeClients.toString()} 
            icon={<TrendingUp size={18} />}
            trend={totalClients > 0 ? Math.round((activeClients / totalClients) * 100) : 0}
            trendLabel="of total"
            delay={100}
          />
          <StatBlock 
            label="Total Revenue" 
            value={formatCurrency(totalRevenue)} 
            icon={<DollarSign size={18} />}
            delay={200}
          />
          <StatBlock 
            label="Total Projects" 
            value={totalProjects.toString()} 
            icon={<Briefcase size={18} />}
            delay={300}
          />
        </div>
      )}

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton />
        ) : clients.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" data-testid="clients-table">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Client Email</th>
                  <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Projects</th>
                  <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Value</th>
                  <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Paid</th>
                  <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined Date</th>
                  <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right"></th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {clients.map((client) => (
                  <React.Fragment key={client.id}>
                    <tr 
                      className={cn(
                        "border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors cursor-pointer",
                        expandedClient === client.id && "bg-white/[0.03]"
                      )}
                      onClick={() => handleRowClick(client.id)}
                      data-testid={`row-client-${client.id}`}
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white/5 rounded-lg border border-white/10">
                            <Mail size={14} className="text-orange-500" />
                          </div>
                          <span className="text-white font-medium" data-testid={`text-email-${client.id}`}>{client.email}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6" data-testid={`cell-status-${client.id}`}>
                        {getStatusBadge(client.status)}
                      </td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center justify-center px-3 py-1 rounded-lg bg-white/5 text-white font-mono text-xs border border-white/10" data-testid={`text-projects-${client.id}`}>
                          {client.projectCount ?? client.projectsCount ?? 0}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-white font-mono" data-testid={`text-value-${client.id}`}>
                          {formatCurrency(client.totalValue || 0)}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-[#FF9F45] font-mono" data-testid={`text-paid-${client.id}`}>
                          {formatCurrency(client.totalPaid || 0)}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-gray-400" data-testid={`text-date-${client.id}`}>
                        {formatDate(client.createdAt)}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button 
                          className="text-gray-500 hover:text-white p-2 transition-colors"
                          data-testid={`button-expand-${client.id}`}
                        >
                          {expandedClient === client.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                      </td>
                    </tr>
                    {expandedClient === client.id && (
                      <tr className="bg-white/[0.02]" data-testid={`row-expanded-${client.id}`}>
                        <td colSpan={7} className="px-6 py-6">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Outstanding Balance</p>
                              <p className="text-xl font-semibold text-white font-mono">
                                {formatCurrency((client.totalValue || 0) - (client.totalPaid || 0))}
                              </p>
                            </div>
                            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Payment Progress</p>
                              <div className="flex items-center gap-3">
                                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-gradient-to-r from-[#F16529] to-[#FF9F45] rounded-full transition-all duration-500"
                                    style={{ 
                                      width: `${client.totalValue > 0 ? Math.min(100, (client.totalPaid / client.totalValue) * 100) : 0}%` 
                                    }}
                                  />
                                </div>
                                <span className="text-white font-mono text-sm">
                                  {client.totalValue > 0 ? Math.round((client.totalPaid / client.totalValue) * 100) : 0}%
                                </span>
                              </div>
                            </div>
                            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Quick Actions</p>
                              <button 
                                className="text-sm text-orange-500 hover:text-orange-400 transition-colors font-medium"
                                onClick={(e) => {
                                  e.stopPropagation();
                                }}
                                data-testid={`button-view-projects-${client.id}`}
                              >
                                View Projects →
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </PageContainer>
  );
};

export default ClientList;
