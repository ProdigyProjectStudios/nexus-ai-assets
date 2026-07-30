import React, { useState, useEffect } from 'react';
import { Check, X, Mail, Loader2, Calendar, AlertCircle, UserCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import PageContainer from '../../components/common/PageContainer';
import SectionHeader from '../../components/common/SectionHeader';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { api } from '../../lib/api';

interface PendingUser {
  id: string;
  email: string;
  name?: string;
  company?: string;
  createdAt: string;
  status: string;
}

const UserApprovals: React.FC = () => {
  const [users, setUsers] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());

  const fetchPendingUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.admin.getPendingUsers();
      setUsers(response.users || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load pending users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const handleApprove = async (userId: string, userEmail: string) => {
    setProcessingIds(prev => new Set(prev).add(userId));
    try {
      await api.admin.approveUser(userId);
      setUsers(prev => prev.filter(u => u.id !== userId));
      toast.success(`User ${userEmail} has been approved`, {
        description: 'They can now access the platform.',
      });
    } catch (err: any) {
      toast.error('Failed to approve user', {
        description: err.message || 'Please try again.',
      });
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    }
  };

  const handleReject = async (userId: string, userEmail: string) => {
    setProcessingIds(prev => new Set(prev).add(userId));
    try {
      await api.admin.rejectUser(userId);
      setUsers(prev => prev.filter(u => u.id !== userId));
      toast.success(`User ${userEmail} has been rejected`, {
        description: 'Their registration has been declined.',
      });
    } catch (err: any) {
      toast.error('Failed to reject user', {
        description: err.message || 'Please try again.',
      });
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(userId);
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

  if (loading) {
    return (
      <PageContainer>
        <SectionHeader title="User Approvals" subtitle="Review and approve new user registrations." />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-gray-400">Loading pending approvals...</p>
          </div>
        </div>
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer>
        <SectionHeader title="User Approvals" subtitle="Review and approve new user registrations." />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4 text-center">
            <AlertCircle className="w-12 h-12 text-red-500" />
            <p className="text-red-400">{error}</p>
            <Button variant="secondary" onClick={fetchPendingUsers} data-testid="button-retry">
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
        title="User Approvals" 
        subtitle="Review and approve new user registrations."
        action={
          <Badge variant="brand" className="text-sm px-3 py-1">
            {users.length} pending
          </Badge>
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" data-testid="table-pending-users">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                  <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Company</th>
                  <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Registered</th>
                  <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                <AnimatePresence mode="popLayout">
                  {users.map((user, index) => {
                    const isProcessing = processingIds.has(user.id);
                    return (
                      <motion.tr 
                        key={user.id} 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -100, transition: { duration: 0.2 } }}
                        transition={{ delay: index * 0.05, duration: 0.3 }}
                        className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors"
                        data-testid={`row-user-${user.id}`}
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-purple-500/30 flex items-center justify-center text-white border border-white/10">
                              <span className="font-bold text-sm">{(user.name || user.email).charAt(0).toUpperCase()}</span>
                            </div>
                            <div>
                              <p className="text-white font-medium" data-testid={`text-user-name-${user.id}`}>
                                {user.name || 'No name provided'}
                              </p>
                              <p className="text-gray-500 text-xs flex items-center gap-1" data-testid={`text-user-email-${user.id}`}>
                                <Mail size={10} /> {user.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-gray-300" data-testid={`text-user-company-${user.id}`}>
                          {user.company || '—'}
                        </td>
                        <td className="py-4 px-6 text-gray-500" data-testid={`text-user-date-${user.id}`}>
                          <div className="flex items-center gap-1">
                            <Calendar size={12} />
                            {formatDate(user.createdAt)}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <Badge variant="warning" data-testid={`badge-status-${user.id}`}>
                            Pending Review
                          </Badge>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <motion.button 
                              onClick={() => handleApprove(user.id, user.email)}
                              disabled={isProcessing}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-[#FF9F45] bg-[#FF9F45]/10 hover:bg-[#FF9F45]/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-[#FF9F45]/20" 
                              title="Approve"
                              data-testid={`button-approve-${user.id}`}
                            >
                              {isProcessing ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <Check size={16} />
                              )}
                              <span className="text-sm font-medium">Approve</span>
                            </motion.button>
                            <motion.button 
                              onClick={() => handleReject(user.id, user.email)}
                              disabled={isProcessing}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-rose-500/20" 
                              title="Reject"
                              data-testid={`button-reject-${user.id}`}
                            >
                              {isProcessing ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <X size={16} />
                              )}
                              <span className="text-sm font-medium">Reject</span>
                            </motion.button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
                {users.length === 0 && (
                  <tr>
                    <td colSpan={5}>
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="py-16 text-center"
                      >
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#F45B29]/20 to-[#FF9F45]/20 flex items-center justify-center border border-white/10">
                          <UserCheck size={28} className="text-[#FF9F45]" />
                        </div>
                        <p className="text-gray-400 font-medium mb-1">All caught up!</p>
                        <p className="text-gray-500 text-sm">No pending user approvals at this time.</p>
                      </motion.div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>
    </PageContainer>
  );
};

export default UserApprovals;
