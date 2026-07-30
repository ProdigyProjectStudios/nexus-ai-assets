# Nebula API Overview

A comprehensive API for the Nebula SaaS client dashboard platform.

## Environment Variables

### Required
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT token signing

### Optional
- `RESEND_API_KEY` - Resend email service API key
- `RESEND_FROM_EMAIL` - Sender email address (default: `onboarding@resend.dev`)
- `ADMIN_EMAIL` - Admin notification email address
- `OPENAI_API_KEY` or `AI_INTEGRATIONS_OPENAI_API_KEY` - OpenAI API key for AI support
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_BUCKET_NAME`, `AWS_REGION` - S3 credentials for file uploads

## Running the Application

```bash
# Development
npm run dev

# Production
npm run build && npm start
```

The application serves both the API and frontend on port 5000.

## API Response Format

All API endpoints return responses in this format:

```json
{
  "success": true,
  "message": "Description of the result",
  "data": { ... }
}
```

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

Tokens are valid for 7 days.

---

## Endpoints

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new client account (pending approval) |
| POST | `/api/auth/login` | Login and receive JWT token |

### Client Project Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/client/projects` | Get client's projects |
| GET | `/api/client/projects/:id/overview` | Get project overview with progress |
| GET | `/api/client/projects/:id/roadmap` | Get 14-day roadmap |
| GET | `/api/client/projects/:id/payments` | Get project payments |
| GET | `/api/client/projects/:id/setup-items` | Get setup checklist |
| PATCH | `/api/client/projects/:id/setup-items/:itemId` | Update setup item |
| POST | `/api/client/projects/:id/setup-items/upload-url` | Get presigned URL for file upload |

### Client Roadmap Feedback

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/roadmap/client/projects/:projectId/daily/:dayIndex/feedback` | Submit roadmap day feedback |

### Client Service Requests

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/client/projects/:projectId/requests` | Get service requests |
| POST | `/api/client/projects/:projectId/requests/testimonial` | Submit testimonial |
| POST | `/api/client/projects/:projectId/requests/lead-gen` | Submit lead-gen request |
| POST | `/api/client/projects/:projectId/requests/white-label` | Submit white-label request |

### Chat Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/chat/:projectId/messages` | Get chat messages |
| POST | `/api/uploads/chat-media` | Get presigned upload URL for audio/video |

Real-time chat uses Socket.io with JWT authentication.

### AI Support

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/support` | Ask AI support agent |

**Request Body:**
```json
{
  "projectId": "project-id",
  "message": "Your question here"
}
```

### Admin User Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/pending-users` | Get pending user signups |
| PATCH | `/api/admin/approve/:id` | Approve user |
| PATCH | `/api/admin/reject/:id` | Reject user |
| GET | `/api/admin/clients` | Get all clients with stats |

### Admin Service Requests

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/requests` | Get all service requests |
| GET | `/api/admin/requests/:id` | Get single request |
| PUT | `/api/admin/requests/:id` | Update request status |

### Admin Project Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | Get all projects (admin) |
| POST | `/api/projects` | Create new project |
| GET | `/api/projects/:id` | Get project details |
| PATCH | `/api/projects/:id` | Update project |
| PUT | `/api/projects/:id/pricing` | Update project pricing |
| GET | `/api/projects/summary` | Get dashboard summary |
| GET | `/api/projects/progress` | Get all projects progress |

### Admin Roadmap Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| PUT | `/api/roadmap/admin/projects/:projectId/daily/:dayIndex` | Update daily roadmap item |

### Admin Payments

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/admin/projects/:projectId/payments` | Create payment |
| PATCH | `/api/payments/admin/projects/:projectId/payments/:paymentId` | Update payment status |

### File Uploads

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/uploads/logo` | Get presigned URL for logo upload |
| POST | `/api/uploads/chat-media` | Get presigned URL for chat media |

---

## Socket.io Events

### Connection
Connect with token authentication:
```javascript
const socket = io({
  auth: { token: 'jwt-token' }
});
```

### Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `joinProject` | Client → Server | Join project room with `{ projectId }` |
| `joinedProject` | Server → Client | Confirmation of joining |
| `chat:message` | Client → Server | Send message `{ projectId, type, text?, fileUrl? }` |
| `chat:message` | Server → Client | Receive new message |
| `error` | Server → Client | Error notifications |

---

## Email Notifications

The system sends email notifications for:
- New user signups (to admin)
- Account approval/rejection (to client)
- Daily roadmap updates completed (to client)
- New chat messages (to recipient)
- Service request submissions (to admin)
- Request status updates (to client)

Emails are sent via Resend when `RESEND_API_KEY` is configured.
Without the API key, emails are skipped with console warnings.
