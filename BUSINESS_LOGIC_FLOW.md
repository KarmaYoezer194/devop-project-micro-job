# Job Marketplace - Complete Business Logic Flow

## Table of Contents
1. [Overview](#overview)
2. [User Registration & Authentication](#user-registration--authentication)
3. [Role-Based Access](#role-based-access)
4. [Job Lifecycle](#job-lifecycle)
5. [Application Lifecycle](#application-lifecycle)
6. [Payment Lifecycle](#payment-lifecycle)
7. [Rating System](#rating-system)
8. [Authorization Matrix](#authorization-matrix)
9. [Database Relationships](#database-relationships)
10. [State Transition Diagrams](#state-transition-diagrams)

---

## Overview

This document describes the complete business logic flow of the Job Marketplace system, covering all user interactions, state transitions, and authorization rules.

---

## User Registration & Authentication

### 1. Registration Flow
```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   Visitor   │────▶│  Register    │────▶│  New User   │
│             │     │  Form        │     │  Created    │
└─────────────┘     └──────────────┘     └─────────────┘
```

**Process:**
1. User visits registration page
2. Submits: `name`, `email`, `password`, `role` (worker/provider)
3. System validates email uniqueness
4. Password is hashed (bcrypt)
5. User record created with default values:
   - `rating: 0`
   - `totalRatings: 0`
   - `role: worker | provider`
6. JWT token generated and returned

**Validation Rules:**
- Email must be unique
- Password minimum 6 characters
- Role must be `worker` or `provider`

---

### 2. Login Flow
```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   User      │────▶│  Login       │────▶│  JWT Token  │
│             │     │  Credentials │     │  Issued     │
└─────────────┘     └──────────────┘     └─────────────┘
```

**Process:**
1. User submits email and password
2. System verifies email exists
3. Password hash compared
4. JWT token generated containing:
   - `userId`
   - `email`
   - `role`
   - `name`
5. Token used for subsequent authenticated requests

---

## Role-Based Access

### Worker Role
```
┌─────────────────────────────────────────────────────────┐
│  WORKER CAPABILITIES                                    │
├─────────────────────────────────────────────────────────┤
│  ✓ View all open jobs                                   │
│  ✓ Apply to jobs (cannot apply to own jobs)            │
│  ✓ View own applications                                │
│  ✓ Mark job as complete (only assigned jobs)           │
│  ✓ Rate provider after job completion                  │
│  ✓ View payment history                                 │
│  ✗ Cannot create jobs                                   │
│  ✗ Cannot accept/reject applications                    │
│  ✗ Cannot process payments                              │
└─────────────────────────────────────────────────────────┘
```

### Provider Role
```
┌─────────────────────────────────────────────────────────┐
│  PROVIDER CAPABILITIES                                  │
├─────────────────────────────────────────────────────────┤
│  ✓ Create unlimited jobs                                │
│  ✓ View all own jobs                                    │
│  ✓ Accept/reject applications (only for own jobs)        │
│  ✓ Process payments for own jobs                        │
│  ✓ View all applicants for own jobs                    │
│  ✓ Rate worker after job completion                    │
│  ✓ View payment history                                 │
│  ✗ Cannot apply to jobs                                 │
└─────────────────────────────────────────────────────────┘
```

---

## Job Lifecycle

### Complete Job Flow
```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│ Provider │───▶│  Create  │───▶│  Worker  │───▶│ Accept   │
│          │    │   Job    │    │  Applies │    │  App     │
└──────────┘    └──────────┘    └──────────┘    └────┬─────┘
                                                     │
┌──────────┐    ┌──────────┐    ┌──────────┐        │
│  Rating  │◀───│  Job     │◀───│  Payment │◀───────┘
│  Phase   │    │ Completed│    │  Paid    │
└──────────┘    └──────────┘    └──────────┘
```

### 1. Job Creation (Provider Only)
```
Status: N/A → OPEN
```

**Process:**
1. Provider submits job form with:
   - `title` (required)
   - `description` (required)
   - `payment` amount (required)
   - `deadline` (required)
   - `category` (required)
   - `location` (required)
   - `image` (optional)

2. System creates job with defaults:
   ```javascript
   {
     status: 'open',
     providerId: <provider's userId>,
     workerId: null,
     workerName: null
   }
   ```

3. Job immediately visible to all workers

**Validation:**
- Only users with `role: provider` can create jobs
- All required fields must be present
- Payment must be positive number

---

### 2. Job Visibility
```
┌────────────────────────────────────────────────────────┐
│  WHO CAN VIEW JOBS?                                    │
├────────────────────────────────────────────────────────┤
│                                                        │
│  WORKER:                                              │
│    • All jobs with status = 'open'                  │
│    • Can browse all open jobs from all providers     │
│                                                        │
│  PROVIDER:                                           │
│    • All jobs they created (any status)             │
│    • All open jobs (same as workers - browse view) │
│                                                        │
│  ADMIN:                                              │
│    • All jobs regardless of status                  │
│                                                        │
└────────────────────────────────────────────────────────┘
```

---

### 3. Job Status Transitions
```
                    ┌──────────────┐
                    │    OPEN      │
                    └──────┬───────┘
                           │
              Provider accepts application
                           │
                           ▼
                    ┌──────────────┐
                    │  IN-PROGRESS │
                    └──────┬───────┘
                           │
                   Payment marked paid
                           │
                           ▼
                    ┌──────────────┐
                    │  COMPLETED   │
                    └──────────────┘
                           │
              (alternative paths)
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
   Job cancelled     Worker drops out    Provider cancels
        │                  │                  │
        ▼                  ▼                  ▼
   ┌─────────┐       ┌─────────┐       ┌─────────┐
   │CANCELLED│       │CANCELLED│       │CANCELLED│
   └─────────┘       └─────────┘       └─────────┘
```

---

## Application Lifecycle

### 1. Worker Applies to Job
```
Status: N/A → PENDING
```

**Process:**
1. Worker clicks "Apply Now" on open job
2. System validates:
   - Worker is logged in
   - Worker has `role: worker`
   - Job exists and status is `open`
   - Worker is NOT the job provider
   - Worker has NOT already applied to this job

3. Application record created:
   ```javascript
   {
     id: <uuid>,
     jobId: <job.id>,
     jobTitle: <job.title>,
     workerId: <worker.userId>,
     workerName: <worker.name>,
     workerRating: <worker.rating>,
     status: 'pending',
     message: <optional message>,
     appliedAt: <timestamp>
   }
   ```

4. UI updates to show "Pending" status

**Duplicate Prevention:**
```javascript
// System checks before creating application
const hasApplied = await ApplicationModel.hasApplied(jobId, workerId);
if (hasApplied) {
  throw new Error('You have already applied for this job');
}
```

---

### 2. Provider Views Applicants
**Process:**
1. Provider navigates to "My Jobs" page
2. Clicks on a specific job
3. System shows all applications for that job with:
   - Worker name
   - Worker rating
   - Application message
   - Status
   - Applied date

4. Provider can:
   - Accept one application
   - Reject any applications
   - View worker profiles

---

### 3. Provider Accepts Application
```
Status: PENDING → ACCEPTED
Job Status: OPEN → IN-PROGRESS
```

**Process:**
1. Provider clicks "Accept" on an application
2. System validates:
   - Provider owns the job
   - Application exists and is `pending`
   - Job doesn't already have assigned worker

3. Transaction begins:
   ```javascript
   // 1. Update application
   await ApplicationModel.update(appId, { status: 'accepted' });
   
   // 2. Update job status
   await JobModel.update(jobId, {
     status: 'in-progress',
     workerId: application.workerId,
     workerName: application.workerName
   });
   
   // 3. Create payment record (AUTOMATIC)
   await PaymentModel.create({
     id: uuidv4(),
     jobId: job.id,
     jobTitle: job.title,
     amount: job.payment,
     status: 'pending',
     workerId: application.workerId,
     providerId: job.providerId
   });
   ```

4. All other pending applications for this job remain in `pending` status
   - Provider can reject them later
   - Workers can withdraw them

---

### 4. Provider Rejects Application
```
Status: PENDING → REJECTED
```

**Process:**
1. Provider clicks "Reject" on an application
2. System validates provider owns the job
3. Application status updated to `rejected`
4. Worker can see rejection in their applications list

---

## Payment Lifecycle

### 1. Payment Creation (Automatic)
```
Status: PENDING
Triggered By: Provider accepts application
```

**Process:**
- When provider accepts application, system automatically creates payment record
- No manual payment creation needed
- Payment amount comes from job.payment

---

### 2. Provider Marks Payment as Paid
```
Status: PENDING → COMPLETED
Job Status: IN-PROGRESS → COMPLETED
```

**Process:**
1. Provider navigates to Payments/Earnings page
2. Sees pending payment for job
3. Clicks "Mark as Paid" or "Complete Payment"
4. System validates:
   - Provider owns the payment
   - Payment status is `pending`

5. Transaction occurs:
   ```javascript
   // 1. Update payment
   await PaymentModel.update(paymentId, {
     status: 'completed',
     paidAt: new Date()
   });
   
   // 2. Update job status (AUTOMATIC)
   await JobModel.update(job.id, {
     status: 'completed'
   });
   ```

6. Job is now eligible for ratings

---

## Rating System

### Rating Flow
```
Job Status: COMPLETED
         │
         ▼
┌─────────────────┐
│ Worker rates    │
│ Provider        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Provider rates  │
│ Worker          │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Averages        │
│ Updated         │
└─────────────────┘
```

### 1. When Rating is Allowed
**Conditions that MUST be met:**
```javascript
// 1. Job must be completed
if (job.status !== 'completed') {
  throw new Error('Can only rate after job is completed');
}

// 2. User must be a participant (worker or provider of this job)
const isProvider = job.providerId === currentUserId;
const isWorker = job.workerId === currentUserId;
if (!isProvider && !isWorker) {
  throw new Error('Only job participants can rate');
}

// 3. Can only rate the OTHER participant
const isRatingProvider = job.providerId === toUserId;
const isRatingWorker = job.workerId === toUserId;
if (!isRatingProvider && !isRatingWorker) {
  throw new Error('Can only rate the other job participant');
}

// 4. Cannot rate yourself
if (fromUserId === toUserId) {
  throw new Error('Cannot rate yourself');
}

// 5. Cannot rate same person twice for same job
const hasRated = await RatingModel.hasRated(jobId, fromUserId, toUserId);
if (hasRated) {
  throw new Error('You have already rated this user for this job');
}
```

---

### 2. Rating Creation
**Process:**
1. Worker or provider submits rating:
   ```javascript
   {
     jobId: <job.id>,
     toUserId: <other participant's id>,
     rating: 1-5,  // integer
     comment: <optional text>
   }
   ```

2. Rating record created:
   ```javascript
   {
     id: <uuid>,
     jobId: <jobId>,
     fromUserId: <rater's id>,
     toUserId: <ratee's id>,
     rating: 1-5,
     comment: <text>,
     createdAt: <timestamp>
   }
   ```

3. Average rating automatically calculated:
   ```javascript
   const userRatings = await RatingModel.getByUserId(toUserId);
   const average = userRatings.reduce((sum, r) => sum + r.rating, 0) / userRatings.length;
   
   await UserModel.updateRating(toUserId, average, userRatings.length);
   ```

4. User's profile now shows updated average rating

---

### 3. Mutual Rating System
```
┌─────────────────────────────────────────────────────────┐
│  RATING RELATIONSHIPS                                   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Job: "House Painting"                                 │
│  Worker: Alice                                          │
│  Provider: Bob                                         │
│                                                         │
│  After job completed:                                  │
│    • Alice rates Bob (as provider)                    │
│    • Bob rates Alice (as worker)                      │
│                                                         │
│  Each person rates the other:                         │
│    • One rating per person per job                    │
│    • Both ratings stored independently                │
│    • Both averages updated                            │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## Authorization Matrix

| Action | Worker | Provider | Admin |
|--------|--------|----------|-------|
| **Registration** | ✓ | ✓ | ✓ |
| **Create Job** | ✗ | ✓ | ✓ |
| **View All Open Jobs** | ✓ | ✓ | ✓ |
| **Apply to Job** | ✓ | ✗ | ✗ |
| **Accept Application** | ✗ | ✓ (own jobs only) | ✓ |
| **Reject Application** | ✗ | ✓ (own jobs only) | ✓ |
| **View Job Applicants** | ✗ | ✓ (own jobs only) | ✓ |
| **Process Payment** | ✗ | ✓ (own jobs only) | ✓ |
| **Rate Participant** | ✓ (after job complete) | ✓ (after job complete) | ✓ |
| **Delete Own Application** | ✓ (if pending) | ✗ | ✓ |
| **Delete Any Application** | ✗ | ✗ | ✓ |
| **Delete Job** | ✗ | ✓ (own jobs only) | ✓ |

---

## Database Relationships

### Entity Relationship Diagram
```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    USER     │       │     JOB     │       │ APPLICATION │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │◀──────┤ providerId  │       │ id (PK)     │
│ name        │       │ (FK)        │       │ jobId (FK)  │──▶ JOB
│ email       │       │             │       │ workerId    │──▶ USER
│ password    │       │ workerId    │───────│ (FK)        │
│ role        │       │ (FK) ───────┼──────▶│ status      │
│ rating      │◀──────┤             │       │             │
│ totalRatings│       │             │       │             │
└─────────────┘       └─────────────┘       └─────────────┘
        ▲                                              │
        │                                              │
        │        ┌─────────────┐       ┌─────────────┐ │
        │        │   PAYMENT   │       │    RATING   │ │
        │        ├─────────────┤       ├─────────────┤ │
        │        │ id (PK)     │       │ id (PK)     │ │
        └────────┤ workerId    │       │ jobId (FK)  │◀┘
                 │ (FK)        │◀──────│ fromUserId  │──┐
                 │ providerId  │──┐    │ (FK)        │  │
                 │ (FK)        │  │    │ toUserId    │  │
                 │ jobId (FK)  │──┘    │ (FK) ───────┼──┘
                 │             │       │ rating      │
                 └─────────────┘       └─────────────┘
```

### Relationship Descriptions

#### User → Job (as Provider)
- **One-to-Many**: A provider can create many jobs
- **Foreign Key**: `Job.providerId` → `User.id`
- **Constraint**: Only users with `role: provider` can be job providers

#### User → Job (as Worker)
- **One-to-Many**: A worker can be assigned to many jobs
- **Foreign Key**: `Job.workerId` → `User.id`
- **Constraint**: Worker is assigned when application is accepted

#### Job → Application
- **One-to-Many**: A job can have many applications
- **Foreign Key**: `Application.jobId` → `Job.id`
- **Constraint**: Applications only created when job status is `open`

#### User → Application (as Worker)
- **One-to-Many**: A worker can submit many applications
- **Foreign Key**: `Application.workerId` → `User.id`

#### Job → Payment
- **One-to-One**: Each job has exactly one payment record
- **Foreign Key**: `Payment.jobId` → `Job.id`
- **Created**: Automatically when application is accepted

#### Job → Rating
- **One-to-Many**: A job can have two ratings (worker→provider, provider→worker)
- **Foreign Key**: `Rating.jobId` → `Job.id`
- **Constraint**: Ratings only allowed when job status is `completed`

#### User → Rating (as Rater)
- **One-to-Many**: A user can give many ratings
- **Foreign Key**: `Rating.fromUserId` → `User.id`

#### User → Rating (as Ratee)
- **One-to-Many**: A user can receive many ratings
- **Foreign Key**: `Rating.toUserId` → `User.id`
- **Effect**: Updates `User.rating` and `User.totalRatings`

---

## State Transition Diagrams

### Job Status State Machine
```
                         ┌─────────┐
         ┌───────────────│  OPEN   │◀──────────────┐
         │               └────┬────┘               │
         │                    │                    │
         │  Accept App        │                    │
         │                    ▼                    │
         │             ┌─────────┐               │
         │             │IN-PROGRESS│              │
         │             └────┬────┘               │
         │                    │                    │
         │   Payment Paid     │   Job Cancelled    │
         │                    │                    │
         │                    ▼                    │
         │             ┌─────────┐               │
         └────────────▶│COMPLETED│               │
                       └─────────┘               │
                                                  │
                       ┌─────────┐               │
                       │CANCELLED│◀───────────────┘
                       └─────────┘
```

**Transitions:**
| From | To | Trigger | Who |
|------|-----|---------|-----|
| `N/A` | `open` | Job created | Provider |
| `open` | `in-progress` | Application accepted | Provider |
| `in-progress` | `completed` | Payment marked paid | Provider |
| `open` | `cancelled` | Job cancelled | Provider |
| `in-progress` | `cancelled` | Job cancelled | Provider |

---

### Application Status State Machine
```
                    ┌─────────┐
      ┌────────────│ PENDING │◀────────┐
      │            └────┬────┘         │
      │                 │              │
      │ Accept          │ Reject       │ Withdraw
      │                 │              │
      ▼                 ▼              │
┌─────────┐      ┌─────────┐         │
│ACCEPTED │      │REJECTED │         │
└─────────┘      └─────────┘         │
      │                                │
      │ (other apps remain pending)   │
      │                                │
      └────────────────────────────────┘
```

**Transitions:**
| From | To | Trigger | Who |
|------|-----|---------|-----|
| `N/A` | `pending` | Worker applies | Worker |
| `pending` | `accepted` | Provider accepts | Provider |
| `pending` | `rejected` | Provider rejects | Provider |
| `pending` | `withdrawn` | Worker withdraws | Worker |

---

### Payment Status State Machine
```
                    ┌─────────┐
                    │ PENDING │
                    └────┬────┘
                         │
               Provider marks paid
                         │
                         ▼
                    ┌─────────┐
                    │COMPLETED│
                    └─────────┘
```

**Transitions:**
| From | To | Trigger | Who |
|------|-----|---------|-----|
| `N/A` | `pending` | Application accepted (auto) | System |
| `pending` | `completed` | Provider marks paid | Provider |

---

## Complete Transaction Flow Example

### Scenario: "House Painting Job"

**Step 1: Provider Creates Job**
```
User: Bob (Provider)
Action: Creates "House Painting" job
Job Status: OPEN
Payment: $500
Result: Job visible to all workers
```

**Step 2: Workers Apply**
```
User: Alice (Worker)
Action: Applies to job
Application Status: PENDING
Result: Bob sees Alice's application

User: Charlie (Worker)
Action: Applies to job
Application Status: PENDING
Result: Bob sees both applications
```

**Step 3: Provider Accepts**
```
User: Bob (Provider)
Action: Accepts Alice's application

Transactions:
1. Application[Alice] → ACCEPTED
2. Job → IN-PROGRESS (workerId: Alice.id)
3. Payment → CREATED (status: PENDING, amount: $500)

Result: 
- Alice is assigned worker
- Payment record created
- Charlie's application remains PENDING
```

**Step 4: Work is Completed**
```
User: Alice (Worker)
Action: Completes painting work
Result: Job ready for payment
```

**Step 5: Payment**
```
User: Bob (Provider)
Action: Marks payment as paid

Transactions:
1. Payment → COMPLETED
2. Job → COMPLETED

Result: Job eligible for ratings
```

**Step 6: Mutual Rating**
```
User: Alice (Worker)
Action: Rates Bob (Provider)
Rating: 5 stars
Result: Bob's average rating updated

User: Bob (Provider)
Action: Rates Alice (Worker)
Rating: 5 stars
Result: Alice's average rating updated
```

**Final State:**
```
Job: COMPLETED
Payment: COMPLETED
Application[Alice]: ACCEPTED
Application[Charlie]: PENDING (Bob can reject)
Alice's Rating: Updated
Bob's Rating: Updated
```

---

## Error Handling Summary

| Error Scenario | System Response |
|---------------|-----------------|
| Worker applies twice to same job | Error: "Already applied" |
| Provider applies to own job | Error: "Cannot apply to own job" |
| Non-owner tries to accept application | Error: "Only job owner can accept" |
| Accept application for non-open job | Error: "Job not open" |
| Rate before job completed | Error: "Can only rate after completion" |
| Rate non-participant | Error: "Can only rate other participant" |
| Rate same person twice | Error: "Already rated this user" |
| Non-owner marks payment | Error: "Cannot update this payment" |

---

## API Endpoints Summary

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create new account |
| POST | `/api/auth/login` | Login, receive JWT |

### Jobs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/jobs` | Optional | List all jobs |
| POST | `/api/jobs` | Required | Create job (provider only) |
| GET | `/api/jobs/:id` | Optional | Get job details |
| PATCH | `/api/jobs/:id` | Required | Update job (owner only) |
| DELETE | `/api/jobs/:id` | Required | Delete job (owner only) |

### Applications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/applications` | Required | Apply to job (worker only) |
| GET | `/api/applications/job/:id` | Optional | Get job applications |
| GET | `/api/applications/:id` | Optional | Get application details |
| PATCH | `/api/applications/:id/status` | Required | Accept/reject (owner only) |
| DELETE | `/api/applications/:id` | Required | Delete application |

### Payments
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/payments/:id` | Optional | Get payment details |
| GET | `/api/payments/worker/:id` | Optional | Get worker payments |
| GET | `/api/payments/provider/:id` | Optional | Get provider payments |
| PATCH | `/api/payments/:id/status` | Required | Mark paid (owner only) |

### Ratings
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/ratings` | Required | Create rating (participants only) |
| GET | `/api/ratings/user/:id` | Optional | Get user ratings |
| GET | `/api/ratings/job/:id` | Optional | Get job ratings |
