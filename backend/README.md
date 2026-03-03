# Lovable Backend

Express.js backend for the Lovable job marketplace platform.

## Features

- User authentication and authorization (Worker, Provider, Admin roles)
- Job posting and management
- Job applications system
- Payment processing
- User ratings and reviews
- Reporting system for job/user violations
- Supabase integration for data persistence

## Project Structure

```
src/
├── config/           # Configuration files
│   ├── supabase.ts  # Supabase client setup
│   └── jwt.ts       # JWT utilities
├── controllers/     # Business logic
│   ├── authController.ts
│   ├── userController.ts
│   ├── jobController.ts
│   ├── applicationController.ts
│   ├── paymentController.ts
│   ├── ratingController.ts
│   └── reportController.ts
├── models/          # Data models
│   ├── User.ts
│   ├── Job.ts
│   ├── Application.ts
│   ├── Payment.ts
│   ├── Rating.ts
│   └── Report.ts
├── middlewares/     # Custom middleware
│   ├── auth.ts      # Authentication middleware
│   └── errorHandler.ts
├── routes/          # API routes
│   ├── auth.ts
│   ├── users.ts
│   ├── jobs.ts
│   ├── applications.ts
│   ├── payments.ts
│   ├── ratings.ts
│   └── reports.ts
├── types/           # TypeScript type definitions
│   └── index.ts
└── index.ts         # Application entry point
```

## Getting Started

### Prerequisites

- Node.js 16+ and npm
- Supabase account and project
- Environment variables configured

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
# Copy from .env.example
cp .env.example .env

# Update with your Supabase credentials
```

3. Start development server:
```bash
npm run dev
```

The server will run on `http://localhost:3000`

## API Endpoints

### Authentication
Registration and login are delegated to Supabase Auth; the service layer
creates an auth user and then returns a JWT signed by the backend.

- `POST /api/auth/register` - Register new user (name, email, password,
  role)
- `POST /api/auth/login` - Login user (email, password)
- `GET /api/auth/me` - Get current user (requires auth)

### Users
- `GET /api/users/search?query=...` - Search users
- `GET /api/users/role/:role` - Get users by role
- `GET /api/users/:userId` - Get user profile
- `GET /api/users/:userId/ratings` - Get user ratings
- `PUT /api/users/:userId` - Update user profile (requires auth)

### Jobs
- `POST /api/jobs` - Create job (requires auth)
- `GET /api/jobs` - Get all jobs
- `GET /api/jobs/search?query=...` - Search jobs
- `GET /api/jobs/provider/:providerId` - Get jobs by provider
- `GET /api/jobs/:jobId` - Get job details
- `PUT /api/jobs/:jobId` - Update job (requires auth)
- `DELETE /api/jobs/:jobId` - Delete job (requires auth)

### Applications
- `POST /api/applications` - Apply for job (requires auth)
- `GET /api/applications/:applicationId` - Get application
- `GET /api/applications/job/:jobId` - Get job applications
- `GET /api/applications/worker/:workerId` - Get worker applications
- `PATCH /api/applications/:applicationId/status` - Update application status (requires auth)
- `DELETE /api/applications/:applicationId` - Delete application (requires auth)

### Payments
- `POST /api/payments` - Create payment (requires auth)
- `GET /api/payments/:paymentId` - Get payment
- `GET /api/payments/worker/:workerId` - Get worker payments
- `GET /api/payments/provider/:providerId` - Get provider payments
- `PATCH /api/payments/:paymentId/status` - Update payment status (requires auth)
- `DELETE /api/payments/:paymentId` - Delete payment (requires auth)

### Ratings
- `POST /api/ratings` - Create rating (requires auth)
- `GET /api/ratings/user/:userId` - Get user ratings
- `GET /api/ratings/job/:jobId` - Get job ratings
- `DELETE /api/ratings/:ratingId` - Delete rating (requires auth)

### Reports
- `POST /api/reports` - Create report (requires auth)
- `GET /api/reports` - Get all reports (admin only)
- `GET /api/reports/:reportId` - Get report (admin only)
- `PATCH /api/reports/:reportId/status` - Update report status (admin only)
- `DELETE /api/reports/:reportId` - Delete report (admin only)

## Environment Variables

```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
PORT=3000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRY=7d
```

## Database Schema

The backend expects the following Supabase tables:

- `profiles` (backed by the auth.users trigger) – user profiles
  with metadata stored in `user_roles`
- `jobs` - Job postings
- `applications` - Job applications
- `payments` - Payment records
- `ratings` - User ratings
- `reports` - Reports for jobs/users

## Scripts

```bash
# Development
npm run dev

# Build
npm build

# Production start
npm start

# Lint
npm run lint

# Type check
npm run typecheck
```

## Technologies Used

- **Express.js** - Web framework
- **TypeScript** - Type-safe JavaScript
- **Supabase** - Backend as a Service (Database)
- **JWT** - Authentication tokens
- **CORS** - Cross-Origin Resource Sharing

## Error Handling

All error responses follow this format:
```json
{
  "success": false,
  "error": "Error message"
}
```

## Authentication

Protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## License

MIT
