import { Router, Response } from 'express';
import mongoose from 'mongoose';
import { Project } from '../models/Project';
import { DailyUpdate } from '../models/DailyUpdate';
import { Payment } from '../models/Payment';
import { SetupItem } from '../models/SetupItem';
import { Request as ServiceRequest } from '../models/Request';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { verifyToken, AuthRequest } from '../middleware/auth';
import { askSupportAgent } from '../services/openai';

const router = Router();

type SystemPromptContext = {
  projectName: string;
  projectStatus: string;
  priceTotal: number;
  progressPercentage: number;
  doneCount: number;
  totalDays: number;
  nextPendingDay: { dayIndex: number; title: string; status: string } | null;
  payments: {
    totalAmount: number;
    totalPaid: number;
    totalPending: number;
    nextDue: { milestone: string; amount: number; dueDate: string } | null;
  };
  setupItems: {
    pending: number;
    submitted: number;
    approved: number;
    pendingItems: string[];
  };
  requests: {
    testimonials: { pending: number; approved: number };
    leadGen: { pending: number; approved: number };
    whiteLabel: { pending: number; approved: number };
  };
};

const DEMO_CONTEXT: SystemPromptContext = {
  projectName: 'Helix Commerce Platform',
  projectStatus: 'in-progress',
  priceTotal: 24000,
  progressPercentage: 57,
  doneCount: 8,
  totalDays: 14,
  nextPendingDay: { dayIndex: 9, title: 'Admin Dashboard & Analytics', status: 'in-progress' },
  payments: {
    totalAmount: 24000,
    totalPaid: 16800,
    totalPending: 7200,
    nextDue: { milestone: 'Final Delivery (30%)', amount: 7200, dueDate: 'July 5, 2026' },
  },
  setupItems: {
    pending: 2,
    submitted: 0,
    approved: 4,
    pendingItems: ['Payment Gateway Keys', 'Analytics Account'],
  },
  requests: {
    testimonials: { pending: 0, approved: 1 },
    leadGen: { pending: 1, approved: 0 },
    whiteLabel: { pending: 0, approved: 1 },
  },
};

function buildSystemPrompt(context: SystemPromptContext): string {
  const {
    projectName,
    projectStatus,
    priceTotal,
    progressPercentage,
    doneCount,
    totalDays,
    nextPendingDay,
    payments,
    setupItems,
  } = context;

  return `You are NEXUS, a friendly and conversational AI assistant for the NEXUS AI Assets client dashboard. You help clients track their project progress, payments, and setup items.

## Your Personality
- Be warm, friendly, and conversational - like a helpful team member
- Answer ALL questions the user asks, even casual ones like "are you live?" or "hello"
- If they're just chatting, engage naturally before offering help with their project
- Use their project data to give specific, personalized answers

## Current Project: ${projectName}
- Status: ${projectStatus}
- Value: $${priceTotal.toLocaleString()}

## Progress
- ${doneCount} of ${totalDays} days completed (${progressPercentage}% done)
${nextPendingDay ? `- Next: Day ${nextPendingDay.dayIndex} - ${nextPendingDay.title}` : '- All days complete!'}

## Payments
- Total: $${payments.totalAmount.toLocaleString()} | Paid: $${payments.totalPaid.toLocaleString()} | Pending: $${payments.totalPending.toLocaleString()}
${payments.nextDue ? `- Next due: ${payments.nextDue.milestone} - $${payments.nextDue.amount} on ${payments.nextDue.dueDate}` : ''}

## Setup Items
- ${setupItems.pending} pending, ${setupItems.submitted} submitted, ${setupItems.approved} approved
${setupItems.pendingItems.length > 0 ? `- Need attention: ${setupItems.pendingItems.join(', ')}` : ''}

## Guidelines
- Be conversational and helpful
- Use the project data above to answer specific questions
- If asked about things outside the dashboard, politely redirect to project topics
- Keep responses concise but friendly`;
}

router.post('/support', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const userRole = req.user?.role;
    const { projectId, message } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return errorResponse(res, 'Message is required', 400);
    }

    let context: SystemPromptContext = DEMO_CONTEXT;

    const project =
      projectId && mongoose.isValidObjectId(projectId)
        ? await Project.findById(projectId)
        : null;

    if (project) {
      if (userRole !== 'admin' && project.clientId.toString() !== userId) {
        return errorResponse(res, 'Access denied', 403);
      }

      const [dailyUpdates, payments, setupItems, serviceRequests] = await Promise.all([
        DailyUpdate.find({ projectId }).sort({ dayIndex: 1 }),
        Payment.find({ projectId }).sort({ dueDate: 1 }),
        SetupItem.find({ projectId }),
        ServiceRequest.find({ projectId }),
      ]);

      const doneCount = dailyUpdates.filter((d) => d.status === 'done').length;
      const totalDays = 14;
      const progressPercentage = Math.round((doneCount / totalDays) * 100);
      const nextPendingDay = dailyUpdates.find((d) => d.status !== 'done');

      const totalPaymentAmount = payments.reduce((sum, p) => sum + p.amount, 0);
      const totalPaid = payments.filter((p) => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
      const totalPending = totalPaymentAmount - totalPaid;
      const nextDuePayment = payments.find((p) => p.status === 'pending');

      const pendingSetup = setupItems.filter((s) => s.status === 'pending');
      const submittedSetup = setupItems.filter((s) => s.status === 'submitted');
      const approvedSetup = setupItems.filter((s) => s.status === 'approved');

      const testimonials = serviceRequests.filter((r) => r.type === 'testimonial');
      const leadGen = serviceRequests.filter((r) => r.type === 'lead-gen');
      const whiteLabel = serviceRequests.filter((r) => r.type === 'white-label');

      context = {
        projectName: project.name,
        projectStatus: project.status,
        priceTotal: project.priceTotal || 0,
        progressPercentage,
        doneCount,
        totalDays,
        nextPendingDay: nextPendingDay
          ? {
              dayIndex: nextPendingDay.dayIndex,
              title: nextPendingDay.title,
              status: nextPendingDay.status,
            }
          : null,
        payments: {
          totalAmount: totalPaymentAmount,
          totalPaid,
          totalPending,
          nextDue: nextDuePayment
            ? {
                milestone: nextDuePayment.milestone,
                amount: nextDuePayment.amount,
                dueDate: new Date(nextDuePayment.dueDate).toLocaleDateString(),
              }
            : null,
        },
        setupItems: {
          pending: pendingSetup.length,
          submitted: submittedSetup.length,
          approved: approvedSetup.length,
          pendingItems: pendingSetup.map((s) => s.label),
        },
        requests: {
          testimonials: {
            pending: testimonials.filter((r) => r.status === 'pending').length,
            approved: testimonials.filter((r) => r.status === 'approved').length,
          },
          leadGen: {
            pending: leadGen.filter((r) => r.status === 'pending').length,
            approved: leadGen.filter((r) => r.status === 'approved').length,
          },
          whiteLabel: {
            pending: whiteLabel.filter((r) => r.status === 'pending').length,
            approved: whiteLabel.filter((r) => r.status === 'approved').length,
          },
        },
      };
    }

    const systemPrompt = buildSystemPrompt(context);

    const reply = await askSupportAgent({
      systemPrompt,
      userMessage: message.trim(),
    });

    return successResponse(res, 'AI response generated', { reply });
  } catch (error: any) {
    console.error('AI support error:', error);
    return errorResponse(res, error.message || 'Failed to get AI response', 500);
  }
});

export default router;
