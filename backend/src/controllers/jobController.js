import { JobModel } from '../models/Job.js';
import { AppError } from '../middlewares/errorHandler.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Job controller
 */
export class JobController {
  /**
   * Create a new job
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async createJob(req, res) {
    try {
      const providerId = req.user?.userId;
      const { title, description, payment, deadline, category, location, image } = req.body;

      if (!providerId) {
        throw new AppError(401, 'Authentication required');
      }

      if (!title || !description || !payment || !deadline || !category || !location) {
        throw new AppError(400, 'Missing required fields');
      }

      const job = await JobModel.create({
        id: uuidv4(),
        title,
        description,
        payment,
        deadline,
        status: 'open',
        providerId,
        providerName: '', // Will be fetched from user
        category,
        location,
        image
      });

      res.status(201).json({
        success: true,
        data: job
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to create job' });
      }
    }
  }

  /**
   * Get job by ID
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getJob(req, res) {
    try {
      const { jobId } = req.params;

      if (!jobId) {
        throw new AppError(400, 'Job ID required');
      }

      const job = await JobModel.getById(jobId);
      if (!job) {
        throw new AppError(404, 'Job not found');
      }

      res.json({
        success: true,
        data: job
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch job' });
      }
    }
  }

  /**
   * Get all jobs
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getAllJobs(req, res) {
    try {
      const { status, category, location, search } = req.query;

      let jobs = await JobModel.getAll({
        status: status ? String(status) : undefined,
        category: category ? String(category) : undefined,
        location: location ? String(location) : undefined
      });

      if (search && typeof search === 'string') {
        jobs = jobs.filter(job =>
          job.title.toLowerCase().includes(search.toLowerCase()) ||
          job.description.toLowerCase().includes(search.toLowerCase())
        );
      }

      res.json({
        success: true,
        data: jobs
      });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch jobs' });
    }
  }

  /**
   * Get jobs by provider
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getJobsByProvider(req, res) {
    try {
      const { providerId } = req.params;

      if (!providerId) {
        throw new AppError(400, 'Provider ID required');
      }

      const jobs = await JobModel.getByProviderId(providerId);

      res.json({
        success: true,
        data: jobs
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch jobs' });
      }
    }
  }

  /**
   * Update job
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async updateJob(req, res) {
    try {
      const { jobId } = req.params;
      const userId = req.user?.userId;
      const updates = req.body;

      if (!jobId) {
        throw new AppError(400, 'Job ID required');
      }

      const job = await JobModel.getById(jobId);
      if (!job) {
        throw new AppError(404, 'Job not found');
      }

      // Only provider or admin can update job
      if (userId !== job.providerId && req.user?.role !== 'admin') {
        throw new AppError(403, 'Cannot update this job');
      }

      const updatedJob = await JobModel.update(jobId, updates);

      res.json({
        success: true,
        data: updatedJob
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to update job' });
      }
    }
  }

  /**
   * Delete job
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async deleteJob(req, res) {
    try {
      const { jobId } = req.params;
      const userId = req.user?.userId;

      if (!jobId) {
        throw new AppError(400, 'Job ID required');
      }

      const job = await JobModel.getById(jobId);
      if (!job) {
        throw new AppError(404, 'Job not found');
      }

      // Only provider or admin can delete job
      if (userId !== job.providerId && req.user?.role !== 'admin') {
        throw new AppError(403, 'Cannot delete this job');
      }

      await JobModel.delete(jobId);

      res.json({
        success: true,
        message: 'Job deleted successfully'
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to delete job' });
      }
    }
  }

  /**
   * Search jobs
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async searchJobs(req, res) {
    try {
      const { query } = req.query;

      if (!query || typeof query !== 'string') {
        throw new AppError(400, 'Search query required');
      }

      const jobs = await JobModel.search(query);

      res.json({
        success: true,
        data: jobs
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Search failed' });
      }
    }
  }
}
