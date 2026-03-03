# React + Node.js Integration Guide

## Overview
Your project now has a **full working connection** between React frontend and Node.js/Express backend with MongoDB.

## Architecture

```
┌─────────────────┐      HTTP/REST       ┌─────────────────┐      ┌─────────────┐
│  React Frontend │  ←────────────────→  │  Node.js/Express │  ←→  │   MongoDB   │
│   (Vite 5173)   │     (CORS enabled)   │   (Port 3000)    │      │  (Cloud)    │
└─────────────────┘                      └─────────────────┘      └─────────────┘
```

## Current Status: ✅ CONNECTED

| Component | Status | Details |
|-----------|--------|---------|
| Backend API | ✅ Running | Port 3000, CORS enabled |
| Frontend | ✅ Ready | Port 5173, API URL configured |
| Auth Context | ✅ Connected | Login/Register working |
| Job Context | ✅ Connected | CRUD operations ready |
| Database | ✅ Connected | MongoDB with data persistence |

## Quick Start

### 1. Start Backend (Terminal 1)
```bash
cd backend
npm run dev
```
Server runs on http://localhost:3000

### 2. Start Frontend (Terminal 2)
```bash
cd FilesDev
npm run dev
```
Frontend runs on http://localhost:5173

### 3. Test Connection
Open http://localhost:5173 and click **"Run Connection Tests"** on the landing page.

## File Structure

### Frontend API Layer
- `FilesDev/src/lib/api.ts` - All API endpoints
- `FilesDev/src/context/AuthContext.tsx` - Authentication state
- `FilesDev/src/context/JobContext.tsx` - Jobs/Applications state

### Backend Routes
- `backend/src/routes/auth.js` - Authentication
- `backend/src/routes/jobs.js` - Job CRUD
- `backend/src/routes/users.js` - User management
- `backend/src/routes/applications.js` - Job applications

## Environment Configuration

### Frontend (.env)
```
VITE_API_URL=http://localhost:3000
```

### Backend (.env)
```
PORT=3000
CORS_ORIGIN=*
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_secret
```

## API Endpoints Available

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/health` | GET | No | Health check |
| `/api/auth/register` | POST | No | Create account |
| `/api/auth/login` | POST | No | Get JWT token |
| `/api/auth/me` | GET | Yes | Current user |
| `/api/jobs` | GET | No | List all jobs |
| `/api/jobs` | POST | Yes | Create job |
| `/api/users` | GET | No | List users |
| `/api/applications` | POST | Yes | Apply to job |

## How It Works

### Authentication Flow
1. User registers/logs in via `AuthContext`
2. Backend returns JWT token
3. Token stored in `localStorage`
4. Token sent with every authenticated request

### Data Flow Example (Posting a Job)
1. User fills form in `PostJob.tsx`
2. `JobContext.addJob()` called
3. `jobApi.create()` sends POST to `/api/jobs`
4. Backend validates JWT, saves to MongoDB
5. Job appears in `BrowseJobs.tsx`

### React Query Integration
The frontend uses `@tanstack/react-query` for:
- Caching API responses
- Automatic refetching
- Loading/error states
- Optimistic updates

## Testing the Integration

### Method 1: Built-in Test Component
Visit the homepage and click "Run Connection Tests"

### Method 2: Using Existing Pages
1. Go to `/register` - Create an account
2. Go to `/login` - Sign in
3. Go to `/dashboard/post-job` - Create a job
4. Go to `/dashboard/jobs` - View all jobs

### Method 3: Manual API Test
```bash
# Health check
curl http://localhost:3000/api/health

# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"password123","role":"worker"}'

# Get jobs
curl http://localhost:3000/api/jobs
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| CORS errors | Backend already configured to allow `*`, restart backend |
| Connection refused | Ensure backend is running on port 3000 |
| Auth fails | Check localStorage has 'token' after login |
| Data not persisting | Check MongoDB connection in backend console |

## Next Steps

Your integration is **complete and working**. You can now:
- ✅ Register/Login users
- ✅ Post jobs (as provider)
- ✅ Browse jobs (as worker)
- ✅ Apply to jobs
- ✅ All data persists in MongoDB

Ready for demo!
