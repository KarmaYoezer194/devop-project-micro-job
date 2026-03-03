

import { ApplicationModel } from '../models/Application.js';
import { JobModel } from '../models/Job.js';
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

      // Create application
      const application = await ApplicationModel.create({
        id: uuidv4(),
        jobId,
        jobTitle: job.title,
        workerId,
        workerName: '', // Will be fetched from user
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

      const updatedApplication = await ApplicationModel.update(applicationId, {
        status
      });

      // If accepted, update job status and assign worker
      if (status === 'accepted') {
        await JobModel.update(application.jobId, {
          status: 'in-progress',
          workerId: application.workerId,
          workerName: application.workerName
        });
      }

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

      if (!applicationId) {
        throw new AppError(400, 'Application ID required');
      }

      const application = await ApplicationModel.getById(applicationId);
      if (!application) {
        throw new AppError(404, 'Application not found');
      }

      // Only worker or admin can delete application
      if (userId !== application.workerId && req.user?.role !== 'admin') {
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
