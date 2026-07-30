import React from 'react';
import { motion } from 'framer-motion';
import { DollarSign } from 'lucide-react';
import PageContainer from '../../components/common/PageContainer';
import SectionHeader from '../../components/common/SectionHeader';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import StatBlock from '../../components/common/StatBlock';
import { DEMO_PAYMENTS, DemoPayment } from '../../lib/demoData';

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (dateString: string | undefined): string => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const isOverdue = (dueDate: string | undefined, status: string): boolean => {
  if (!dueDate || status === 'paid') return false;
  return new Date(dueDate) < new Date();
};

const getPaymentStatus = (payment: DemoPayment): 'paid' | 'pending' | 'overdue' | 'failed' => {
  if (payment.status === 'paid') return 'paid';
  if (payment.status === 'failed') return 'failed';
  if (isOverdue(payment.dueDate, payment.status)) return 'overdue';
  return 'pending';
};

const Payments: React.FC = () => {
  const payments = DEMO_PAYMENTS;

  const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0);
  const paidAmount = payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);
  const overdueCount = payments.filter(p => isOverdue(p.dueDate, p.status)).length;

  return (
    <PageContainer>
      <SectionHeader title="Payments & Invoices" subtitle="Manage your billing and download receipts." />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.45, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
      >
        <StatBlock 
          label="Total Paid" 
          value={formatCurrency(paidAmount)} 
          icon={<DollarSign size={20} />} 
          trend={0}
          data-testid="stat-paid-amount"
        />
        <StatBlock 
          label="Pending" 
          value={formatCurrency(pendingAmount)} 
          icon={<ClockIcon size={20} />} 
          trend={0}
          trendLabel={overdueCount > 0 ? `${overdueCount} overdue` : undefined}
          data-testid="stat-pending-amount"
        />
        <Card className="flex items-center justify-between bg-gradient-to-r from-primary/20 to-primary/5 border-primary/20" data-testid="card-total-value">
          <div>
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1">Total Project Value</p>
            <div className="flex items-center gap-2 text-white font-medium">
              <DollarSign size={18} />
              <span data-testid="text-total-amount">{formatCurrency(totalAmount)}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 mb-1">{payments.length} milestone{payments.length !== 1 ? 's' : ''}</p>
            <p className="text-xs text-primary font-medium">
              {totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 0}% paid
            </p>
          </div>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.45, delay: 0.1, ease: [0.21, 0.47, 0.32, 0.98] }}
      >
      <Card className="overflow-hidden" data-testid="card-payments-table">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10">
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Milestone</th>
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Due Date</th>
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Paid Date</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {payments.map((payment) => {
                const status = getPaymentStatus(payment);
                return (
                  <tr 
                    key={payment._id} 
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors"
                    data-testid={`row-payment-${payment._id}`}
                  >
                    <td className="py-4 px-6 text-white font-medium" data-testid={`text-milestone-${payment._id}`}>
                      {payment.label}
                    </td>
                    <td className="py-4 px-6 text-white" data-testid={`text-amount-${payment._id}`}>
                      {formatCurrency(payment.amount)}
                    </td>
                    <td className="py-4 px-6 text-gray-300" data-testid={`text-due-date-${payment._id}`}>
                      {formatDate(payment.dueDate)}
                    </td>
                    <td className="py-4 px-6" data-testid={`status-payment-${payment._id}`}>
                      {status === 'paid' && <Badge variant="success">Paid</Badge>}
                      {status === 'pending' && <Badge variant="warning">Pending</Badge>}
                      {status === 'overdue' && <Badge variant="danger">Overdue</Badge>}
                      {status === 'failed' && <Badge variant="danger">Failed</Badge>}
                    </td>
                    <td className="py-4 px-6 text-gray-300" data-testid={`text-paid-date-${payment._id}`}>
                      {payment.paidAt ? formatDate(payment.paidAt) : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      </motion.div>
    </PageContainer>
  );
};

const ClockIcon = ({ size }: { size: number }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);

export default Payments;
