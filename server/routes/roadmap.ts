import { Router, Response } from 'express';
import { DailyUpdate } from '../models/DailyUpdate';
import { Project } from '../models/Project';
import { User } from '../models/User';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { verifyToken, requireAdmin, AuthRequest } from '../middleware/auth';
import { sendDailyUpdateCompletedEmail } from '../services/resend';

const router = Router();

router.put('/admin/projects/:projectId/daily/:dayIndex', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { projectId, dayIndex } = req.params;
    const { title, description, videoUrl, status } = req.body;

    const dayIndexNum = parseInt(dayIndex, 10);
    if (isNaN(dayIndexNum) || dayIndexNum < 1 || dayIndexNum > 14) {
      return errorResponse(res, 'dayIndex must be between 1 and 14', 400);
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    const dailyUpdate = await DailyUpdate.findOne({ projectId, dayIndex: dayIndexNum });
    if (!dailyUpdate) {
      return errorResponse(res, 'Daily update not found', 404);
    }

    if (title !== undefined) dailyUpdate.title = title;
    if (description !== undefined) dailyUpdate.description = description;
    if (videoUrl !== undefined) dailyUpdate.videoUrl = videoUrl;
    if (status !== undefined) {
      dailyUpdate.status = status;
      if (status === 'done') {
        const client = await User.findById(project.clientId);
        if (client) {
          sendDailyUpdateCompletedEmail(
            { email: client.email },
            { name: project.name },
            { dayIndex: dayIndexNum, title: dailyUpdate.title }
          ).catch(console.error);
        }
      }
    }

    await dailyUpdate.save();

    return successResponse(res, 'Daily update updated successfully', {
      dailyUpdate: {
        id: dailyUpdate._id,
        projectId: dailyUpdate.projectId,
        dayIndex: dailyUpdate.dayIndex,
        title: dailyUpdate.title,
        description: dailyUpdate.description,
        videoUrl: dailyUpdate.videoUrl,
        status: dailyUpdate.status,
        clientFeedback: dailyUpdate.clientFeedback,
        iterationApproved: dailyUpdate.iterationApproved,
        updatedAt: dailyUpdate.updatedAt,
      },
    });
  } catch (error) {
    console.error('Update daily progress error:', error);
    return errorResponse(res, 'Error updating daily progress', 500);
  }
});

router.post('/client/projects/:projectId/daily/:dayIndex/feedback', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { projectId, dayIndex } = req.params;
    const { feedback, iterationApproved } = req.body;
    const userId = req.user?.id;

    const dayIndexNum = parseInt(dayIndex, 10);
    if (isNaN(dayIndexNum) || dayIndexNum < 1 || dayIndexNum > 14) {
      return errorResponse(res, 'dayIndex must be between 1 and 14', 400);
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (project.clientId.toString() !== userId) {
      return errorResponse(res, 'Access denied. This project does not belong to you.', 403);
    }

    const dailyUpdate = await DailyUpdate.findOne({ projectId, dayIndex: dayIndexNum });
    if (!dailyUpdate) {
      return errorResponse(res, 'Daily update not found', 404);
    }

    if (feedback !== undefined) dailyUpdate.clientFeedback = feedback;
    if (iterationApproved !== undefined) dailyUpdate.iterationApproved = iterationApproved;

    await dailyUpdate.save();

    return successResponse(res, 'Feedback submitted successfully', {
      dailyUpdate: {
        id: dailyUpdate._id,
        projectId: dailyUpdate.projectId,
        dayIndex: dailyUpdate.dayIndex,
        title: dailyUpdate.title,
        status: dailyUpdate.status,
        clientFeedback: dailyUpdate.clientFeedback,
        iterationApproved: dailyUpdate.iterationApproved,
        updatedAt: dailyUpdate.updatedAt,
      },
    });
  } catch (error) {
    console.error('Submit feedback error:', error);
    return errorResponse(res, 'Error submitting feedback', 500);
  }
});

export default router;
