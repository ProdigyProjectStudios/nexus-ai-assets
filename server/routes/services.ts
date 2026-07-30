import { Router, Response } from 'express';
import { SetupItem } from '../models/SetupItem';
import { Project } from '../models/Project';
import { Request as ServiceRequest } from '../models/Request';
import { User } from '../models/User';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { verifyToken, requireAdmin, AuthRequest } from '../middleware/auth';
import { getPresignedUploadUrl } from '../services/s3';
import { sendNewRequestAdminNotification } from '../services/resend';

async function validateProjectOwnership(projectId: string, userId: string, userRole: string): Promise<{ valid: boolean; project?: any; error?: string }> {
  const project = await Project.findById(projectId);
  if (!project) {
    return { valid: false, error: 'Project not found' };
  }
  if (userRole === 'client' && project.clientId.toString() !== userId) {
    return { valid: false, error: 'Access denied. This project does not belong to you.' };
  }
  return { valid: true, project };
}

const router = Router();

const DEFAULT_SETUP_ITEMS = [
  { type: 'logo', label: 'Brand Logo' },
  { type: 'urls', label: 'Primary URLs (domain, landing pages, etc.)' },
  { type: 'accounts', label: 'Platform Accounts (email, CRM, etc.)' },
  { type: 'domains', label: 'Domains & DNS' },
  { type: 'misc', label: 'Other Setup Items' },
];

router.get('/client/projects/:projectId/setup', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?.id;

    const project = await Project.findById(projectId);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (project.clientId.toString() !== userId) {
      return errorResponse(res, 'Access denied. This project does not belong to you.', 403);
    }

    let setupItems = await SetupItem.find({ projectId }).sort({ type: 1 });

    if (setupItems.length === 0) {
      const newItems = DEFAULT_SETUP_ITEMS.map((item) => ({
        projectId,
        type: item.type,
        label: item.label,
        status: 'pending',
      }));
      await SetupItem.insertMany(newItems);
      setupItems = await SetupItem.find({ projectId }).sort({ type: 1 });
    }

    return successResponse(res, 'Setup items retrieved successfully', {
      setupItems: setupItems.map((item) => ({
        id: item._id,
        projectId: item.projectId,
        type: item.type,
        label: item.label,
        value: item.value,
        fileUrl: item.fileUrl,
        status: item.status,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      })),
    });
  } catch (error) {
    console.error('Get setup items error:', error);
    return errorResponse(res, 'Error fetching setup items', 500);
  }
});

router.put('/client/setup/:setupItemId', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { setupItemId } = req.params;
    const { value, fileUrl } = req.body;
    const userId = req.user?.id;

    const setupItem = await SetupItem.findById(setupItemId);
    if (!setupItem) {
      return errorResponse(res, 'Setup item not found', 404);
    }

    const project = await Project.findById(setupItem.projectId);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (project.clientId.toString() !== userId) {
      return errorResponse(res, 'Access denied. This project does not belong to you.', 403);
    }

    if (value !== undefined) setupItem.value = value;
    if (fileUrl !== undefined) setupItem.fileUrl = fileUrl;
    setupItem.status = 'submitted';

    await setupItem.save();

    return successResponse(res, 'Setup item updated successfully', {
      setupItem: {
        id: setupItem._id,
        projectId: setupItem.projectId,
        type: setupItem.type,
        label: setupItem.label,
        value: setupItem.value,
        fileUrl: setupItem.fileUrl,
        status: setupItem.status,
        updatedAt: setupItem.updatedAt,
      },
    });
  } catch (error) {
    console.error('Update setup item error:', error);
    return errorResponse(res, 'Error updating setup item', 500);
  }
});

router.put('/admin/setup/:setupItemId/approve', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { setupItemId } = req.params;

    const setupItem = await SetupItem.findById(setupItemId);
    if (!setupItem) {
      return errorResponse(res, 'Setup item not found', 404);
    }

    setupItem.status = 'approved';
    await setupItem.save();

    return successResponse(res, 'Setup item approved successfully', {
      setupItem: {
        id: setupItem._id,
        projectId: setupItem.projectId,
        type: setupItem.type,
        label: setupItem.label,
        value: setupItem.value,
        fileUrl: setupItem.fileUrl,
        status: setupItem.status,
        updatedAt: setupItem.updatedAt,
      },
    });
  } catch (error) {
    console.error('Approve setup item error:', error);
    return errorResponse(res, 'Error approving setup item', 500);
  }
});

router.post('/uploads/chat-media', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { projectId, fileName, contentType } = req.body;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    if (!projectId || !fileName || !contentType) {
      return errorResponse(res, 'projectId, fileName, and contentType are required', 400);
    }

    if (!contentType.startsWith('audio/') && !contentType.startsWith('video/')) {
      return errorResponse(res, 'contentType must be audio or video type', 400);
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (userRole === 'client' && project.clientId.toString() !== userId) {
      return errorResponse(res, 'Access denied. This project does not belong to you.', 403);
    }

    const timestamp = Date.now();
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const key = `chat-media/${projectId}/${timestamp}-${sanitizedFileName}`;

    const { uploadUrl, fileUrl } = await getPresignedUploadUrl({
      key,
      contentType,
    });

    return successResponse(res, 'Upload URL generated', {
      uploadUrl,
      fileUrl,
    });
  } catch (error) {
    console.error('Generate chat media upload URL error:', error);
    if ((error as Error).message.includes('not configured')) {
      return errorResponse(res, 'S3 storage not configured. Please contact admin.', 500);
    }
    return errorResponse(res, 'Error generating upload URL', 500);
  }
});

router.post('/uploads/logo', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { projectId, fileName, contentType } = req.body;
    const userId = req.user?.id;

    if (!projectId || !fileName || !contentType) {
      return errorResponse(res, 'projectId, fileName, and contentType are required', 400);
    }

    if (!contentType.startsWith('image/')) {
      return errorResponse(res, 'contentType must be an image type (e.g., image/png, image/jpeg)', 400);
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (project.clientId.toString() !== userId) {
      return errorResponse(res, 'Access denied. This project does not belong to you.', 403);
    }

    const timestamp = Date.now();
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const key = `logos/${projectId}/${timestamp}-${sanitizedFileName}`;

    const { uploadUrl, fileUrl } = await getPresignedUploadUrl({
      key,
      contentType,
    });

    return successResponse(res, 'Upload URL generated', {
      uploadUrl,
      fileUrl,
    });
  } catch (error) {
    console.error('Generate upload URL error:', error);
    if ((error as Error).message.includes('not configured')) {
      return errorResponse(res, 'S3 storage not configured. Please contact admin.', 500);
    }
    return errorResponse(res, 'Error generating upload URL', 500);
  }
});

router.post('/client/projects/:projectId/requests/testimonial', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    if (userRole !== 'client') {
      return errorResponse(res, 'Only clients can submit testimonials', 403);
    }

    const validation = await validateProjectOwnership(projectId, userId!, userRole);
    if (!validation.valid) {
      return errorResponse(res, validation.error!, validation.error === 'Project not found' ? 404 : 403);
    }

    const { title, quote, rating, permissionToUse } = req.body;

    const request = await ServiceRequest.create({
      projectId,
      clientId: userId,
      type: 'testimonial',
      status: 'pending',
      payload: { title, quote, rating, permissionToUse },
    });

    const client = await User.findById(userId);
    if (client) {
      sendNewRequestAdminNotification(
        { type: 'testimonial', payload: request.payload },
        { email: client.email },
        { name: validation.project.name }
      ).catch(console.error);
    }

    return successResponse(res, 'Testimonial request submitted', {
      request: {
        id: request._id,
        projectId: request.projectId,
        clientId: request.clientId,
        type: request.type,
        status: request.status,
        payload: request.payload,
        createdAt: request.createdAt,
      },
    }, 201);
  } catch (error) {
    console.error('Submit testimonial error:', error);
    return errorResponse(res, 'Error submitting testimonial', 500);
  }
});

router.post('/client/projects/:projectId/requests/lead-gen', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    if (userRole !== 'client') {
      return errorResponse(res, 'Only clients can submit lead-gen requests', 403);
    }

    const validation = await validateProjectOwnership(projectId, userId!, userRole);
    if (!validation.valid) {
      return errorResponse(res, validation.error!, validation.error === 'Project not found' ? 404 : 403);
    }

    const { niche, targetMarket, budgetRange, goals } = req.body;

    const request = await ServiceRequest.create({
      projectId,
      clientId: userId,
      type: 'lead-gen',
      status: 'pending',
      payload: { niche, targetMarket, budgetRange, goals },
    });

    const client = await User.findById(userId);
    if (client) {
      sendNewRequestAdminNotification(
        { type: 'lead-gen', payload: request.payload },
        { email: client.email },
        { name: validation.project.name }
      ).catch(console.error);
    }

    return successResponse(res, 'Lead-gen request submitted', {
      request: {
        id: request._id,
        projectId: request.projectId,
        clientId: request.clientId,
        type: request.type,
        status: request.status,
        payload: request.payload,
        createdAt: request.createdAt,
      },
    }, 201);
  } catch (error) {
    console.error('Submit lead-gen error:', error);
    return errorResponse(res, 'Error submitting lead-gen request', 500);
  }
});

router.post('/client/projects/:projectId/requests/white-label', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    if (userRole !== 'client') {
      return errorResponse(res, 'Only clients can submit white-label requests', 403);
    }

    const validation = await validateProjectOwnership(projectId, userId!, userRole);
    if (!validation.valid) {
      return errorResponse(res, validation.error!, validation.error === 'Project not found' ? 404 : 403);
    }

    const { brandName, customDomain, resellerPlan, notes } = req.body;

    const request = await ServiceRequest.create({
      projectId,
      clientId: userId,
      type: 'white-label',
      status: 'pending',
      payload: { brandName, customDomain, resellerPlan, notes },
    });

    const client = await User.findById(userId);
    if (client) {
      sendNewRequestAdminNotification(
        { type: 'white-label', payload: request.payload },
        { email: client.email },
        { name: validation.project.name }
      ).catch(console.error);
    }

    return successResponse(res, 'White-label request submitted', {
      request: {
        id: request._id,
        projectId: request.projectId,
        clientId: request.clientId,
        type: request.type,
        status: request.status,
        payload: request.payload,
        createdAt: request.createdAt,
      },
    }, 201);
  } catch (error) {
    console.error('Submit white-label error:', error);
    return errorResponse(res, 'Error submitting white-label request', 500);
  }
});

router.get('/client/projects/:projectId/requests', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    if (userRole !== 'client') {
      return errorResponse(res, 'Only clients can view their requests', 403);
    }

    const validation = await validateProjectOwnership(projectId, userId!, userRole);
    if (!validation.valid) {
      return errorResponse(res, validation.error!, validation.error === 'Project not found' ? 404 : 403);
    }

    const { type, status } = req.query;
    const query: any = { projectId, clientId: userId };
    if (type) query.type = type;
    if (status) query.status = status;

    const requests = await ServiceRequest.find(query).sort({ createdAt: -1 });

    return successResponse(res, 'Requests retrieved', {
      requests: requests.map((r) => ({
        id: r._id,
        projectId: r.projectId,
        clientId: r.clientId,
        type: r.type,
        status: r.status,
        payload: r.payload,
        adminNotes: r.adminNotes,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
    });
  } catch (error) {
    console.error('Get client requests error:', error);
    return errorResponse(res, 'Error fetching requests', 500);
  }
});

export default router;
