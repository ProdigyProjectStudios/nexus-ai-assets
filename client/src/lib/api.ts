const API_BASE = '/api';

const getToken = () => localStorage.getItem('nexus_token');

const authHeaders = (): HeadersInit => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.message || 'Request failed');
  }
  return data.data;
}

export const api = {
  // Client endpoints
  client: {
    getProjects: async () => {
      const res = await fetch(`${API_BASE}/client/projects`, { headers: authHeaders() });
      return handleResponse<{ projects: any[] }>(res);
    },
    
    getProject: async (id: string) => {
      const res = await fetch(`${API_BASE}/client/projects/${id}`, { headers: authHeaders() });
      return handleResponse<{ project: any }>(res);
    },
    
    getDailyUpdates: async (projectId: string) => {
      const res = await fetch(`${API_BASE}/client/projects/${projectId}/roadmap`, { headers: authHeaders() });
      return handleResponse<{ roadmap: any[] }>(res).then(data => ({ updates: data.roadmap }));
    },
    
    getSetupItems: async (projectId: string) => {
      const res = await fetch(`${API_BASE}/client/projects/${projectId}/setup-items`, { headers: authHeaders() });
      return handleResponse<{ items: any[] }>(res);
    },
    
    updateSetupItem: async (projectId: string, itemId: string, data: { completed?: boolean; userInput?: string }) => {
      const res = await fetch(`${API_BASE}/client/projects/${projectId}/setup-items/${itemId}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ item: any }>(res);
    },
    
    getPayments: async (projectId: string) => {
      const res = await fetch(`${API_BASE}/client/projects/${projectId}/payments`, { headers: authHeaders() });
      return handleResponse<{ payments: any[] }>(res);
    },
    
    getRequests: async (projectId: string, type?: string, status?: string) => {
      const params = new URLSearchParams();
      if (type) params.append('type', type);
      if (status) params.append('status', status);
      const res = await fetch(`${API_BASE}/client/projects/${projectId}/requests?${params}`, { headers: authHeaders() });
      return handleResponse<{ requests: any[] }>(res);
    },
    
    submitTestimonial: async (projectId: string, data: { quote: string; rating: number; permissionToUse: boolean }) => {
      const res = await fetch(`${API_BASE}/client/projects/${projectId}/requests/testimonial`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ request: any }>(res);
    },
    
    submitLeadGen: async (projectId: string, data: { niche: string; targetMarket: string; budgetRange: string; goals: string }) => {
      const res = await fetch(`${API_BASE}/client/projects/${projectId}/requests/lead-gen`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ request: any }>(res);
    },
    
    submitWhiteLabel: async (projectId: string, data: { brandName: string; customDomain?: string; resellerPlan?: string; notes?: string }) => {
      const res = await fetch(`${API_BASE}/client/projects/${projectId}/requests/white-label`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ request: any }>(res);
    },
    
    updateProfile: async (data: { name?: string; email?: string; company?: string; phone?: string }) => {
      const res = await fetch(`${API_BASE}/client/profile`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ user: any }>(res);
    },
    
    changePassword: async (currentPassword: string, newPassword: string) => {
      const res = await fetch(`${API_BASE}/client/password`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      return handleResponse<{ success: boolean }>(res);
    },
    
    updateNotifications: async (preferences: { emailUpdates?: boolean; chatNotifications?: boolean; paymentReminders?: boolean; milestoneAlerts?: boolean }) => {
      const res = await fetch(`${API_BASE}/client/notifications`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(preferences),
      });
      return handleResponse<{ preferences: any }>(res);
    },
  },
  
  // AI Support endpoint
  ai: {
    askSupport: async (projectId: string, message: string) => {
      const res = await fetch(`${API_BASE}/ai/support`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ projectId, message }),
      });
      return handleResponse<{ reply: string }>(res);
    },
  },
  
  // Chat endpoints
  chat: {
    getMessages: async (projectId: string, limit = 50, before?: string) => {
      const params = new URLSearchParams({ limit: limit.toString() });
      if (before) params.append('before', before);
      const res = await fetch(`${API_BASE}/chat/${projectId}/messages?${params}`, { headers: authHeaders() });
      return handleResponse<{ messages: any[] }>(res);
    },
    
    getPresignedUrl: async (projectId: string, filename: string, contentType: string) => {
      const res = await fetch(`${API_BASE}/chat/${projectId}/upload-url`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ filename, contentType }),
      });
      return handleResponse<{ uploadUrl: string; fileUrl: string }>(res);
    },
  },
  
  // Admin endpoints
  admin: {
    getProjectsSummary: async () => {
      const res = await fetch(`${API_BASE}/admin/projects/summary`, { headers: authHeaders() });
      return handleResponse<{ projects: any; progress: any[]; payments: any }>(res);
    },
    
    getProjectsProgress: async () => {
      const res = await fetch(`${API_BASE}/admin/projects/progress`, { headers: authHeaders() });
      return handleResponse<{ items: any[] }>(res);
    },
    
    getProjects: async () => {
      const res = await fetch(`${API_BASE}/admin/projects`, { headers: authHeaders() });
      return handleResponse<{ projects: any[] }>(res);
    },
    
    getProject: async (id: string) => {
      const res = await fetch(`${API_BASE}/admin/projects/${id}`, { headers: authHeaders() });
      return handleResponse<{ project: any; dailyUpdates: any[]; setupItems: any[]; payments: any[] }>(res);
    },
    
    createProject: async (data: { clientEmail: string; name: string; priceTotal?: number; roadmapStartDate?: string }) => {
      const res = await fetch(`${API_BASE}/admin/projects`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ project: any }>(res);
    },
    
    updateProject: async (id: string, data: any) => {
      const res = await fetch(`${API_BASE}/admin/projects/${id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ project: any }>(res);
    },
    
    updateProjectPricing: async (id: string, data: { priceTotal?: number; paymentBreakdown?: any[] }) => {
      const res = await fetch(`${API_BASE}/admin/projects/${id}/pricing`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ project: any }>(res);
    },
    
    getDailyUpdates: async (projectId: string) => {
      const res = await fetch(`${API_BASE}/admin/projects/${projectId}/daily-updates`, { headers: authHeaders() });
      return handleResponse<{ updates: any[] }>(res);
    },
    
    updateDailyUpdate: async (projectId: string, updateId: string, data: { status?: string; notes?: string }) => {
      const res = await fetch(`${API_BASE}/admin/projects/${projectId}/daily-updates/${updateId}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ update: any }>(res);
    },
    
    getClients: async () => {
      const res = await fetch(`${API_BASE}/admin/clients`, { headers: authHeaders() });
      return handleResponse<{ clients: any[] }>(res);
    },
    
    getPendingUsers: async () => {
      const res = await fetch(`${API_BASE}/admin/pending-users`, { headers: authHeaders() });
      return handleResponse<{ users: any[] }>(res);
    },
    
    approveUser: async (userId: string) => {
      const res = await fetch(`${API_BASE}/admin/approve/${userId}`, {
        method: 'PATCH',
        headers: authHeaders(),
      });
      return handleResponse<{ user: any }>(res);
    },
    
    rejectUser: async (userId: string) => {
      const res = await fetch(`${API_BASE}/admin/reject/${userId}`, {
        method: 'PATCH',
        headers: authHeaders(),
      });
      return handleResponse<{ user: any }>(res);
    },
    
    getRequests: async (type?: string, status?: string) => {
      const params = new URLSearchParams();
      if (type) params.append('type', type);
      if (status) params.append('status', status);
      const res = await fetch(`${API_BASE}/admin/requests?${params}`, { headers: authHeaders() });
      return handleResponse<{ requests: any[] }>(res);
    },
    
    getRequest: async (id: string) => {
      const res = await fetch(`${API_BASE}/admin/requests/${id}`, { headers: authHeaders() });
      return handleResponse<{ request: any }>(res);
    },
    
    updateRequest: async (id: string, data: { status: string; adminNotes?: string }) => {
      const res = await fetch(`${API_BASE}/admin/requests/${id}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ request: any }>(res);
    },
    
    createPayment: async (projectId: string, data: { amount: number; milestone: string; dueDate: string }) => {
      const res = await fetch(`${API_BASE}/admin/projects/${projectId}/payments`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ payment: any }>(res);
    },
    
    updatePayment: async (projectId: string, paymentId: string, data: { status?: string; paidAt?: string }) => {
      const res = await fetch(`${API_BASE}/admin/projects/${projectId}/payments/${paymentId}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ payment: any }>(res);
    },
    
    updateProfile: async (data: { name?: string; email?: string }) => {
      const res = await fetch(`${API_BASE}/admin/profile`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ user: any }>(res);
    },
    
    changePassword: async (currentPassword: string, newPassword: string) => {
      const res = await fetch(`${API_BASE}/admin/password`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      return handleResponse<{ success: boolean }>(res);
    },
  },
};
