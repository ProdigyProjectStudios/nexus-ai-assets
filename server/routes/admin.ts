import { Router, Response } from 'express';
import { User } from '../models/User';
import { Project } from '../models/Project';
import { Payment } from '../models/Payment';
import { Request as ServiceRequest } from '../models/Request';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { verifyToken, requireAdmin, AuthRequest } from '../middleware/auth';
import { sendClientStatusUpdateEmail, sendRequestStatusUpdateEmail } from '../services/resend';

const router = Router();

router.use(verifyToken);
router.use(requireAdmin);

router.get('/pending-users', async (req: AuthRequest, res: Response) => {
  try {
    const pendingUsers = await User.find({ status: 'pending' })
      .select('-password')
      .sort({ createdAt: -1 });

    return successResponse(res, 'Pending users retrieved successfully', {
      users: pendingUsers,
      count: pendingUsers.length,
    });
  } catch (error) {
    console.error('Get pending users error:', error);
    return errorResponse(res, 'Error fetching pending users', 500);
  }
});

router.patch('/approve/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (user.status === 'approved') {
      return errorResponse(res, 'User is already approved', 400);
    }

    user.status = 'approved';
    await user.save();

    sendClientStatusUpdateEmail({ email: user.email }, 'approved').catch(console.error);

    return successResponse(res, 'User approved successfully', {
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (error) {
    console.error('Approve user error:', error);
    return errorResponse(res, 'Error approving user', 500);
  }
});

router.patch('/reject/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (user.status === 'rejected') {
      return errorResponse(res, 'User is already rejected', 400);
    }

    user.status = 'rejected';
    await user.save();

    sendClientStatusUpdateEmail({ email: user.email }, 'rejected').catch(console.error);

    return successResponse(res, 'User rejected successfully', {
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (error) {
    console.error('Reject user error:', error);
    return errorResponse(res, 'Error rejecting user', 500);
  }
});

router.get('/requests', async (req: AuthRequest, res: Response) => {
  try {
    const { type, status, projectId, clientId } = req.query;
    const query: any = {};
    if (type) query.type = type;
    if (status) query.status = status;
    if (projectId) query.projectId = projectId;
    if (clientId) query.clientId = clientId;

    const requests = await ServiceRequest.find(query)
      .populate('clientId', 'email')
      .populate('projectId', 'name')
      .sort({ createdAt: -1 });

    return successResponse(res, 'Requests retrieved', {
      requests: requests.map((r: any) => ({
        id: r._id,
        projectId: r.projectId?._id,
        projectName: r.projectId?.name,
        clientId: r.clientId?._id,
        clientEmail: r.clientId?.email,
        type: r.type,
        status: r.status,
        payload: r.payload,
        adminNotes: r.adminNotes,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
    });
  } catch (error) {
    console.error('Get admin requests error:', error);
    return errorResponse(res, 'Error fetching requests', 500);
  }
});

router.get('/requests/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const request = await ServiceRequest.findById(id)
      .populate('clientId', 'email')
      .populate('projectId', 'name');

    if (!request) {
      return errorResponse(res, 'Request not found', 404);
    }

    return successResponse(res, 'Request retrieved', {
      request: {
        id: request._id,
        projectId: (request.projectId as any)?._id,
        projectName: (request.projectId as any)?.name,
        clientId: (request.clientId as any)?._id,
        clientEmail: (request.clientId as any)?.email,
        type: request.type,
        status: request.status,
        payload: request.payload,
        adminNotes: request.adminNotes,
        createdAt: request.createdAt,
        updatedAt: request.updatedAt,
      },
    });
  } catch (error) {
    console.error('Get request detail error:', error);
    return errorResponse(res, 'Error fetching request', 500);
  }
});

router.put('/requests/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    if (!status || !['pending', 'approved', 'rejected'].includes(status)) {
      return errorResponse(res, 'Valid status is required (pending, approved, rejected)', 400);
    }

    const request = await ServiceRequest.findById(id);
    if (!request) {
      return errorResponse(res, 'Request not found', 404);
    }

    request.status = status;
    if (adminNotes !== undefined) request.adminNotes = adminNotes;
    await request.save();

    if (status === 'approved' || status === 'rejected') {
      const client = await User.findById(request.clientId);
      if (client) {
        sendRequestStatusUpdateEmail(
          { type: request.type, status, adminNotes: request.adminNotes },
          { email: client.email }
        ).catch(console.error);
      }
    }

    return successResponse(res, 'Request updated', {
      request: {
        id: request._id,
        projectId: request.projectId,
        clientId: request.clientId,
        type: request.type,
        status: request.status,
        payload: request.payload,
        adminNotes: request.adminNotes,
        updatedAt: request.updatedAt,
      },
    });
  } catch (error) {
    console.error('Update request error:', error);
    return errorResponse(res, 'Error updating request', 500);
  }
});

router.get('/clients', async (req: AuthRequest, res: Response) => {
  try {
    const clients = await User.find({ role: 'client' }).select('-password');

    const clientSummaries = await Promise.all(
      clients.map(async (client) => {
        const projects = await Project.find({ clientId: client._id });
        const projectsCount = projects.length;
        const activeProjectsCount = projects.filter((p) => p.status === 'active').length;
        const totalValue = projects.reduce((sum, p) => sum + (p.priceTotal || 0), 0);

        const projectIds = projects.map((p) => p._id);
        const payments = await Payment.find({ projectId: { $in: projectIds }, status: 'paid' });
        const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);

        return {
          id: client._id,
          email: client.email,
          status: client.status,
          projectsCount,
          activeProjects: activeProjectsCount,
          totalValue,
          totalPaid,
        };
      })
    );

    return successResponse(res, 'Clients retrieved', { clients: clientSummaries });
  } catch (error) {
    console.error('Get clients error:', error);
    return errorResponse(res, 'Error fetching clients', 500);
  }
});

// Update admin profile
router.put('/profile', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { name, email } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (name) user.name = name;
    if (email) user.email = email;

    await user.save();

    return successResponse(res, 'Profile updated successfully', {
      user: { id: user._id, email: user.email, name: user.name }
    });
  } catch (error) {
    console.error('Update admin profile error:', error);
    return errorResponse(res, 'Error updating profile', 500);
  }
});

// Clear all chat messages (admin only)
router.delete('/clear-chat', async (req: AuthRequest, res: Response) => {
  try {
    const { Message } = await import('../models/Message');
    const result = await Message.deleteMany({});
    return successResponse(res, 'Chat messages cleared', { deletedCount: result.deletedCount });
  } catch (error) {
    console.error('Clear chat error:', error);
    return errorResponse(res, 'Error clearing chat messages', 500);
  }
});

// Change admin password
router.put('/password', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return errorResponse(res, 'Current and new password are required', 400);
    }

    const bcrypt = await import('bcryptjs');
    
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
    console.error('Change admin password error:', error);
    return errorResponse(res, 'Error changing password', 500);
  }
});

export default router;
