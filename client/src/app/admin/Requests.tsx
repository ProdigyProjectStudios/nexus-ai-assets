import React, { useState, useEffect } from 'react';
import { Check, X, Loader2, Calendar, AlertCircle, FileText, MessageSquare, Target, Building2, Star, Globe, Briefcase, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import PageContainer from '../../components/common/PageContainer';
import SectionHeader from '../../components/common/SectionHeader';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { api } from '../../lib/api';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';

interface ServiceRequest {
  id: string;
  type: 'testimonial' | 'lead-gen' | 'white-label';
  status: 'pending' | 'approved' | 'rejected';
  payload: {
    quote?: string;
    rating?: number;
    permissionToUse?: boolean;
    niche?: string;
    targetMarket?: string;
    budgetRange?: string;
    goals?: string;
    brandName?: string;
    customDomain?: string;
    resellerPlan?: string;
    notes?: string;
  };
  adminNotes?: string;
  createdAt: string;
  projectId: string;
  projectName: string;
  clientId: string;
  clientEmail: string;
}

const TYPE_OPTIONS = [
  { value: 'all', label: 'All Types' },
  { value: 'testimonial', label: 'Testimonial' },
  { value: 'lead-gen', label: 'Lead-Gen' },
  { value: 'white-label', label: 'White-Label' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const TYPE_CONFIG: Record<string, { color: string; bgColor: string; icon: React.ReactNode }> = {
  testimonial: { 
    color: 'text-violet-400', 
    bgColor: 'bg-violet-500/10 border-violet-500/20',
    icon: <MessageSquare size={14} />
  },
  'lead-gen': { 
    color: 'text-[#F45B29]', 
    bgColor: 'bg-[#F45B29]/10 border-[#F45B29]/20',
    icon: <Target size={14} />
  },
  'white-label': { 
    color: 'text-amber-400', 
    bgColor: 'bg-amber-500/10 border-amber-500/20',
    icon: <Building2 size={14} />
  },
};

const Requests: React.FC = () => {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());
  const [adminNotesMap, setAdminNotesMap] = useState<Record<string, string>>({});
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const typeParam = typeFilter === 'all' ? undefined : typeFilter;
      const statusParam = statusFilter === 'all' ? undefined : statusFilter;
      const response = await api.admin.getRequests(typeParam, statusParam);
      setRequests(response.requests || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [typeFilter, statusFilter]);

  const handleAction = async (id: string, action: 'approved' | 'rejected') => {
    setProcessingIds(prev => new Set(prev).add(id));
    try {
      const adminNotes = adminNotesMap[id] || '';
      await api.admin.updateRequest(id, { status: action, adminNotes });
      
      setRequests(prev => prev.map(r => 
        r.id === id ? { ...r, status: action, adminNotes } : r
      ));
      
      toast.success(`Request ${action}`, {
        description: action === 'approved' 
          ? 'The request has been approved successfully.' 
          : 'The request has been rejected.',
      });
      
      setAdminNotesMap(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    } catch (err: any) {
      toast.error(`Failed to ${action} request`, {
        description: err.message || 'Please try again.',
      });
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="warning" data-testid="badge-status-pending">Pending</Badge>;
      case 'approved':
        return <Badge variant="success" data-testid="badge-status-approved">Approved</Badge>;
      case 'rejected':
        return <Badge variant="danger" data-testid="badge-status-rejected">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    const config = TYPE_CONFIG[type] || { color: 'text-gray-400', bgColor: 'bg-gray-500/10 border-gray-500/20', icon: <FileText size={14} /> };
    const label = type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('-');
    
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${config.bgColor} ${config.color}`}>
        {config.icon}
        {label}
      </span>
    );
  };

  const renderPayloadDetails = (request: ServiceRequest) => {
    const { type, payload } = request;
    
    switch (type) {
      case 'testimonial':
        return (
          <div className="space-y-2">
            {payload.quote && (
              <div className="flex items-start gap-2">
                <MessageSquare size={14} className="text-gray-500 mt-0.5 flex-shrink-0" />
                <p className="text-gray-300 text-sm italic">"{payload.quote}"</p>
              </div>
            )}
            {payload.rating !== undefined && (
              <div className="flex items-center gap-2">
                <Star size={14} className="text-amber-400" />
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map(i => (
                    <Star
                      key={i}
                      size={14}
                      className={i <= payload.rating! ? 'text-amber-400 fill-amber-400' : 'text-gray-600'}
                    />
                  ))}
                </div>
                <span className="text-gray-400 text-xs">({payload.rating}/5)</span>
              </div>
            )}
          </div>
        );
      
      case 'lead-gen':
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {payload.niche && (
              <div className="flex items-center gap-2">
                <Target size={14} className="text-[#F45B29] flex-shrink-0" />
                <span className="text-gray-400 text-sm">Niche:</span>
                <span className="text-gray-200 text-sm">{payload.niche}</span>
              </div>
            )}
            {payload.targetMarket && (
              <div className="flex items-center gap-2">
                <Briefcase size={14} className="text-[#F45B29] flex-shrink-0" />
                <span className="text-gray-400 text-sm">Market:</span>
                <span className="text-gray-200 text-sm">{payload.targetMarket}</span>
              </div>
            )}
            {payload.budgetRange && (
              <div className="flex items-center gap-2">
                <span className="text-[#F45B29] font-bold text-sm">$</span>
                <span className="text-gray-400 text-sm">Budget:</span>
                <span className="text-gray-200 text-sm">{payload.budgetRange}</span>
              </div>
            )}
          </div>
        );
      
      case 'white-label':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {payload.brandName && (
              <div className="flex items-center gap-2">
                <Building2 size={14} className="text-amber-400 flex-shrink-0" />
                <span className="text-gray-400 text-sm">Brand:</span>
                <span className="text-gray-200 text-sm font-medium">{payload.brandName}</span>
              </div>
            )}
            {payload.customDomain && (
              <div className="flex items-center gap-2">
                <Globe size={14} className="text-amber-400 flex-shrink-0" />
                <span className="text-gray-400 text-sm">Domain:</span>
                <span className="text-gray-200 text-sm font-mono">{payload.customDomain}</span>
              </div>
            )}
          </div>
        );
      
      default:
        return null;
    }
  };

  const pendingCount = requests.filter(r => r.status === 'pending').length;

  if (loading) {
    return (
      <PageContainer>
        <SectionHeader title="Service Requests" subtitle="Manage incoming client requests and add-ons." />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-gray-400">Loading requests...</p>
          </div>
        </div>
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer>
        <SectionHeader title="Service Requests" subtitle="Manage incoming client requests and add-ons." />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4 text-center">
            <AlertCircle className="w-12 h-12 text-red-500" />
            <p className="text-red-400">{error}</p>
            <Button variant="secondary" onClick={fetchRequests} data-testid="button-retry">
              Try Again
            </Button>
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <SectionHeader 
        title="Service Requests" 
        subtitle="Manage incoming client requests and add-ons."
        action={
          pendingCount > 0 ? (
            <Badge variant="warning" className="text-sm px-3 py-1">
              {pendingCount} pending
            </Badge>
          ) : null
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <Card className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-gray-400">
              <Filter size={16} />
              <span className="text-sm font-medium">Filters:</span>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[160px] bg-white/5 border-white/10 text-white" data-testid="select-type-filter">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-white/10">
                  {TYPE_OPTIONS.map(option => (
                    <SelectItem 
                      key={option.value} 
                      value={option.value}
                      className="text-gray-200 focus:bg-white/10 focus:text-white"
                      data-testid={`option-type-${option.value}`}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[160px] bg-white/5 border-white/10 text-white" data-testid="select-status-filter">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-white/10">
                  {STATUS_OPTIONS.map(option => (
                    <SelectItem 
                      key={option.value} 
                      value={option.value}
                      className="text-gray-200 focus:bg-white/10 focus:text-white"
                      data-testid={`option-status-${option.value}`}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="ml-auto text-sm text-gray-500">
              {requests.length} request{requests.length !== 1 ? 's' : ''} found
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {requests.map((request, index) => {
              const isProcessing = processingIds.has(request.id);
              const clientEmail = request.clientEmail || 'Unknown';
              const projectName = request.projectName || 'Unknown Project';
              
              return (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100, transition: { duration: 0.2 } }}
                  transition={{ delay: index * 0.05, duration: 0.3 }}
                >
                  <Card 
                    className="p-6 hover:border-white/20 transition-colors"
                    data-testid={`card-request-${request.id}`}
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                          {getTypeBadge(request.type)}
                          {getStatusBadge(request.status)}
                          <span className="text-gray-500 text-xs flex items-center gap-1">
                            <Calendar size={12} />
                            {formatDate(request.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <h3 className="text-white font-semibold" data-testid={`text-project-${request.id}`}>
                          {projectName}
                        </h3>
                        <p className="text-gray-400 text-sm" data-testid={`text-client-${request.id}`}>
                          Client: {clientEmail}
                        </p>
                      </div>

                      <div className="p-4 bg-white/[0.02] rounded-lg border border-white/5">
                        {renderPayloadDetails(request)}
                      </div>

                      {request.adminNotes && (
                        <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                          <p className="text-xs text-gray-400 mb-1">Admin Notes:</p>
                          <p className="text-sm text-gray-300">{request.adminNotes}</p>
                        </div>
                      )}

                      {request.status === 'pending' && (
                        <div className="flex flex-col md:flex-row gap-4 pt-4 border-t border-white/5">
                          <div className="flex-1">
                            <input
                              type="text"
                              placeholder="Add admin notes (optional)..."
                              value={adminNotesMap[request.id] || ''}
                              onChange={(e) => setAdminNotesMap(prev => ({ ...prev, [request.id]: e.target.value }))}
                              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-gray-500 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50"
                              data-testid={`input-notes-${request.id}`}
                            />
                          </div>
                          <div className="flex gap-2">
                            <motion.button
                              onClick={() => handleAction(request.id, 'approved')}
                              disabled={isProcessing}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              className="flex items-center gap-1.5 px-4 py-2 text-[#FF9F45] bg-[#FF9F45]/10 hover:bg-[#FF9F45]/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-[#FF9F45]/20"
                              data-testid={`button-approve-${request.id}`}
                            >
                              {isProcessing ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <Check size={16} />
                              )}
                              <span className="text-sm font-medium">Approve</span>
                            </motion.button>
                            <motion.button
                              onClick={() => handleAction(request.id, 'rejected')}
                              disabled={isProcessing}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              className="flex items-center gap-1.5 px-4 py-2 text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-rose-500/20"
                              data-testid={`button-reject-${request.id}`}
                            >
                              {isProcessing ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <X size={16} />
                              )}
                              <span className="text-sm font-medium">Reject</span>
                            </motion.button>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {requests.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Card className="py-16 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center border border-white/10">
                  <FileText size={28} className="text-primary" />
                </div>
                <p className="text-gray-400 font-medium mb-1">No requests found</p>
                <p className="text-gray-500 text-sm">
                  {typeFilter !== 'all' || statusFilter !== 'all' 
                    ? 'Try adjusting your filters to see more results.'
                    : 'Service requests from clients will appear here.'}
                </p>
              </Card>
            </motion.div>
          )}
        </div>
      </motion.div>
    </PageContainer>
  );
};

export default Requests;
