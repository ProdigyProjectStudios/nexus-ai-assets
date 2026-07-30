import React, { useState } from 'react';
import { Plus, Folder, Calendar, MoreVertical, DollarSign, ChevronDown, ChevronUp, Edit2, Loader2, FolderOpen } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PageContainer from '../../components/common/PageContainer';
import SectionHeader from '../../components/common/SectionHeader';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import ProgressBar from '../../components/ui/ProgressBar';
import Button from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/skeleton';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia } from '../../components/ui/empty';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import { api } from '../../lib/api';

interface ProjectData {
  id: string;
  name: string;
  clientEmail: string;
  status: 'active' | 'completed' | 'paused';
  priceTotal: number;
  progress?: number;
  createdAt: string;
  roadmapStartDate?: string;
  dailyUpdates?: any[];
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const calculateProgress = (dailyUpdates?: any[]): number => {
  if (!dailyUpdates || dailyUpdates.length === 0) return 0;
  const completedDays = dailyUpdates.filter(u => u.status === 'completed').length;
  return Math.round((completedDays / dailyUpdates.length) * 100);
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'active':
      return <Badge className="bg-[#F45B29]/10 text-[#F45B29] border-[#F45B29]/20">Active</Badge>;
    case 'completed':
      return <Badge variant="success">Completed</Badge>;
    case 'paused':
      return <Badge variant="warning">Paused</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
};

const ProjectManagement: React.FC = () => {
  const queryClient = useQueryClient();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectData | null>(null);
  
  const [createForm, setCreateForm] = useState({
    clientEmail: '',
    name: '',
    priceTotal: '',
    roadmapStartDate: '',
  });
  
  const [editForm, setEditForm] = useState({
    status: '',
    priceTotal: '',
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'projects'],
    queryFn: () => api.admin.getProjects(),
  });

  const createMutation = useMutation({
    mutationFn: (formData: { clientEmail: string; name: string; priceTotal?: number; roadmapStartDate?: string }) => 
      api.admin.createProject(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] });
      setIsCreateModalOpen(false);
      setCreateForm({ clientEmail: '', name: '', priceTotal: '', roadmapStartDate: '' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.admin.updateProject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] });
      setIsEditModalOpen(false);
      setSelectedProject(null);
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      clientEmail: createForm.clientEmail,
      name: createForm.name,
      priceTotal: createForm.priceTotal ? parseFloat(createForm.priceTotal) : undefined,
      roadmapStartDate: createForm.roadmapStartDate || undefined,
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;
    updateMutation.mutate({
      id: selectedProject.id,
      data: {
        status: editForm.status || undefined,
        priceTotal: editForm.priceTotal ? parseFloat(editForm.priceTotal) : undefined,
      },
    });
  };

  const openEditModal = (project: ProjectData) => {
    setSelectedProject(project);
    setEditForm({
      status: project.status,
      priceTotal: project.priceTotal?.toString() || '',
    });
    setIsEditModalOpen(true);
  };

  const toggleRowExpand = (projectId: string) => {
    setExpandedRow(expandedRow === projectId ? null : projectId);
  };

  const projects: ProjectData[] = data?.projects || [];

  const LoadingSkeleton = () => (
    <div className="space-y-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center space-x-4 p-4 rounded-lg border border-white/5 bg-surface/50">
          <Skeleton className="h-10 w-10 rounded-lg" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-[200px]" />
            <Skeleton className="h-3 w-[150px]" />
          </div>
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  );

  const EmptyState = () => (
    <Card className="mt-6">
      <Empty className="py-12">
        <EmptyHeader>
          <EmptyMedia variant="icon" className="bg-primary/10 text-primary">
            <FolderOpen size={24} />
          </EmptyMedia>
          <EmptyTitle className="text-white">No projects yet</EmptyTitle>
          <EmptyDescription className="text-gray-400">
            Create your first project to start tracking client work and progress.
          </EmptyDescription>
        </EmptyHeader>
        <Button 
          onClick={() => setIsCreateModalOpen(true)}
          variant="primary"
          glow
          leftIcon={<Plus size={16} />}
          data-testid="button-create-first-project"
        >
          Create First Project
        </Button>
      </Empty>
    </Card>
  );

  return (
    <PageContainer>
      <SectionHeader 
        title="Project Management" 
        subtitle="Create and monitor client projects."
        action={
          <Button 
            onClick={() => setIsCreateModalOpen(true)}
            variant="primary"
            glow
            leftIcon={<Plus size={16} />}
            data-testid="button-new-project"
          >
            New Project
          </Button>
        } 
      />

      {isLoading ? (
        <LoadingSkeleton />
      ) : error ? (
        <Card className="mt-6">
          <div className="text-center py-8">
            <p className="text-red-400">Failed to load projects. Please try again.</p>
          </div>
        </Card>
      ) : projects.length === 0 ? (
        <EmptyState />
      ) : (
        <Card className="mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="text-gray-400 font-medium">Project Name</TableHead>
                  <TableHead className="text-gray-400 font-medium">Client Email</TableHead>
                  <TableHead className="text-gray-400 font-medium">Status</TableHead>
                  <TableHead className="text-gray-400 font-medium">Total Price</TableHead>
                  <TableHead className="text-gray-400 font-medium">Progress</TableHead>
                  <TableHead className="text-gray-400 font-medium">Created</TableHead>
                  <TableHead className="text-gray-400 font-medium w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((project) => {
                  const progress = project.progress ?? calculateProgress(project.dailyUpdates);
                  const isExpanded = expandedRow === project.id;
                  
                  return (
                    <React.Fragment key={project.id}>
                      <TableRow 
                        className="border-white/5 hover:bg-white/[0.02] cursor-pointer transition-colors"
                        onClick={() => toggleRowExpand(project.id)}
                        data-testid={`row-project-${project.id}`}
                      >
                        <TableCell className="font-medium text-white">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-surfaceHighlight flex items-center justify-center text-primary border border-white/5">
                              <Folder size={16} />
                            </div>
                            <span data-testid={`text-project-name-${project.id}`}>{project.name}</span>
                            {isExpanded ? <ChevronUp size={16} className="text-gray-500" /> : <ChevronDown size={16} className="text-gray-500" />}
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-400" data-testid={`text-client-email-${project.id}`}>
                          {project.clientEmail}
                        </TableCell>
                        <TableCell data-testid={`badge-status-${project.id}`}>
                          {getStatusBadge(project.status)}
                        </TableCell>
                        <TableCell className="text-white font-medium" data-testid={`text-price-${project.id}`}>
                          {formatCurrency(project.priceTotal || 0)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 min-w-[120px]">
                            <ProgressBar progress={progress} className="h-1.5 flex-1" />
                            <span className="text-xs text-gray-400 w-10" data-testid={`text-progress-${project.id}`}>{progress}%</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-400" data-testid={`text-created-${project.id}`}>
                          <div className="flex items-center gap-1.5">
                            <Calendar size={14} />
                            <span>{formatDate(project.createdAt)}</span>
                          </div>
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-gray-500 hover:text-white"
                                data-testid={`button-actions-${project.id}`}
                              >
                                <MoreVertical size={16} />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-surface border-white/10">
                              <DropdownMenuItem 
                                onClick={() => openEditModal(project)}
                                className="text-gray-300 hover:text-white hover:bg-white/5 cursor-pointer"
                                data-testid={`menu-edit-${project.id}`}
                              >
                                <Edit2 size={14} className="mr-2" />
                                Edit Project
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                      
                      {isExpanded && (
                        <TableRow className="border-white/5 bg-white/[0.01]">
                          <TableCell colSpan={7} className="p-0">
                            <div className="px-6 py-4 space-y-4 border-l-2 border-primary/30 ml-4">
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <span className="text-gray-500 block mb-1">Start Date</span>
                                  <span className="text-white">{project.roadmapStartDate ? formatDate(project.roadmapStartDate) : 'Not set'}</span>
                                </div>
                                <div>
                                  <span className="text-gray-500 block mb-1">Total Updates</span>
                                  <span className="text-white">{project.dailyUpdates?.length || 0} days</span>
                                </div>
                                <div>
                                  <span className="text-gray-500 block mb-1">Completed</span>
                                  <span className="text-white">{project.dailyUpdates?.filter(u => u.status === 'completed').length || 0} days</span>
                                </div>
                                <div>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openEditModal(project);
                                    }}
                                    leftIcon={<Edit2 size={14} />}
                                    data-testid={`button-edit-expanded-${project.id}`}
                                  >
                                    Edit Details
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      <Modal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Project"
      >
        <form className="space-y-4" onSubmit={handleCreateSubmit} data-testid="form-create-project">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
              Client Email
            </label>
            <input 
              type="email" 
              required
              value={createForm.clientEmail}
              onChange={(e) => setCreateForm({ ...createForm, clientEmail: e.target.value })}
              className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-primary/50 outline-none transition-all focus:ring-1 focus:ring-primary/50" 
              placeholder="client@example.com"
              data-testid="input-client-email"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
              Project Name
            </label>
            <input 
              type="text" 
              required
              value={createForm.name}
              onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
              className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-primary/50 outline-none transition-all focus:ring-1 focus:ring-primary/50" 
              placeholder="e.g. Nexus AI Dashboard"
              data-testid="input-project-name"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                Total Price
              </label>
              <div className="relative">
                <DollarSign size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input 
                  type="number" 
                  value={createForm.priceTotal}
                  onChange={(e) => setCreateForm({ ...createForm, priceTotal: e.target.value })}
                  className="w-full bg-background border border-white/10 rounded-lg pl-10 pr-4 py-3 text-sm text-white focus:border-primary/50 outline-none transition-all focus:ring-1 focus:ring-primary/50" 
                  placeholder="10,000"
                  data-testid="input-total-price"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                Start Date
              </label>
              <input 
                type="date" 
                value={createForm.roadmapStartDate}
                onChange={(e) => setCreateForm({ ...createForm, roadmapStartDate: e.target.value })}
                className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-primary/50 outline-none transition-all focus:ring-1 focus:ring-primary/50"
                data-testid="input-start-date"
              />
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <Button 
              type="button" 
              variant="ghost"
              onClick={() => setIsCreateModalOpen(false)}
              data-testid="button-cancel-create"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="primary"
              glow
              disabled={createMutation.isPending}
              data-testid="button-submit-create"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 size={16} className="animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                'Create Project'
              )}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Project"
      >
        <form className="space-y-4" onSubmit={handleEditSubmit} data-testid="form-edit-project">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
              Project Name
            </label>
            <input 
              type="text" 
              disabled
              value={selectedProject?.name || ''}
              className="w-full bg-background/50 border border-white/5 rounded-lg px-4 py-3 text-sm text-gray-400 cursor-not-allowed"
              data-testid="input-edit-project-name"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
              Status
            </label>
            <select 
              value={editForm.status}
              onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
              className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-primary/50 outline-none transition-all appearance-none cursor-pointer"
              data-testid="select-edit-status"
            >
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
              Total Price
            </label>
            <div className="relative">
              <DollarSign size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input 
                type="number" 
                value={editForm.priceTotal}
                onChange={(e) => setEditForm({ ...editForm, priceTotal: e.target.value })}
                className="w-full bg-background border border-white/10 rounded-lg pl-10 pr-4 py-3 text-sm text-white focus:border-primary/50 outline-none transition-all focus:ring-1 focus:ring-primary/50" 
                placeholder="10,000"
                data-testid="input-edit-price"
              />
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <Button 
              type="button" 
              variant="ghost"
              onClick={() => setIsEditModalOpen(false)}
              data-testid="button-cancel-edit"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="primary"
              glow
              disabled={updateMutation.isPending}
              data-testid="button-submit-edit"
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 size={16} className="animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  );
};

export default ProjectManagement;
