import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, MessageSquareQuote, Users, Globe, Loader2, CheckCircle, XCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import PageContainer from '../../components/common/PageContainer';
import SectionHeader from '../../components/common/SectionHeader';
import Card from '../../components/ui/Card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Checkbox } from '../../components/ui/checkbox';
import { DEMO_REQUESTS, makeDemoId } from '../../lib/demoData';

interface Request {
  _id: string;
  type: string;
  status: 'pending' | 'approved' | 'rejected';
  payload: Record<string, any>;
  createdAt: string;
  adminNotes?: string;
}

const Services: React.FC = () => {
  const [requests, setRequests] = useState<Request[]>(DEMO_REQUESTS as Request[]);

  const [testimonialForm, setTestimonialForm] = useState({
    quote: '',
    rating: 5,
    permissionToUse: false,
  });
  const [testimonialSubmitting, setTestimonialSubmitting] = useState(false);
  
  const [leadGenForm, setLeadGenForm] = useState({
    niche: '',
    targetMarket: '',
    budgetRange: '',
    goals: '',
  });
  const [leadGenSubmitting, setLeadGenSubmitting] = useState(false);
  
  const [whiteLabelForm, setWhiteLabelForm] = useState({
    brandName: '',
    customDomain: '',
    resellerPlan: '',
    notes: '',
  });
  const [whiteLabelSubmitting, setWhiteLabelSubmitting] = useState(false);

  const handleTestimonialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testimonialForm.quote.trim()) return;

    setTestimonialSubmitting(true);
    setTimeout(() => {
      const newRequest: Request = {
        _id: makeDemoId('testimonial'),
        type: 'testimonial',
        status: 'pending',
        payload: { ...testimonialForm },
        createdAt: new Date().toISOString(),
      };
      setRequests((prev) => [newRequest, ...prev]);
      toast.success('Testimonial submitted successfully!');
      setTestimonialForm({ quote: '', rating: 5, permissionToUse: false });
      setTestimonialSubmitting(false);
    }, 500);
  };

  const handleLeadGenSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    setLeadGenSubmitting(true);
    setTimeout(() => {
      const newRequest: Request = {
        _id: makeDemoId('lead-gen'),
        type: 'lead-gen',
        status: 'pending',
        payload: { ...leadGenForm },
        createdAt: new Date().toISOString(),
      };
      setRequests((prev) => [newRequest, ...prev]);
      toast.success('Lead generation request submitted!');
      setLeadGenForm({ niche: '', targetMarket: '', budgetRange: '', goals: '' });
      setLeadGenSubmitting(false);
    }, 500);
  };

  const handleWhiteLabelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whiteLabelForm.brandName.trim()) return;

    setWhiteLabelSubmitting(true);
    setTimeout(() => {
      const newRequest: Request = {
        _id: makeDemoId('white-label'),
        type: 'white-label',
        status: 'pending',
        payload: { ...whiteLabelForm },
        createdAt: new Date().toISOString(),
      };
      setRequests((prev) => [newRequest, ...prev]);
      toast.success('White label request submitted!');
      setWhiteLabelForm({ brandName: '', customDomain: '', resellerPlan: '', notes: '' });
      setWhiteLabelSubmitting(false);
    }, 500);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
            <CheckCircle size={12} />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30">
            <XCircle size={12} />
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
            <Clock size={12} />
            Pending
          </span>
        );
    }
  };

  const renderStarRating = (rating: number, interactive: boolean = false, onChange?: (value: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange?.(star)}
            className={`transition-colors ${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
            data-testid={`star-${star}`}
          >
            <Star
              size={24}
              className={star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}
            />
          </button>
        ))}
      </div>
    );
  };

  const filterRequestsByType = (type: string) => {
    return requests.filter((r) => r.type === type);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <PageContainer>
      <SectionHeader title="Client Services" subtitle="Submit service requests, testimonials, and explore white-label options." />

      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.45, ease: [0.21, 0.47, 0.32, 0.98] }}
      >
      <Tabs defaultValue="testimonial" className="w-full">
        <TabsList className="w-full max-w-md mx-auto grid grid-cols-3 mb-8 bg-white/5 border border-white/10 rounded-xl p-1">
          <TabsTrigger
            value="testimonial"
            className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg transition-all"
            data-testid="tab-testimonial"
          >
            <MessageSquareQuote size={16} className="mr-2" />
            Testimonial
          </TabsTrigger>
          <TabsTrigger
            value="lead-gen"
            className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg transition-all"
            data-testid="tab-lead-gen"
          >
            <Users size={16} className="mr-2" />
            Lead Gen
          </TabsTrigger>
          <TabsTrigger
            value="white-label"
            className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg transition-all"
            data-testid="tab-white-label"
          >
            <Globe size={16} className="mr-2" />
            White Label
          </TabsTrigger>
        </TabsList>

        <TabsContent value="testimonial">
          <div className="grid gap-8 lg:grid-cols-2">
            <Card glow="blue">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-white mb-2">Share Your Experience</h3>
                <p className="text-gray-400 text-sm">
                  Your feedback helps us improve and helps other businesses find us.
                </p>
              </div>
              <form onSubmit={handleTestimonialSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Your Testimonial *</label>
                  <textarea
                    value={testimonialForm.quote}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, quote: e.target.value })}
                    placeholder="Tell us about your experience working with us..."
                    rows={5}
                    required
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-primary/50 resize-none"
                    data-testid="input-testimonial-quote"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Rating</label>
                  {renderStarRating(testimonialForm.rating, true, (value) =>
                    setTestimonialForm({ ...testimonialForm, rating: value })
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="permission"
                    checked={testimonialForm.permissionToUse}
                    onCheckedChange={(checked) =>
                      setTestimonialForm({ ...testimonialForm, permissionToUse: checked === true })
                    }
                    data-testid="checkbox-permission"
                  />
                  <label htmlFor="permission" className="text-sm text-gray-300 cursor-pointer">
                    I give permission to use this testimonial publicly
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={testimonialSubmitting || !testimonialForm.quote.trim()}
                  className="w-full py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  data-testid="button-submit-testimonial"
                >
                  {testimonialSubmitting && <Loader2 size={18} className="animate-spin" />}
                  Submit Testimonial
                </button>
              </form>
            </Card>

            <Card>
              <h3 className="text-lg font-bold text-white mb-4">Your Testimonials</h3>
              {filterRequestsByType('testimonial').length === 0 ? (
                <p className="text-gray-500 text-center py-8">No testimonials submitted yet.</p>
              ) : (
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                  {filterRequestsByType('testimonial').map((request) => (
                    <div
                      key={request._id}
                      className="p-4 rounded-lg bg-white/5 border border-white/10"
                      data-testid={`request-testimonial-${request._id}`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        {renderStarRating(request.payload?.rating || 5)}
                        {getStatusBadge(request.status)}
                      </div>
                      <p className="text-gray-300 text-sm italic mb-2">"{request.payload?.quote || ''}"</p>
                      <p className="text-gray-500 text-xs">{formatDate(request.createdAt)}</p>
                      {request.adminNotes && (
                        <p className="text-gray-400 text-xs mt-2 pt-2 border-t border-white/5">
                          Admin: {request.adminNotes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="lead-gen">
          <div className="grid gap-8 lg:grid-cols-2">
            <Card glow="gold">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-white mb-2">Lead Generation Request</h3>
                <p className="text-gray-400 text-sm">
                  Tell us about your ideal customers and we'll help you find them.
                </p>
              </div>
              <form onSubmit={handleLeadGenSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Niche / Industry</label>
                  <input
                    type="text"
                    value={leadGenForm.niche}
                    onChange={(e) => setLeadGenForm({ ...leadGenForm, niche: e.target.value })}
                    placeholder="e.g., SaaS, E-commerce, Healthcare"
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-primary/50"
                    data-testid="input-leadgen-niche"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Target Market</label>
                  <input
                    type="text"
                    value={leadGenForm.targetMarket}
                    onChange={(e) => setLeadGenForm({ ...leadGenForm, targetMarket: e.target.value })}
                    placeholder="e.g., Small businesses in US, Enterprise companies"
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-primary/50"
                    data-testid="input-leadgen-target"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Budget Range</label>
                  <Select
                    value={leadGenForm.budgetRange}
                    onValueChange={(value) => setLeadGenForm({ ...leadGenForm, budgetRange: value })}
                  >
                    <SelectTrigger className="w-full bg-background border-white/10" data-testid="select-leadgen-budget">
                      <SelectValue placeholder="Select budget range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="$1K-5K">$1K - $5K</SelectItem>
                      <SelectItem value="$5K-10K">$5K - $10K</SelectItem>
                      <SelectItem value="$10K-25K">$10K - $25K</SelectItem>
                      <SelectItem value="$25K+">$25K+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Goals</label>
                  <textarea
                    value={leadGenForm.goals}
                    onChange={(e) => setLeadGenForm({ ...leadGenForm, goals: e.target.value })}
                    placeholder="What are you hoping to achieve with lead generation?"
                    rows={4}
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-primary/50 resize-none"
                    data-testid="input-leadgen-goals"
                  />
                </div>
                <button
                  type="submit"
                  disabled={leadGenSubmitting}
                  className="w-full py-3 bg-[#F45B29] text-white font-semibold rounded-lg hover:bg-[#FF6B3D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  data-testid="button-submit-leadgen"
                >
                  {leadGenSubmitting && <Loader2 size={18} className="animate-spin" />}
                  Submit Request
                </button>
              </form>
            </Card>

            <Card>
              <h3 className="text-lg font-bold text-white mb-4">Your Lead Gen Requests</h3>
              {filterRequestsByType('lead-gen').length === 0 ? (
                <p className="text-gray-500 text-center py-8">No lead generation requests yet.</p>
              ) : (
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                  {filterRequestsByType('lead-gen').map((request) => (
                    <div
                      key={request._id}
                      className="p-4 rounded-lg bg-white/5 border border-white/10"
                      data-testid={`request-leadgen-${request._id}`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="text-white font-medium">{request.payload?.niche || 'No niche specified'}</p>
                          <p className="text-gray-400 text-sm">{request.payload?.targetMarket || ''}</p>
                        </div>
                        {getStatusBadge(request.status)}
                      </div>
                      {request.payload?.budgetRange && (
                        <p className="text-[#F45B29] text-sm mb-2">Budget: {request.payload.budgetRange}</p>
                      )}
                      {request.payload?.goals && (
                        <p className="text-gray-300 text-sm mb-2">{request.payload.goals}</p>
                      )}
                      <p className="text-gray-500 text-xs">{formatDate(request.createdAt)}</p>
                      {request.adminNotes && (
                        <p className="text-gray-400 text-xs mt-2 pt-2 border-t border-white/5">
                          Admin: {request.adminNotes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="white-label">
          <div className="grid gap-8 lg:grid-cols-2">
            <Card glow="blue">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-white mb-2">White Label Solution</h3>
                <p className="text-gray-400 text-sm">
                  Rebrand our platform as your own. Custom domain, logo, and colors included.
                </p>
              </div>
              <form onSubmit={handleWhiteLabelSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Brand Name *</label>
                  <input
                    type="text"
                    value={whiteLabelForm.brandName}
                    onChange={(e) => setWhiteLabelForm({ ...whiteLabelForm, brandName: e.target.value })}
                    placeholder="Your company or product name"
                    required
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-primary/50"
                    data-testid="input-whitelabel-brand"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Custom Domain</label>
                  <input
                    type="text"
                    value={whiteLabelForm.customDomain}
                    onChange={(e) => setWhiteLabelForm({ ...whiteLabelForm, customDomain: e.target.value })}
                    placeholder="e.g., dashboard.yourcompany.com"
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-primary/50"
                    data-testid="input-whitelabel-domain"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Reseller Plan</label>
                  <Select
                    value={whiteLabelForm.resellerPlan}
                    onValueChange={(value) => setWhiteLabelForm({ ...whiteLabelForm, resellerPlan: value })}
                  >
                    <SelectTrigger className="w-full bg-background border-white/10" data-testid="select-whitelabel-plan">
                      <SelectValue placeholder="Select a plan" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="starter">Starter - Up to 10 clients</SelectItem>
                      <SelectItem value="professional">Professional - Up to 50 clients</SelectItem>
                      <SelectItem value="enterprise">Enterprise - Unlimited clients</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Additional Notes</label>
                  <textarea
                    value={whiteLabelForm.notes}
                    onChange={(e) => setWhiteLabelForm({ ...whiteLabelForm, notes: e.target.value })}
                    placeholder="Any specific requirements or questions?"
                    rows={4}
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-primary/50 resize-none"
                    data-testid="input-whitelabel-notes"
                  />
                </div>
                <button
                  type="submit"
                  disabled={whiteLabelSubmitting || !whiteLabelForm.brandName.trim()}
                  className="w-full py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  data-testid="button-submit-whitelabel"
                >
                  {whiteLabelSubmitting && <Loader2 size={18} className="animate-spin" />}
                  Submit Request
                </button>
              </form>
            </Card>

            <Card>
              <h3 className="text-lg font-bold text-white mb-4">Your White Label Requests</h3>
              {filterRequestsByType('white-label').length === 0 ? (
                <p className="text-gray-500 text-center py-8">No white label requests yet.</p>
              ) : (
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                  {filterRequestsByType('white-label').map((request) => (
                    <div
                      key={request._id}
                      className="p-4 rounded-lg bg-white/5 border border-white/10"
                      data-testid={`request-whitelabel-${request._id}`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="text-white font-medium">{request.payload?.brandName || 'N/A'}</p>
                          {request.payload?.customDomain && (
                            <p className="text-gray-400 text-sm">{request.payload.customDomain}</p>
                          )}
                        </div>
                        {getStatusBadge(request.status)}
                      </div>
                      {request.payload?.resellerPlan && (
                        <p className="text-primary text-sm mb-2 capitalize">
                          Plan: {request.payload.resellerPlan}
                        </p>
                      )}
                      {request.payload?.notes && (
                        <p className="text-gray-300 text-sm mb-2">{request.payload.notes}</p>
                      )}
                      <p className="text-gray-500 text-xs">{formatDate(request.createdAt)}</p>
                      {request.adminNotes && (
                        <p className="text-gray-400 text-xs mt-2 pt-2 border-t border-white/5">
                          Admin: {request.adminNotes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </TabsContent>
      </Tabs>
      </motion.div>
    </PageContainer>
  );
};

export default Services;
