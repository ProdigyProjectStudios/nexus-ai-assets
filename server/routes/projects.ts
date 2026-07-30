import { Router, Response } from 'express';
import { Project } from '../models/Project';
import { DailyUpdate } from '../models/DailyUpdate';
import { SetupItem } from '../models/SetupItem';
import { Payment } from '../models/Payment';
import { User } from '../models/User';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { verifyToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { clientId, clientEmail, name, priceTotal, paymentBreakdown, roadmapStartDate, contractUrl, scopeUrl } = req.body;

    if (!name) {
      return errorResponse(res, 'Project name is required', 400);
    }

    let client;
    if (clientId) {
      client = await User.findById(clientId);
    } else if (clientEmail) {
      client = await User.findOne({ email: clientEmail });
    }
    
    if (!client) {
      return errorResponse(res, 'Client not found. Please provide a valid clientId or clientEmail', 404);
    }

    const projectRoadmapStartDate = roadmapStartDate ? new Date(roadmapStartDate) : new Date();

    const project = await Project.create({
      clientId: client._id,
      name,
      priceTotal: priceTotal || 0,
      paymentBreakdown: paymentBreakdown || [],
      roadmapStartDate: projectRoadmapStartDate,
      contractUrl,
      scopeUrl,
    });

    const dailyUpdates = [];
    for (let i = 1; i <= 14; i++) {
      dailyUpdates.push({
        projectId: project._id,
        dayIndex: i,
        title: `Day ${i}`,
        description: '',
        status: 'pending',
      });
    }
    await DailyUpdate.insertMany(dailyUpdates);

    const setupItems = [
      { projectId: project._id, type: 'logo', label: 'Brand Logo', status: 'pending' },
      { projectId: project._id, type: 'urls', label: 'Primary URLs (domain, landing pages, etc.)', status: 'pending' },
      { projectId: project._id, type: 'accounts', label: 'Platform Accounts (email, CRM, etc.)', status: 'pending' },
      { projectId: project._id, type: 'domains', label: 'Domains & DNS', status: 'pending' },
      { projectId: project._id, type: 'misc', label: 'Other Setup Items', status: 'pending' },
    ];
    await SetupItem.insertMany(setupItems);

    return successResponse(res, 'Project created successfully with 14 daily updates and 5 setup items', {
      project: {
        id: project._id,
        clientId: project.clientId,
        name: project.name,
        status: project.status,
        priceTotal: project.priceTotal,
        paymentBreakdown: project.paymentBreakdown,
        roadmapStartDate: project.roadmapStartDate,
        contractUrl: project.contractUrl,
        scopeUrl: project.scopeUrl,
        createdAt: project.createdAt,
      },
    }, 201);
  } catch (error) {
    console.error('Create project error:', error);
    return errorResponse(res, 'Error creating project', 500);
  }
});

router.get('/', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const projects = await Project.find()
      .populate('clientId', 'email')
      .sort({ createdAt: -1 });

    const projectList = projects.map((p) => ({
      id: p._id,
      name: p.name,
      clientEmail: (p.clientId as any)?.email || 'Unknown',
      status: p.status,
      priceTotal: p.priceTotal,
      createdAt: p.createdAt,
    }));

    return successResponse(res, 'Projects retrieved successfully', { projects: projectList });
  } catch (error) {
    console.error('Get projects error:', error);
    return errorResponse(res, 'Error fetching projects', 500);
  }
});

router.get('/summary', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const allProjects = await Project.find().populate('clientId', 'email');

    const totalProjects = allProjects.length;
    const activeProjects = allProjects.filter((p) => p.status === 'active').length;
    const completedProjects = allProjects.filter((p) => p.status === 'completed').length;
    const pausedProjects = allProjects.filter((p) => p.status === 'paused').length;

    const progress = await Promise.all(
      allProjects.map(async (project: any) => {
        const doneCount = await DailyUpdate.countDocuments({
          projectId: project._id,
          status: 'done',
        });
        const progressPercentage = Math.round((doneCount / 14) * 100);
        return {
          projectId: project._id,
          name: project.name,
          clientEmail: project.clientId?.email || 'N/A',
          status: project.status,
          progressPercentage,
        };
      })
    );

    const allPayments = await Payment.find();
    const totalInvoiced = allPayments.reduce((sum, p) => sum + p.amount, 0);
    const totalPaid = allPayments.filter((p) => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
    const totalPending = allPayments.filter((p) => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);

    return successResponse(res, 'Project summary retrieved', {
      projects: {
        totalProjects,
        activeProjects,
        completedProjects,
        pausedProjects,
      },
      progress,
      payments: {
        totalInvoiced,
        totalPaid,
        totalPending,
      },
    });
  } catch (error) {
    console.error('Get project summary error:', error);
    return errorResponse(res, 'Error fetching project summary', 500);
  }
});

router.get('/progress', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const allProjects = await Project.find().populate('clientId', 'email');

    const items = await Promise.all(
      allProjects.map(async (project: any) => {
        const doneCount = await DailyUpdate.countDocuments({
          projectId: project._id,
          status: 'done',
        });
        const progressPercentage = Math.round((doneCount / 14) * 100);

        const latestUpdate = await DailyUpdate.findOne({ projectId: project._id })
          .sort({ updatedAt: -1 })
          .select('dayIndex updatedAt');

        return {
          projectId: project._id,
          projectName: project.name,
          clientEmail: project.clientId?.email || 'N/A',
          progressPercentage,
          latestUpdatedDayIndex: latestUpdate?.dayIndex,
          latestUpdatedAt: latestUpdate?.updatedAt,
        };
      })
    );

    return successResponse(res, 'Project progress retrieved', { items });
  } catch (error) {
    console.error('Get project progress error:', error);
    return errorResponse(res, 'Error fetching project progress', 500);
  }
});

router.get('/:id', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const project = await Project.findById(id).populate('clientId', 'email');
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    return successResponse(res, 'Project retrieved successfully', {
      project: {
        id: project._id,
        name: project.name,
        clientEmail: (project.clientId as any)?.email || 'Unknown',
        clientId: (project.clientId as any)?._id,
        status: project.status,
        priceTotal: project.priceTotal,
        paymentBreakdown: project.paymentBreakdown,
        roadmapStartDate: project.roadmapStartDate,
        contractUrl: project.contractUrl,
        scopeUrl: project.scopeUrl,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      },
    });
  } catch (error) {
    console.error('Get project error:', error);
    return errorResponse(res, 'Error fetching project', 500);
  }
});

router.patch('/:id', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, status, priceTotal, paymentBreakdown, contractUrl, scopeUrl } = req.body;

    const project = await Project.findById(id);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (name !== undefined) project.name = name;
    if (status !== undefined) project.status = status;
    if (priceTotal !== undefined) project.priceTotal = priceTotal;
    if (paymentBreakdown !== undefined) project.paymentBreakdown = paymentBreakdown;
    if (contractUrl !== undefined) project.contractUrl = contractUrl;
    if (scopeUrl !== undefined) project.scopeUrl = scopeUrl;

    await project.save();

    return successResponse(res, 'Project updated successfully', {
      project: {
        id: project._id,
        name: project.name,
        status: project.status,
        priceTotal: project.priceTotal,
        paymentBreakdown: project.paymentBreakdown,
        contractUrl: project.contractUrl,
        scopeUrl: project.scopeUrl,
        updatedAt: project.updatedAt,
      },
    });
  } catch (error) {
    console.error('Update project error:', error);
    return errorResponse(res, 'Error updating project', 500);
  }
});

router.put('/:id/pricing', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { priceTotal, paymentBreakdown } = req.body;

    const project = await Project.findById(id);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    if (priceTotal !== undefined) {
      if (typeof priceTotal !== 'number' || priceTotal < 0) {
        return errorResponse(res, 'priceTotal must be a positive number', 400);
      }
      project.priceTotal = priceTotal;
    }

    if (paymentBreakdown !== undefined) {
      if (!Array.isArray(paymentBreakdown)) {
        return errorResponse(res, 'paymentBreakdown must be an array', 400);
      }
      project.paymentBreakdown = paymentBreakdown;
    }

    await project.save();

    return successResponse(res, 'Project pricing updated', {
      project: {
        id: project._id,
        name: project.name,
        priceTotal: project.priceTotal,
        paymentBreakdown: project.paymentBreakdown,
        updatedAt: project.updatedAt,
      },
    });
  } catch (error) {
    console.error('Update project pricing error:', error);
    return errorResponse(res, 'Error updating project pricing', 500);
  }
});

router.get('/:id/daily-updates', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const project = await Project.findById(id);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    const updates = await DailyUpdate.find({ projectId: id }).sort({ dayIndex: 1 });

    return successResponse(res, 'Daily updates retrieved', {
      updates: updates.map((u) => ({
        id: u._id,
        dayIndex: u.dayIndex,
        title: u.title,
        description: u.description,
        status: u.status,
        notes: u.notes,
        videoUrl: u.videoUrl,
        iterationApproved: u.iterationApproved,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      })),
    });
  } catch (error) {
    console.error('Get daily updates error:', error);
    return errorResponse(res, 'Error fetching daily updates', 500);
  }
});

router.patch('/:id/daily-updates/:updateId', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id, updateId } = req.params;
    const { status, notes, videoUrl, title, description } = req.body;

    const project = await Project.findById(id);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    const update = await DailyUpdate.findOne({ _id: updateId, projectId: id });
    if (!update) {
      return errorResponse(res, 'Daily update not found', 404);
    }

    if (status !== undefined) update.status = status;
    if (notes !== undefined) update.notes = notes;
    if (videoUrl !== undefined) update.videoUrl = videoUrl;
    if (title !== undefined) update.title = title;
    if (description !== undefined) update.description = description;

    await update.save();

    return successResponse(res, 'Daily update saved', {
      update: {
        id: update._id,
        dayIndex: update.dayIndex,
        title: update.title,
        description: update.description,
        status: update.status,
        notes: update.notes,
        videoUrl: update.videoUrl,
        iterationApproved: update.iterationApproved,
        updatedAt: update.updatedAt,
      },
    });
  } catch (error) {
    console.error('Update daily update error:', error);
    return errorResponse(res, 'Error updating daily update', 500);
  }
});

export default router;
