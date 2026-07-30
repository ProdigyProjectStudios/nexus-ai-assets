import { Resend } from 'resend';

const resendApiKey = process.env.RESEND_API_KEY;
const fromEmail = process.env.RESEND_FROM_EMAIL || 'Nebula <onboarding@resend.dev>';
const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';

const resend = resendApiKey ? new Resend(resendApiKey) : null;

export function isEmailConfigured(): boolean {
  return !!resendApiKey && resendApiKey.length > 0;
}

export async function sendEmail(options: {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
}): Promise<boolean> {
  if (!resend || !isEmailConfigured()) {
    console.log(`[EMAIL SKIPPED] Resend not configured. Would send to: ${options.to}, Subject: ${options.subject}`);
    return false;
  }

  try {
    const emailOptions: any = {
      from: fromEmail,
      to: options.to,
      subject: options.subject,
    };
    if (options.html) emailOptions.html = options.html;
    if (options.text) emailOptions.text = options.text;
    
    await resend.emails.send(emailOptions);
    console.log(`[EMAIL SENT] To: ${options.to}, Subject: ${options.subject}`);
    return true;
  } catch (error) {
    console.error('[EMAIL ERROR]', error);
    return false;
  }
}

export async function sendAdminNewSignupNotification(user: { email: string }): Promise<void> {
  await sendEmail({
    to: adminEmail,
    subject: 'Nebula: New signup pending approval',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #f97316;">New Client Signup</h2>
        <p>A new user has signed up and is awaiting approval:</p>
        <div style="background: #1a1a1a; padding: 16px; border-radius: 8px; color: #fff;">
          <p><strong>Email:</strong> ${user.email}</p>
        </div>
        <p style="margin-top: 16px;">Please log in to the admin panel to approve or reject this user.</p>
      </div>
    `,
  });
}

export async function sendClientStatusUpdateEmail(user: { email: string }, status: 'approved' | 'rejected'): Promise<void> {
  const isApproved = status === 'approved';
  await sendEmail({
    to: user.email,
    subject: `Nebula: Your account has been ${status}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: ${isApproved ? '#22c55e' : '#ef4444'};">Account ${isApproved ? 'Approved' : 'Rejected'}</h2>
        ${isApproved ? `
          <p>Great news! Your Nebula account has been approved.</p>
          <p>You can now log in to access your project dashboard, track progress, and communicate with our team.</p>
          <p style="margin-top: 16px;"><a href="#" style="background: #f97316; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px;">Log In to Nebula</a></p>
        ` : `
          <p>Unfortunately, your account application has been rejected.</p>
          <p>If you believe this was a mistake, please contact our support team.</p>
        `}
      </div>
    `,
  });
}

export async function sendDailyUpdateCompletedEmail(
  client: { email: string },
  project: { name: string },
  dailyUpdate: { dayIndex: number; title: string }
): Promise<void> {
  await sendEmail({
    to: client.email,
    subject: `Nebula: Day ${dailyUpdate.dayIndex} completed for ${project.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #f97316;">Daily Update Complete</h2>
        <p>Great news! A new milestone has been completed for your project:</p>
        <div style="background: #1a1a1a; padding: 16px; border-radius: 8px; color: #fff;">
          <p><strong>Project:</strong> ${project.name}</p>
          <p><strong>Day ${dailyUpdate.dayIndex}:</strong> ${dailyUpdate.title}</p>
          <p><strong>Status:</strong> <span style="color: #22c55e;">Done</span></p>
        </div>
        <p style="margin-top: 16px;">Log in to your dashboard to view the update and provide feedback.</p>
      </div>
    `,
  });
}

export async function sendNewChatMessageEmail(
  recipient: { email: string },
  project: { name: string },
  senderType: 'client' | 'admin'
): Promise<void> {
  await sendEmail({
    to: recipient.email,
    subject: `Nebula: New message on ${project.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #f97316;">New Message</h2>
        <p>You have a new message on your project:</p>
        <div style="background: #1a1a1a; padding: 16px; border-radius: 8px; color: #fff;">
          <p><strong>Project:</strong> ${project.name}</p>
          <p><strong>From:</strong> ${senderType === 'client' ? 'Client' : 'Admin'}</p>
        </div>
        <p style="margin-top: 16px;">Log in to your dashboard to view and respond to the message.</p>
      </div>
    `,
  });
}

export async function sendNewRequestAdminNotification(
  request: { type: string; payload: any },
  client: { email: string },
  project: { name: string }
): Promise<void> {
  const typeLabels: Record<string, string> = {
    testimonial: 'Testimonial',
    'lead-gen': 'Lead Generation',
    'white-label': 'White Label',
  };

  await sendEmail({
    to: adminEmail,
    subject: `Nebula: New ${typeLabels[request.type] || request.type} request submitted`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #f97316;">New Service Request</h2>
        <p>A client has submitted a new request:</p>
        <div style="background: #1a1a1a; padding: 16px; border-radius: 8px; color: #fff;">
          <p><strong>Type:</strong> ${typeLabels[request.type] || request.type}</p>
          <p><strong>Project:</strong> ${project.name}</p>
          <p><strong>Client:</strong> ${client.email}</p>
        </div>
        <p style="margin-top: 16px;">Log in to the admin panel to review this request.</p>
      </div>
    `,
  });
}

export async function sendRequestStatusUpdateEmail(
  request: { type: string; status: string; adminNotes?: string },
  client: { email: string }
): Promise<void> {
  const typeLabels: Record<string, string> = {
    testimonial: 'Testimonial',
    'lead-gen': 'Lead Generation',
    'white-label': 'White Label',
  };
  const isApproved = request.status === 'approved';

  await sendEmail({
    to: client.email,
    subject: `Nebula: Your ${typeLabels[request.type] || request.type} request has been ${request.status}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: ${isApproved ? '#22c55e' : '#ef4444'};">Request ${isApproved ? 'Approved' : 'Rejected'}</h2>
        <p>Your ${typeLabels[request.type] || request.type} request has been reviewed:</p>
        <div style="background: #1a1a1a; padding: 16px; border-radius: 8px; color: #fff;">
          <p><strong>Type:</strong> ${typeLabels[request.type] || request.type}</p>
          <p><strong>Status:</strong> <span style="color: ${isApproved ? '#22c55e' : '#ef4444'};">${request.status}</span></p>
          ${request.adminNotes ? `<p><strong>Notes:</strong> ${request.adminNotes}</p>` : ''}
        </div>
        <p style="margin-top: 16px;">Log in to your dashboard for more details.</p>
      </div>
    `,
  });
}
