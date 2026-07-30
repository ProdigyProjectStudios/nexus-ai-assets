# Nebula SaaS Dashboard

## Overview

A futuristic SaaS dashboard platform for managing projects and clients. The application provides both client-facing and admin interfaces for project management, roadmap tracking, payments, real-time chat, service requests, and AI-powered assistance. Built with a modern React frontend and Express backend with MongoDB for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: React Router with HashRouter for client-side navigation
- **Styling**: Tailwind CSS with custom theme variables (dark mode by default)
- **UI Components**: Shadcn/ui component library (New York style) with Radix UI primitives
- **Animations**: Framer Motion for smooth transitions and micro-interactions
- **State Management**: React Query (TanStack Query) for server state, local React state for UI
- **Dual Interface**: Separate client and admin layouts with role-specific navigation

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: MongoDB with Mongoose ODM for data modeling
- **Authentication**: JWT-based token authentication with bcrypt password hashing
- **API Structure**: RESTful routes organized by feature (auth, projects, roadmap, chat, payments, services, admin)
- **Middleware**: Custom auth middleware for token verification and role-based access control
- **Validation**: Express-validator for request validation

### Data Models
- **User Model**: Email, hashed password, role (client/admin), status (pending/approved/rejected)
- **Drizzle Schema**: PostgreSQL schema defined but MongoDB is the primary database via Mongoose

### Key Design Patterns
- **Approval Workflow**: New user signups require admin approval before login access
- **Role-Based Access**: Admin routes protected by both authentication and admin role verification
- **API Response Standardization**: Consistent response format with success/error helpers
- **Modular Route Organization**: Each feature domain has its own route file

## External Dependencies

### Database
- **MongoDB**: Primary database via Mongoose ODM (requires MONGODB_URI environment variable)
- **PostgreSQL**: Drizzle ORM configured but not actively used (requires DATABASE_URL)

### Authentication & Security
- **JWT (jsonwebtoken)**: Token-based authentication
- **bcryptjs**: Password hashing

### Email Services
- **Resend**: Email service for notifications (placeholder implementation, requires RESEND_API_KEY)

### AI Services
- **OpenAI**: AI completion and embedding generation (placeholder, requires OPENAI_API_KEY)

### Cloud Storage
- **AWS S3**: File storage service (placeholder, requires AWS credentials)

### Payments
- **Stripe**: Payment processing (placeholder implementation)

### Environment Variables Required
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT signing
- `DATABASE_URL`: PostgreSQL connection (for Drizzle)
- `RESEND_API_KEY`: Resend email service API key
- `OPENAI_API_KEY`: OpenAI API key
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_BUCKET_NAME`: AWS S3 credentials

## Recent Changes (June 2026)

### Demo-Resilient Client Dashboard (June 27, 2026)
- **Self-contained client pages**: Roadmap, Payments, Setup, Services, and White Label now render from shared demo data in `client/src/lib/demoData.ts` instead of authenticated API calls. This eliminates the "Invalid or expired token" errors that appeared on these pages when the in-memory database had no real project/token data.
- **Local interactivity**: Form submissions on Services and White Label update local state (optimistic, simulated) so the showcase always works regardless of database state.
- **AI Support (NEXUS Agent)**: `server/routes/ai.ts` is demo-resilient — it uses a built-in `DEMO_CONTEXT` (Helix Commerce Platform numbers) when no valid project is found, and still enforces the per-project access check for real projects. The AI Agent page calls the authenticated `/api/ai/support` endpoint; a logged-in demo user (admin@nexus.ai / demo@nexus.ai) has a valid token, so AI works.
- **OpenAI via Replit AI Integrations**: AI responses use Replit AI Integrations (OpenAI-compatible), so no personal API key is required; usage is billed to Replit credits. `server/services/openai.ts` reads `AI_INTEGRATIONS_OPENAI_API_KEY` / `AI_INTEGRATIONS_OPENAI_BASE_URL` and falls back to a graceful message if unset.
- **Premium NEXUS logo**: New shared `client/src/components/common/NexusLogo.tsx` (gradient nexus-node graph mark) replaces the inline square-grid SVGs across Landing, Login, and the Sidebar.

## Recent Changes (April 2026)

### Database Fallback (April 23, 2026)
- **In-memory MongoDB fallback**: `server/config/db.ts` now tries `MONGODB_URI` first; if connection fails or the variable is missing, it boots `mongodb-memory-server` so the app always starts.
- **Default admin seeded** in fallback mode: `admin@nexus.ai` / `admin123`.
- **Note**: In-memory data is ephemeral — set a real `MONGODB_URI` to persist data.

## Recent Changes (December 2025)

### Account Settings (December 12, 2025)
- **Client Settings Page**: Full account settings at /settings route
  - Profile management (name, email, company, phone)
  - Password change with validation
  - Notification preferences with toggles (email updates, chat, payments, milestones)
- **Admin Settings Page**: Tabbed interface with "My Account" and "System Settings"
  - Profile management and password change for admin users
  - System settings for AI config and SMTP (existing)
- **Backend Routes Added**:
  - PUT `/api/client/profile` - Update client profile
  - PUT `/api/client/password` - Change client password
  - PUT `/api/client/notifications` - Save notification preferences
  - PUT `/api/admin/profile` - Update admin profile  
  - PUT `/api/admin/password` - Change admin password
  - DELETE `/api/admin/clear-chat` - Clear all chat messages
- **User Model Updated**: Added name, company, phone, notificationPreferences fields
- **Navigation**: Sidebar updated from "Account" to "Settings" linking to /settings

### Stage 7: Email Notifications & Final Polish
- **Resend Email Service**: Full implementation with 6 email templates
  - Admin notification on new user signup
  - Client approval/rejection emails
  - Daily roadmap update completion notifications
  - New chat message alerts
  - Service request submission/status change notifications
- **Graceful Degradation**: Emails skip with console warning when RESEND_API_KEY not configured
- **404 Handler**: Added catch-all route for undefined API endpoints
- **API Documentation**: Created docs/API_OVERVIEW.md with complete endpoint reference
- **Environment Variables**: Added RESEND_FROM_EMAIL and ADMIN_EMAIL optional configs
- **Bug Fix**: Roadmap component key prop fixed for proper React reconciliation

### Phase 5: AI Support Agent
- **OpenAI Integration**: GPT-4o-mini model with contextual project responses
- **AI Routes**: POST `/api/ai/support` endpoint with project context
- **System Prompt**: Comprehensive context including roadmap, payments, setup items, service requests
- **Graceful Fallback**: Returns helpful message when OPENAI_API_KEY is not configured
- **Frontend**: Premium chat interface with suggestion prompts, message history, loading states
- **Safety**: Behavioral guidelines to keep AI responses focused on platform features

### Admin Daily Updates (December 11, 2025)
- **Full API Wiring**: Admin DailyUpdates page now uses real API data instead of mock data
- **New Endpoints Added**:
  - GET `/api/admin/projects/:id/daily-updates` - Fetch all 14 roadmap days for a project
  - PATCH `/api/admin/projects/:id/daily-updates/:updateId` - Update status, notes, video URL
- **Project Selector**: Dynamic dropdown populated from real projects
- **Status Management**: Update day status (pending, in_progress, completed) with real-time save
- **Notes & Video**: Admin can add developer notes and video URLs for each day

### Bug Fixes Applied
- **Sidebar logout**: Connected Sign Out button to AuthContext handleLogout function
- **API endpoint alignment**: Fixed frontend to call `/api/client/projects/:id/roadmap` (backend endpoint name)
- **Client payments route**: Added GET `/api/client/projects/:id/payments` endpoint for fetching project payments
- **Project ID normalization**: All client pages now use `project.id || project._id` to handle both API response formats
- **Services page payload**: Changed `request.data` to `request.payload` to match API response structure
- **Chat functionality**: Fixed message sending and file uploads to use correct project ID
- **Roadmap key prop**: Fixed React warning by using `id || _id || dayIndex` for list keys
- **Admin Daily Updates**: Wired to real API endpoints (was using mock data)

### API Response Format Notes
- The backend returns projects with `id` field (not `_id`)
- Service requests use `payload` field for form data (not `data`)
- All client API endpoints follow pattern: `/api/client/projects/:id/{resource}`
- AI support endpoint: POST `/api/ai/support` with `{ projectId, message }` body
- Email notifications are async and non-blocking (errors logged, not thrown)