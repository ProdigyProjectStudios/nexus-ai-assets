import React, { useState } from 'react';
import { Building2, Globe, Package, FileText, Loader2, CheckCircle, Clock, XCircle, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import PageContainer from '../../components/common/PageContainer';
import SectionHeader from '../../components/common/SectionHeader';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { DEMO_REQUESTS, makeDemoId } from '../../lib/demoData';

interface WhiteLabelRequest {
  _id: string;
  id?: string;
  type: string;
  status: 'pending' | 'approved' | 'rejected';
  payload: {
    brandName?: string;
    customDomain?: string;
    resellerPlan?: string;
    notes?: string;
  };
  createdAt: string;
  adminNotes?: string;
}

const RESELLER_PLANS = [
  { value: 'starter', label: 'Starter', description: 'Up to 5 clients', price: '$299/mo' },
  { value: 'growth', label: 'Growth', description: 'Up to 25 clients', price: '$699/mo' },
  { value: 'enterprise', label: 'Enterprise', description: 'Unlimited clients', price: 'Custom' },
];

const WhiteLabel: React.FC = () => {
  const [requests, setRequests] = useState<WhiteLabelRequest[]>(
    DEMO_REQUESTS.filter((r) => r.type === 'white-label') as WhiteLabelRequest[]
  );
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    brandName: '',
    customDomain: '',
    resellerPlan: '',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.brandName.trim()) {
      toast.error('Please enter your brand name');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      const newRequest: WhiteLabelRequest = {
        _id: makeDemoId('wl'),
        type: 'white-label',
        status: 'pending',
        payload: { ...form },
        createdAt: new Date().toISOString(),
      };
      setRequests((prev) => [newRequest, ...prev]);
      toast.success('White label request submitted successfully!');
      setForm({ brandName: '', customDomain: '', resellerPlan: '', notes: '' });
      setSubmitting(false);
    }, 600);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle size={16} className="text-[#FF9F45]" />;
      case 'rejected':
        return <XCircle size={16} className="text-red-400" />;
      default:
        return <Clock size={16} className="text-amber-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge variant="success">Approved</Badge>;
      case 'rejected':
        return <Badge variant="danger">Rejected</Badge>;
      default:
        return <Badge variant="warning">Pending</Badge>;
    }
  };

  return (
    <PageContainer>
      <SectionHeader 
        title="White Label Solutions" 
        subtitle="Launch your own branded version of our platform."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-2"
        >
          <Card className="border-orange-500/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-[0_0_20px_rgba(249,115,22,0.3)]">
                <Building2 size={24} className="text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Request White Label Access</h3>
                <p className="text-sm text-gray-500">Customize and resell under your brand</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">
                  Your Brand Name *
                </label>
                <input
                  type="text"
                  value={form.brandName}
                  onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                  placeholder="Enter your company/brand name"
                  className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500/50 transition-colors"
                  data-testid="input-brand-name"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">
                  Custom Domain (Optional)
                </label>
                <div className="flex items-center gap-2 bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 focus-within:border-orange-500/50 transition-colors">
                  <Globe size={18} className="text-gray-500" />
                  <input
                    type="text"
                    value={form.customDomain}
                    onChange={(e) => setForm({ ...form, customDomain: e.target.value })}
                    placeholder="app.yourdomain.com"
                    className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none"
                    data-testid="input-custom-domain"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">
                  Reseller Plan
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {RESELLER_PLANS.map((plan) => (
                    <motion.button
                      key={plan.value}
                      type="button"
                      onClick={() => setForm({ ...form, resellerPlan: plan.value })}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        form.resellerPlan === plan.value
                          ? 'bg-orange-500/10 border-orange-500/50 shadow-[0_0_15px_rgba(249,115,22,0.2)]'
                          : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                      }`}
                      data-testid={`button-plan-${plan.value}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className={`font-semibold ${form.resellerPlan === plan.value ? 'text-orange-400' : 'text-white'}`}>
                          {plan.label}
                        </span>
                        <Package size={16} className={form.resellerPlan === plan.value ? 'text-orange-400' : 'text-gray-500'} />
                      </div>
                      <p className="text-xs text-gray-500 mb-1">{plan.description}</p>
                      <p className={`text-sm font-bold ${form.resellerPlan === plan.value ? 'text-orange-400' : 'text-gray-400'}`}>
                        {plan.price}
                      </p>
                    </motion.button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">
                  Additional Notes
                </label>
                <div className="flex items-start gap-2 bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 focus-within:border-orange-500/50 transition-colors">
                  <FileText size={18} className="text-gray-500 mt-0.5" />
                  <textarea
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Any specific requirements or questions..."
                    rows={3}
                    className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none resize-none"
                    data-testid="textarea-notes"
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  glow
                  disabled={submitting || !form.brandName.trim()}
                  className="w-full"
                  data-testid="button-submit"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin mr-2" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} className="mr-2" />
                      Submit White Label Request
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card>
            <h3 className="text-lg font-bold text-white mb-4">Your Requests</h3>
            
            {requests.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-white/5 flex items-center justify-center">
                  <Building2 size={20} className="text-gray-500" />
                </div>
                <p className="text-gray-500 text-sm">No white label requests yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {requests.map((request) => (
                  <motion.div
                    key={request._id || request.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 bg-white/[0.02] rounded-xl border border-white/5"
                    data-testid={`request-${request._id || request.id}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(request.status)}
                        <span className="font-medium text-white text-sm">
                          {request.payload.brandName || 'White Label Request'}
                        </span>
                      </div>
                      {getStatusBadge(request.status)}
                    </div>
                    {request.payload.resellerPlan && (
                      <p className="text-xs text-gray-500 mb-1">
                        Plan: <span className="text-gray-400 capitalize">{request.payload.resellerPlan}</span>
                      </p>
                    )}
                    <p className="text-xs text-gray-600">
                      {new Date(request.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                    {request.adminNotes && request.status !== 'pending' && (
                      <div className="mt-2 p-2 bg-white/[0.02] rounded-lg border border-white/5">
                        <p className="text-xs text-gray-400">{request.adminNotes}</p>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </Card>

          <Card className="mt-4">
            <h4 className="font-semibold text-white mb-3">What's Included</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <CheckCircle size={14} className="text-[#FF9F45]" />
                Custom branding & logo
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle size={14} className="text-[#FF9F45]" />
                Your own domain
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle size={14} className="text-[#FF9F45]" />
                Client management dashboard
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle size={14} className="text-[#FF9F45]" />
                Billing & invoicing
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle size={14} className="text-[#FF9F45]" />
                Priority support
              </li>
            </ul>
          </Card>
        </motion.div>
      </div>
    </PageContainer>
  );
};

export default WhiteLabel;
