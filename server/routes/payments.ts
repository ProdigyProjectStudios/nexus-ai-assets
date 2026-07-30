import { Router, Response } from 'express';
import { Payment } from '../models/Payment';
import { Project } from '../models/Project';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { verifyToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/admin/projects/:projectId/payments', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const { label, amount, status, dueDate, notes } = req.body;

    if (!label || amount === undefined) {
      return errorResponse(res, 'label and amount are required', 400);
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return errorResponse(res, 'Project not found', 404);
    }

    const payment = await Payment.create({
      projectId,
      label,
      amount,
      status: status || 'pending',
      dueDate: dueDate ? new Date(dueDate) : undefined,
      notes,
    });

    return successResponse(res, 'Payment created successfully', {
      payment: {
        id: payment._id,
        projectId: payment.projectId,
        label: payment.label,
        amount: payment.amount,
        status: payment.status,
        dueDate: payment.dueDate,
        notes: payment.notes,
        createdAt: payment.createdAt,
      },
    }, 201);
  } catch (error) {
    console.error('Create payment error:', error);
    return errorResponse(res, 'Error creating payment', 500);
  }
});

router.put('/admin/payments/:paymentId', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { paymentId } = req.params;
    const { status, paidAt, notes } = req.body;

    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return errorResponse(res, 'Payment not found', 404);
    }

    if (status !== undefined) {
      payment.status = status;
      if (status === 'paid' && !paidAt && !payment.paidAt) {
        payment.paidAt = new Date();
      }
    }
    if (paidAt !== undefined) payment.paidAt = new Date(paidAt);
    if (notes !== undefined) payment.notes = notes;

    await payment.save();

    return successResponse(res, 'Payment updated successfully', {
      payment: {
        id: payment._id,
        projectId: payment.projectId,
        label: payment.label,
        amount: payment.amount,
        status: payment.status,
        dueDate: payment.dueDate,
        paidAt: payment.paidAt,
        notes: payment.notes,
        updatedAt: payment.updatedAt,
      },
    });
  } catch (error) {
    console.error('Update payment error:', error);
    return errorResponse(res, 'Error updating payment', 500);
  }
});

router.get('/client/projects/:projectId/payments', verifyToken, async (req: AuthRequest, res: Response) => {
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

    const payments = await Payment.find({ projectId }).sort({ dueDate: 1, createdAt: 1 });

    const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0);
    const totalPaid = payments.filter((p) => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
    const totalPending = payments.filter((p) => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);

    const pendingPayments = payments.filter((p) => p.status === 'pending');
    const nextDuePayment = pendingPayments.length > 0 ? {
      id: pendingPayments[0]._id,
      label: pendingPayments[0].label,
      amount: pendingPayments[0].amount,
      dueDate: pendingPayments[0].dueDate,
    } : null;

    return successResponse(res, 'Payments retrieved successfully', {
      payments: payments.map((p) => ({
        id: p._id,
        projectId: p.projectId,
        label: p.label,
        amount: p.amount,
        status: p.status,
        dueDate: p.dueDate,
        paidAt: p.paidAt,
        notes: p.notes,
        createdAt: p.createdAt,
      })),
      summary: {
        totalAmount,
        totalPaid,
        totalPending,
        nextDuePayment,
      },
    });
  } catch (error) {
    console.error('Get payments error:', error);
    return errorResponse(res, 'Error fetching payments', 500);
  }
});

export default router;
