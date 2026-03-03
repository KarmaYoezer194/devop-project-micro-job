import { ApplicationModel } from '../models/Application.js';
import { JobModel } from '../models/Job.js';
import { PaymentModel } from '../models/Payment.js';
import { UserModel } from '../models/User.js';
import { AppError } from '../middlewares/errorHandler.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Application controller
 */
export class ApplicationController {
  /**
   * Apply for a job
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async applyJob(req, res) {
    try {
      const workerId = req.user?.userId;
      const { jobId, message } = req.body;

      if (!workerId) {
        throw new AppError(401, 'Authentication required');
      }

      if (!jobId) {
        throw new AppError(400, 'Job ID required');
      }

      // Check if job exists
      const job = await JobModel.getById(jobId);
      if (!job) {
        throw new AppError(404, 'Job not found');
      }

      // Check if job is open
      if (job.status !== 'open') {
        throw new AppError(400, 'Job is not open for applications');
      }

      // Prevent provider from applying to their own job
      if (job.providerId === workerId) {
        throw new AppError(400, 'Cannot apply to your own job');
      }

      // Check for duplicate application
      const hasApplied = await ApplicationModel.hasApplied(jobId, workerId);
      if (hasApplied) {
        throw new AppError(400, 'You have already applied for this job');
      }

      // Get worker details for storing in application
      const worker = await UserModel.getById(workerId);
      if (!worker) {
        throw new AppError(404, 'Worker not found');
      }

      // Create application
      const application = await ApplicationModel.create({
        id: uuidv4(),
        jobId,
        jobTitle: job.title,
        workerId,
        workerName: worker.name,
        workerRating: worker.rating,
        status: 'pending',
        message
      });

      res.status(201).json({
        success: true,
        data: application
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to apply for job' });
      }
    }
  }

  /**
   * Get application by ID
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getApplication(req, res) {
    try {
      const { applicationId } = req.params;

      if (!applicationId) {
        throw new AppError(400, 'Application ID required');
      }

      const application = await ApplicationModel.getById(applicationId);
      if (!application) {
        throw new AppError(404, 'Application not found');
      }

      res.json({
        success: true,
        data: application
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch application' });
      }
    }
  }

  /**
   * Get applications for a job
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getJobApplications(req, res) {
    try {
      const { jobId } = req.params;

      if (!jobId) {
        throw new AppError(400, 'Job ID required');
      }

      const applications = await ApplicationModel.getByJobId(jobId);

      res.json({
        success: true,
        data: applications
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch applications' });
      }
    }
  }

  /**
   * Get applications by worker
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getWorkerApplications(req, res) {
    try {
      const { workerId } = req.params;

      if (!workerId) {
        throw new AppError(400, 'Worker ID required');
      }

      const applications = await ApplicationModel.getByWorkerId(workerId);

      res.json({
        success: true,
        data: applications
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch applications' });
      }
    }
  }

  /**
   * Update application status
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async updateApplicationStatus(req, res) {
    try {
      const { applicationId } = req.params;
      const { status } = req.body;
      const userId = req.user?.userId;
      const userRole = req.user?.role;

      if (!applicationId) {
        throw new AppError(400, 'Application ID required');
      }

      if (!['pending', 'accepted', 'rejected'].includes(status)) {
        throw new AppError(400, 'Invalid status');
      }

      const application = await ApplicationModel.getById(applicationId);
      if (!application) {
        throw new AppError(404, 'Application not found');
      }

      // Get the job to check ownership
      const job = await JobModel.getById(application.jobId);
      if (!job) {
        throw new AppError(404, 'Job not found');
      }

      // Authorization: Only job owner (provider) or admin can accept/reject
      if (job.providerId !== userId && userRole !== 'admin') {
        throw new AppError(403, 'Only the job owner can accept or reject applications');
      }

      // If accepting, check if job already has a worker assigned
      if (status === 'accepted') {
        if (job.workerId) {
          throw new AppError(400, 'Job already has an assigned worker');
        }

        // Update job status and assign worker
        await JobModel.update(application.jobId, {
          status: 'in-progress',
          workerId: application.workerId,
          workerName: application.workerName
        });

        // Create payment record automatically
        const provider = await UserModel.getById(job.providerId);
        await PaymentModel.create({
          id: uuidv4(),
          jobId: job.id,
          jobTitle: job.title,
          amount: job.payment,
          status: 'pending',
          workerId: application.workerId,
          providerId: job.providerId
        });
      }

      const updatedApplication = await ApplicationModel.update(applicationId, {
        status
      });

      res.json({
        success: true,
        data: updatedApplication
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to update application' });
      }
    }
  }

  /**
   * Delete application
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async deleteApplication(req, res) {
    try {
      const { applicationId } = req.params;
      const userId = req.user?.userId;
      const userRole = req.user?.role;

      if (!applicationId) {
        throw new AppError(400, 'Application ID required');
      }

      const application = await ApplicationModel.getById(applicationId);
      if (!application) {
        throw new AppError(404, 'Application not found');
      }

      // Get the job to check ownership
      const job = await JobModel.getById(application.jobId);
      
      // Authorization: worker can delete their own pending application
      // Provider can delete applications for their jobs
      // Admin can delete any application
      const isWorker = application.workerId === userId;
      const isProvider = job && job.providerId === userId;
      const isAdmin = userRole === 'admin';
      
      // Workers can only delete their own pending applications
      if (isWorker && !isProvider && !isAdmin) {
        if (application.status !== 'pending') {
          throw new AppError(403, 'Cannot delete processed application');
        }
      }
      
      // Non-worker, non-provider, non-admin cannot delete
      if (!isWorker && !isProvider && !isAdmin) {
        throw new AppError(403, 'Cannot delete this application');
      }

      await ApplicationModel.delete(applicationId);

      res.json({
        success: true,
        message: 'Application deleted successfully'
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to delete application' });
      }
    }
  }
}
