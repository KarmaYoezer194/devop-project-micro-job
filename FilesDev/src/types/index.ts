export type UserRole = 'worker' | 'provider' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  skills?: string[];
  rating?: number;
  totalRatings?: number;
  bio?: string;
  phone?: string;
  location?: string;
  createdAt: Date;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  payment: number;
  deadline: string;
  status: 'open' | 'in-progress' | 'completed' | 'cancelled';
  providerId: string;
  providerName: string;
  providerRating?: number;
  workerId?: string;
  workerName?: string;
  category: string;
  location: string;
  image?: string;
  createdAt: Date;
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  workerId: string;
  workerName: string;
  workerRating?: number;
  status: 'pending' | 'accepted' | 'rejected';
  appliedAt: Date;
  message?: string;
}

export interface Payment {
  id: string;
  jobId: string;
  jobTitle: string;
  amount: number;
  status: 'pending' | 'completed';
  paidAt?: Date;
  workerId: string;
  providerId: string;
}

export interface Rating {
  id: string;
  jobId: string;
  fromUserId: string;
  toUserId: string;
  rating: number;
  comment?: string;
  createdAt: Date;
}

export interface Stats {
  jobsCreated: number;
  incomeEarned: number;
  workersSupported: number;
  activeJobs: number;
}

export interface Report {
  id: string;
  type: string;
  reportedBy: string;
  targetId: string;
  targetType: 'job' | 'user';
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: Date;
}
