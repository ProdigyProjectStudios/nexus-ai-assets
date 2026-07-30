import { Router, Response } from 'express';
import { Message } from '../models/Message';
import { Project } from '../models/Project';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { verifyToken, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/:projectId/messages', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    const limit = parseInt(req.query.limit as string) || 50;
    const before = req.query.before as string;

    const project = await Project.findById(projectId);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (userRole === 'client' && project.clientId.toString() !== userId) {
      return errorResponse(res, 'Access denied. This project does not belong to you.', 403);
    }

    let query: any = { projectId };
    if (before) {
      query.createdAt = { $lt: new Date(before) };
    }

    const messages = await Message.find(query)
      .sort({ createdAt: -1 })
      .limit(limit);

    const sortedMessages = messages.reverse();

    return successResponse(res, 'Messages loaded', {
      messages: sortedMessages.map((m) => ({
        id: m._id,
        projectId: m.projectId,
        fromUserId: m.fromUserId,
        type: m.type,
        text: m.text,
        fileUrl: m.fileUrl,
        createdAt: m.createdAt,
        readAt: m.readAt,
      })),
    });
  } catch (error) {
    console.error('Get messages error:', error);
    return errorResponse(res, 'Error fetching messages', 500);
  }
});

router.post('/:projectId/read', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    const project = await Project.findById(projectId);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (userRole === 'client' && project.clientId.toString() !== userId) {
      return errorResponse(res, 'Access denied. This project does not belong to you.', 403);
    }

    const result = await Message.updateMany(
      {
        projectId,
        readAt: null,
        fromUserId: { $ne: userId },
      },
      {
        $set: { readAt: new Date() },
      }
    );

    return successResponse(res, 'Messages marked as read', {
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error('Mark messages read error:', error);
    return errorResponse(res, 'Error marking messages as read', 500);
  }
});

export default router;
