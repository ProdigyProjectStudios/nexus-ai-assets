// Shared demo data for the client dashboard showcase.
// Keeps every client page fully self-contained (no API/auth dependency)
// so the experience is flawless regardless of database state.

export const DEMO_PROJECT = {
  id: 'demo',
  name: 'Helix Commerce Platform',
  status: 'in-progress',
  priceTotal: 24000,
};

export interface DemoRoadmapDay {
  dayIndex: number;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'done';
  videoUrl?: string;
  iterationApproved: boolean;
}

export const DEMO_ROADMAP: DemoRoadmapDay[] = [
  { dayIndex: 1, title: 'Kickoff & Discovery', description: 'Aligned on goals, scope, and success metrics for the build.', status: 'done', videoUrl: '#', iterationApproved: true },
  { dayIndex: 2, title: 'Brand & Design System', description: 'Locked color, type, and component tokens for a premium feel.', status: 'done', videoUrl: '#', iterationApproved: true },
  { dayIndex: 3, title: 'Wireframes & UX Flows', description: 'Mapped every screen and the journey between them.', status: 'done', videoUrl: '#', iterationApproved: true },
  { dayIndex: 4, title: 'Homepage & Hero Build', description: 'Shipped the landing experience with motion and polish.', status: 'done', videoUrl: '#', iterationApproved: true },
  { dayIndex: 5, title: 'Product Catalog', description: 'Built the catalog grid, detail pages, and collections.', status: 'done', videoUrl: '#', iterationApproved: true },
  { dayIndex: 6, title: 'Cart & Checkout', description: 'Implemented the cart, address, and checkout flow.', status: 'done', videoUrl: '#', iterationApproved: true },
  { dayIndex: 7, title: 'Payment Integration', description: 'Connected secure payments with live confirmation states.', status: 'done', videoUrl: '#', iterationApproved: true },
  { dayIndex: 8, title: 'Accounts & Auth', description: 'Added sign-in, profiles, and order history.', status: 'done', videoUrl: '#', iterationApproved: true },
  { dayIndex: 9, title: 'Admin Dashboard', description: 'Building the operations and analytics console.', status: 'in-progress', iterationApproved: false },
  { dayIndex: 10, title: 'Search & Filtering', description: 'Instant search with faceted filters.', status: 'pending', iterationApproved: false },
  { dayIndex: 11, title: 'Performance Optimization', description: 'Image, bundle, and Core Web Vitals tuning.', status: 'pending', iterationApproved: false },
  { dayIndex: 12, title: 'QA & Testing', description: 'Cross-device and end-to-end test passes.', status: 'pending', iterationApproved: false },
  { dayIndex: 13, title: 'Content & SEO', description: 'Metadata, sitemaps, and structured data.', status: 'pending', iterationApproved: false },
  { dayIndex: 14, title: 'Launch & Handoff', description: 'Go-live, monitoring, and documentation handoff.', status: 'pending', iterationApproved: false },
];

export interface DemoPayment {
  _id: string;
  projectId: string;
  label: string;
  amount: number;
  status: 'pending' | 'paid' | 'failed';
  dueDate?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export const DEMO_PAYMENTS: DemoPayment[] = [
  { _id: 'pay-1', projectId: 'demo', label: 'Project Deposit (40%)', amount: 9600, status: 'paid', dueDate: '2026-05-15', paidAt: '2026-05-14', createdAt: '2026-05-10', updatedAt: '2026-05-14' },
  { _id: 'pay-2', projectId: 'demo', label: 'Midpoint Milestone (30%)', amount: 7200, status: 'paid', dueDate: '2026-06-10', paidAt: '2026-06-09', createdAt: '2026-05-10', updatedAt: '2026-06-09' },
  { _id: 'pay-3', projectId: 'demo', label: 'Final Delivery (30%)', amount: 7200, status: 'pending', dueDate: '2026-07-05', createdAt: '2026-05-10', updatedAt: '2026-05-10' },
];

export interface DemoSetupItem {
  id: string;
  type: string;
  label: string;
  description: string;
  value: string;
  fileUrl: string;
  status: string;
  completed: boolean;
}

export const DEMO_SETUP_ITEMS: DemoSetupItem[] = [
  { id: 'setup-1', type: 'text', label: 'Brand Guidelines', description: 'Share your brand style, tone, and visual preferences.', value: 'Modern, minimal, premium — confident but warm.', fileUrl: '', status: 'approved', completed: true },
  { id: 'setup-2', type: 'logo', label: 'Company Logo', description: 'Upload your logo in SVG or PNG.', value: '', fileUrl: '#', status: 'approved', completed: true },
  { id: 'setup-3', type: 'text', label: 'Brand Colors', description: 'Primary and secondary brand colors.', value: 'Primary: #F45B29 · Secondary: #0A0A0A', fileUrl: '', status: 'approved', completed: true },
  { id: 'setup-4', type: 'text', label: 'Domain Info', description: 'Your domain or subdomain preferences.', value: 'helixcommerce.com', fileUrl: '', status: 'approved', completed: true },
  { id: 'setup-5', type: 'text', label: 'Payment Setup', description: 'Stripe public key for checkout.', value: '', fileUrl: '', status: 'pending', completed: false },
  { id: 'setup-6', type: 'text', label: 'Analytics Account', description: 'Google Analytics or Plausible ID.', value: '', fileUrl: '', status: 'pending', completed: false },
];

export interface DemoRequest {
  _id: string;
  type: string;
  status: 'pending' | 'approved' | 'rejected';
  payload: Record<string, any>;
  createdAt: string;
  adminNotes?: string;
}

export const DEMO_REQUESTS: DemoRequest[] = [
  { _id: 'req-1', type: 'testimonial', status: 'approved', payload: { quote: 'The team delivered beyond expectations. Our new platform feels world-class and conversions are up 38%.', rating: 5, permissionToUse: true }, createdAt: '2026-06-12', adminNotes: 'Thank you! Featured on our homepage.' },
  { _id: 'req-2', type: 'lead-gen', status: 'pending', payload: { niche: 'SaaS', targetMarket: 'US small businesses', budgetRange: '$5K-10K', goals: 'Book 20 qualified demos per month.' }, createdAt: '2026-06-20' },
  { _id: 'req-3', type: 'white-label', status: 'approved', payload: { brandName: 'Helix Studio', customDomain: 'app.helixstudio.io', resellerPlan: 'growth', notes: 'Need a custom onboarding flow for our resellers.' }, createdAt: '2026-06-18', adminNotes: 'Approved — onboarding call scheduled.' },
];

let idCounter = 1000;
export const makeDemoId = (prefix = 'local') => `${prefix}-${++idCounter}`;
