import { Router, Response } from 'express';
import { Project } from '../models/Project';
import { DailyUpdate } from '../models/DailyUpdate';
import { SetupItem } from '../models/SetupItem';
import { Payment } from '../models/Payment';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { verifyToken, AuthRequest } from '../middleware/auth';
import { getPresignedUploadUrl } from '../services/s3';

const router = Router();

router.get('/projects', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    const projects = await Project.find({ clientId: userId }).sort({ createdAt: -1 });

    const projectList = await Promise.all(
      projects.map(async (project) => {
        const dailyUpdates = await DailyUpdate.find({ projectId: project._id });
        const doneCount = dailyUpdates.filter((d) => d.status === 'done').length;
        const progressPercentage = Math.round((doneCount / 14) * 100);

        return {
          id: project._id,
          name: project.name,
          status: project.status,
          createdAt: project.createdAt,
          progressPercentage,
        };
      })
    );

    return successResponse(res, 'Projects retrieved successfully', { projects: projectList });
  } catch (error) {
    console.error('Get client projects error:', error);
    return errorResponse(res, 'Error fetching projects', 500);
  }
});

router.get('/projects/:id/overview', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const project = await Project.findById(id);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (project.clientId.toString() !== userId) {
      return errorResponse(res, 'Access denied. This project does not belong to you.', 403);
    }

    const dailyUpdates = await DailyUpdate.find({ projectId: id }).sort({ dayIndex: 1 });
    const doneCount = dailyUpdates.filter((d) => d.status === 'done').length;
    const progressPercentage = Math.round((doneCount / 14) * 100);

    const nextMilestone = dailyUpdates.find((d) => d.status !== 'done');

    return successResponse(res, 'Project overview retrieved successfully', {
      project: {
        id: project._id,
        name: project.name,
        status: project.status,
        priceTotal: project.priceTotal,
        roadmapStartDate: project.roadmapStartDate,
        createdAt: project.createdAt,
      },
      progressPercentage,
      nextMilestone: nextMilestone
        ? {
            dayIndex: nextMilestone.dayIndex,
            title: nextMilestone.title,
            status: nextMilestone.status,
          }
        : null,
    });
  } catch (error) {
    console.error('Get project overview error:', error);
    return errorResponse(res, 'Error fetching project overview', 500);
  }
});

router.get('/projects/:id/roadmap', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const project = await Project.findById(id);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (project.clientId.toString() !== userId) {
      return errorResponse(res, 'Access denied. This project does not belong to you.', 403);
    }

    const dailyUpdates = await DailyUpdate.find({ projectId: id }).sort({ dayIndex: 1 });

    const roadmap = dailyUpdates.map((d) => ({
      id: d._id,
      dayIndex: d.dayIndex,
      title: d.title,
      description: d.description,
      videoUrl: d.videoUrl,
      status: d.status,
      clientFeedback: d.clientFeedback,
      iterationApproved: d.iterationApproved,
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    }));

    return successResponse(res, 'Roadmap retrieved successfully', { roadmap });
  } catch (error) {
    console.error('Get roadmap error:', error);
    return errorResponse(res, 'Error fetching roadmap', 500);
  }
});

// Default setup items to create for a project
const DEFAULT_SETUP_ITEMS = [
  { type: 'misc', label: 'Brand Guidelines', description: 'Provide your brand guidelines and style preferences' },
  { type: 'logo', label: 'Logo Upload', description: 'Upload your logo in SVG or PNG format' },
  { type: 'misc', label: 'Brand Colors', description: 'Provide your primary and secondary brand colors (hex codes)' },
  { type: 'domains', label: 'Domain Info', description: 'Provide your domain name and DNS configuration details' },
  { type: 'accounts', label: 'Payment Setup', description: 'Configure your Stripe or payment gateway credentials' },
];

// Get setup items for a project
router.get('/projects/:id/setup-items', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const project = await Project.findById(id);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (project.clientId.toString() !== userId) {
      return errorResponse(res, 'Access denied', 403);
    }

    let items = await SetupItem.find({ projectId: id }).sort({ createdAt: 1 });

    // If no items exist, create default ones
    if (items.length === 0) {
      const createdItems = await Promise.all(
        DEFAULT_SETUP_ITEMS.map((item, index) =>
          SetupItem.create({
            projectId: id,
            type: item.type,
            label: item.label,
            description: item.description,
            status: 'pending',
            order: index,
          })
        )
      );
      items = createdItems;
    }

    const formattedItems = items.map((item) => ({
      id: item._id,
      type: item.type,
      label: item.label,
      description: (item as any).description || '',
      value: item.value || '',
      fileUrl: item.fileUrl || '',
      status: item.status,
      completed: item.status === 'submitted' || item.status === 'approved',
    }));

    return successResponse(res, 'Setup items retrieved', { items: formattedItems });
  } catch (error) {
    console.error('Get setup items error:', error);
    return errorResponse(res, 'Error fetching setup items', 500);
  }
});

// Update a setup item
router.patch('/projects/:id/setup-items/:itemId', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { id, itemId } = req.params;
    const userId = req.user?.id;
    const { completed, userInput, fileUrl } = req.body;

    const project = await Project.findById(id);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (project.clientId.toString() !== userId) {
      return errorResponse(res, 'Access denied', 403);
    }

    const item = await SetupItem.findOne({ _id: itemId, projectId: id });
    if (!item) {
      return errorResponse(res, 'Setup item not found', 404);
    }

    // Update fields
    if (userInput !== undefined) {
      item.value = userInput;
    }
    if (fileUrl !== undefined) {
      item.fileUrl = fileUrl;
    }
    if (completed !== undefined) {
      item.status = completed ? 'submitted' : 'pending';
    }

    await item.save();

    return successResponse(res, 'Setup item updated', {
      item: {
        id: item._id,
        type: item.type,
        label: item.label,
        description: (item as any).description || '',
        value: item.value || '',
        fileUrl: item.fileUrl || '',
        status: item.status,
        completed: item.status === 'submitted' || item.status === 'approved',
      },
    });
  } catch (error) {
    console.error('Update setup item error:', error);
    return errorResponse(res, 'Error updating setup item', 500);
  }
});

// Get presigned URL for logo upload
router.post('/projects/:id/setup-items/upload-url', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const { filename, contentType } = req.body;

    const project = await Project.findById(id);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (project.clientId.toString() !== userId) {
      return errorResponse(res, 'Access denied', 403);
    }

    if (!filename || !contentType) {
      return errorResponse(res, 'Filename and contentType are required', 400);
    }

    const key = `projects/${id}/setup/${Date.now()}-${filename}`;
    const { uploadUrl, fileUrl } = await getPresignedUploadUrl({ key, contentType });

    return successResponse(res, 'Upload URL generated', { uploadUrl, fileUrl });
  } catch (error) {
    console.error('Get upload URL error:', error);
    return errorResponse(res, 'Error generating upload URL', 500);
  }
});

// Get payments for a project
router.get('/projects/:id/payments', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const project = await Project.findById(id);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (project.clientId.toString() !== userId) {
      return errorResponse(res, 'Access denied', 403);
    }

    const payments = await Payment.find({ projectId: id }).sort({ dueDate: 1 });

    const formattedPayments = payments.map((p) => ({
      id: p._id,
      milestone: p.milestone,
      amount: p.amount,
      dueDate: p.dueDate,
      status: p.status,
      paidAt: p.paidAt,
      invoiceUrl: p.invoiceUrl,
      createdAt: p.createdAt,
    }));

    return successResponse(res, 'Payments retrieved', { payments: formattedPayments });
  } catch (error) {
    console.error('Get payments error:', error);
    return errorResponse(res, 'Error fetching payments', 500);
  }
});

// Update user profile
router.put('/profile', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { name, email, company, phone } = req.body;

    const { User } = await import('../models/User');
    const user = await User.findById(userId);
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (company) user.company = company;
    if (phone) user.phone = phone;

    await user.save();

    return successResponse(res, 'Profile updated successfully', {
      user: { id: user._id, email: user.email, name: user.name, company: user.company, phone: user.phone }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return errorResponse(res, 'Error updating profile', 500);
  }
});

// Change password
router.put('/password', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return errorResponse(res, 'Current and new password are required', 400);
    }

    const bcrypt = await import('bcryptjs');
    const { User } = await import('../models/User');
    
    const user = await User.findById(userId).select('+password');
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return errorResponse(res, 'Current password is incorrect', 400);
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    return successResponse(res, 'Password changed successfully', { success: true });
  } catch (error) {
    console.error('Change password error:', error);
    return errorResponse(res, 'Error changing password', 500);
  }
});

// Update notification preferences
router.put('/notifications', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const preferences = req.body;

    const { User } = await import('../models/User');
    const user = await User.findById(userId);
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    user.notificationPreferences = { ...user.notificationPreferences, ...preferences };
    await user.save();

    return successResponse(res, 'Notification preferences saved', { preferences: user.notificationPreferences });
  } catch (error) {
    console.error('Update notifications error:', error);
    return errorResponse(res, 'Error updating notification preferences', 500);
  }
});

export default router;
