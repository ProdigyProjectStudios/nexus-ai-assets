import React, { useState, useEffect } from 'react';
import { Pen, Video, FileText, CheckCircle2, Loader2, AlertCircle, FolderOpen } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import PageContainer from '../../components/common/PageContainer';
import SectionHeader from '../../components/common/SectionHeader';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/skeleton';
import { api } from '../../lib/api';

interface DailyUpdateData {
  id: string;
  dayIndex: number;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed';
  notes?: string;
  videoUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ProjectOption {
  id: string;
  name: string;
  clientEmail: string;
}

const DailyUpdates: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedUpdate, setSelectedUpdate] = useState<DailyUpdateData | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [editVideoUrl, setEditVideoUrl] = useState('');
  const [editStatus, setEditStatus] = useState<string>('pending');

  const { data: projectsData, isLoading: projectsLoading } = useQuery({
    queryKey: ['admin', 'projects'],
    queryFn: () => api.admin.getProjects(),
  });

  const projects: ProjectOption[] = projectsData?.projects || [];

  useEffect(() => {
    if (projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const { data: updatesData, isLoading: updatesLoading, error: updatesError } = useQuery({
    queryKey: ['admin', 'daily-updates', selectedProjectId],
    queryFn: () => api.admin.getDailyUpdates(selectedProjectId!),
    enabled: !!selectedProjectId,
  });

  const updates: DailyUpdateData[] = updatesData?.updates || [];

  const updateMutation = useMutation({
    mutationFn: ({ updateId, data }: { updateId: string; data: { status?: string; notes?: string } }) =>
      api.admin.updateDailyUpdate(selectedProjectId!, updateId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'daily-updates', selectedProjectId] });
      toast.success('Daily update saved successfully');
      setSelectedUpdate(null);
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update');
    },
  });

  const handleOpenEdit = (update: DailyUpdateData) => {
    setSelectedUpdate(update);
    setEditNotes(update.notes || '');
    setEditVideoUrl(update.videoUrl || '');
    setEditStatus(update.status);
  };

  const handleSaveUpdate = () => {
    if (!selectedUpdate) return;
    updateMutation.mutate({
      updateId: selectedUpdate.id,
      data: {
        status: editStatus,
        notes: editNotes,
      },
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'completed':
        return 'border-[#FF9F45]/30 bg-[#FF9F45]/5';
      case 'in_progress':
        return 'border-[#F45B29]/50 bg-[#F45B29]/5';
      default:
        return 'border-white/5 hover:border-white/20';
    }
  };

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 size={16} className="text-[#FF9F45]" />;
      case 'in_progress':
        return <div className="w-2 h-2 rounded-full bg-[#F45B29] animate-pulse" />;
      default:
        return <div className="w-2 h-2 rounded-full bg-gray-600" />;
    }
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  if (projectsLoading) {
    return (
      <PageContainer>
        <SectionHeader title="Daily Progress Updates" subtitle="Update roadmap status and add deliverables." />
        <div className="flex items-center justify-center min-h-[300px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </PageContainer>
    );
  }

  if (projects.length === 0) {
    return (
      <PageContainer>
        <SectionHeader title="Daily Progress Updates" subtitle="Update roadmap status and add deliverables." />
        <Card className="p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
            <FolderOpen size={28} className="text-gray-500" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2" data-testid="empty-title">No Projects Available</h3>
          <p className="text-gray-500">Create a project first to manage daily updates.</p>
        </Card>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <SectionHeader title="Daily Progress Updates" subtitle="Update roadmap status and add deliverables." />

      <div className="mb-8 max-w-sm">
        <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">Select Project</label>
        <select
          value={selectedProjectId || ''}
          onChange={(e) => setSelectedProjectId(e.target.value)}
          className="w-full bg-surface border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-primary/50"
          data-testid="select-project"
        >
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name} ({project.clientEmail})
            </option>
          ))}
        </select>
      </div>

      {updatesLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(14)].map((_, i) => (
            <Card key={i} className="h-32">
              <Skeleton className="h-4 w-16 mb-4 bg-white/5" />
              <Skeleton className="h-5 w-32 mb-2 bg-white/5" />
              <Skeleton className="h-3 w-full bg-white/5" />
            </Card>
          ))}
        </div>
      ) : updatesError ? (
        <Card className="p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-400">Failed to load daily updates. Please try again.</p>
        </Card>
      ) : updates.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
            <FileText size={28} className="text-gray-500" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No Daily Updates</h3>
          <p className="text-gray-500">This project doesn't have any roadmap days configured yet.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {updates.map((update) => (
            <Card
              key={update.id}
              className={`cursor-pointer group relative border transition-all ${getStatusStyle(update.status)}`}
              onClick={() => handleOpenEdit(update)}
              data-testid={`card-day-${update.dayIndex}`}
            >
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs font-mono text-gray-500">DAY {update.dayIndex}</span>
                {getStatusDisplay(update.status)}
              </div>
              <h4 className="text-white font-semibold mb-2" data-testid={`title-day-${update.dayIndex}`}>
                {update.title}
              </h4>
              <p className="text-xs text-gray-500 truncate">
                {update.notes || update.description || 'No notes yet...'}
              </p>

              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="p-1.5 bg-white/10 rounded-md backdrop-blur-md">
                  <Pen size={12} className="text-white" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={!!selectedUpdate}
        onClose={() => setSelectedUpdate(null)}
        title={`Update Day ${selectedUpdate?.dayIndex}: ${selectedUpdate?.title}`}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Status</label>
            <div className="flex gap-2">
              {['pending', 'in_progress', 'completed'].map((status) => (
                <button
                  key={status}
                  onClick={() => setEditStatus(status)}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg border capitalize ${
                    editStatus === status
                      ? 'bg-primary/20 text-primary border-primary/50'
                      : 'bg-white/5 text-gray-400 border-white/5 hover:bg-white/10'
                  }`}
                  data-testid={`button-status-${status}`}
                >
                  {status.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Daily Video Update</label>
            <div className="flex items-center gap-2 bg-background border border-white/10 rounded-lg px-3 py-2.5 focus-within:border-primary/50">
              <Video size={16} className="text-gray-500" />
              <input
                type="text"
                placeholder="https://..."
                value={editVideoUrl}
                onChange={(e) => setEditVideoUrl(e.target.value)}
                className="flex-1 bg-transparent text-sm text-white outline-none"
                data-testid="input-video-url"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Developer Notes</label>
            <div className="flex items-start gap-2 bg-background border border-white/10 rounded-lg px-3 py-2.5 focus-within:border-primary/50">
              <FileText size={16} className="text-gray-500 mt-1" />
              <textarea
                rows={4}
                className="flex-1 bg-transparent text-sm text-white outline-none resize-none"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Add notes about today's progress..."
                data-testid="textarea-notes"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              onClick={() => setSelectedUpdate(null)}
              className="px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white transition-colors"
              data-testid="button-cancel"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveUpdate}
              disabled={updateMutation.isPending}
              className="px-6 py-2 rounded-lg text-sm font-bold bg-primary text-black hover:bg-blue-400 transition-colors shadow-glow disabled:opacity-50 flex items-center gap-2"
              data-testid="button-save"
            >
              {updateMutation.isPending && <Loader2 size={16} className="animate-spin" />}
              Save Updates
            </button>
          </div>
        </div>
      </Modal>
    </PageContainer>
  );
};

export default DailyUpdates;
