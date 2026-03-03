import { RatingModel } from '../models/Rating.js';
import { JobModel } from '../models/Job.js';
import { UserModel } from '../models/User.js';
import { AppError } from '../middlewares/errorHandler.js';

/**
 * Rating controller
 */
export class RatingController {
  /**
   * Create rating
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async createRating(req, res) {
    try {
      const fromUserId = req.user?.userId;
      const { jobId, toUserId, rating, comment } = req.body;

      if (!fromUserId) {
        throw new AppError(401, 'Authentication required');
      }

      if (!jobId || !toUserId || !rating) {
        throw new AppError(400, 'Missing required fields');
      }

      if (rating < 1 || rating > 5) {
        throw new AppError(400, 'Rating must be between 1 and 5');
      }

      // Prevent self-rating
      if (fromUserId === toUserId) {
        throw new AppError(400, 'Cannot rate yourself');
      }

      // Get the job
      const job = await JobModel.getById(jobId);
      if (!job) {
        throw new AppError(404, 'Job not found');
      }

      // Only allow rating if job status is completed
      if (job.status !== 'completed') {
        throw new AppError(400, 'Can only rate after job is completed');
      }

      // Only participants of the job can rate (worker or provider)
      const isProvider = job.providerId === fromUserId;
      const isWorker = job.workerId === fromUserId;
      if (!isProvider && !isWorker) {
        throw new AppError(403, 'Only job participants can rate');
      }

      // The toUserId must be the other participant
      const isRatingProvider = job.providerId === toUserId;
      const isRatingWorker = job.workerId === toUserId;
      if (!isRatingProvider && !isRatingWorker) {
        throw new AppError(400, 'Can only rate the other job participant');
      }

      // Check if already rated this user for this job (prevent duplicate)
      const hasRated = await RatingModel.hasRated(jobId, fromUserId, toUserId);
      if (hasRated) {
        throw new AppError(400, 'You have already rated this user for this job');
      }

      // Create rating
      const newRating = await RatingModel.create({
        jobId,
        fromUserId,
        toUserId,
        rating,
        comment
      });

      // Update user's average rating
      const userRatings = await RatingModel.getByUserId(toUserId);
      const averageRating = userRatings.length > 0
        ? userRatings.reduce((sum, r) => sum + r.rating, 0) / userRatings.length
        : 0;

      await UserModel.updateRating(toUserId, averageRating, userRatings.length);

      res.status(201).json({
        success: true,
        data: newRating
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to create rating' });
      }
    }
  }

  /**
   * Get user ratings
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getUserRatings(req, res) {
    try {
      const { userId } = req.params;

      if (!userId) {
        throw new AppError(400, 'User ID required');
      }

      const ratings = await RatingModel.getByUserId(userId);
      const averageRating = await RatingModel.getUserAverageRating(userId);

      res.json({
        success: true,
        data: {
          averageRating,
          totalRatings: ratings.length,
          ratings
        }
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch ratings' });
      }
    }
  }

  /**
   * Get job ratings
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getJobRatings(req, res) {
    try {
      const { jobId } = req.params;

      if (!jobId) {
        throw new AppError(400, 'Job ID required');
      }

      const ratings = await RatingModel.getByJobId(jobId);

      res.json({
        success: true,
        data: ratings
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch ratings' });
      }
    }
  }

  /**
   * Delete rating
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async deleteRating(req, res) {
    try {
      const { ratingId } = req.params;
      const userId = req.user?.userId;

      if (!ratingId) {
        throw new AppError(400, 'Rating ID required');
      }

      const rating = await RatingModel.getById(ratingId);
      if (!rating) {
        throw new AppError(404, 'Rating not found');
      }

      // Only the person who gave the rating or admin can delete
      if (userId !== rating.fromUserId && req.user?.role !== 'admin') {
        throw new AppError(403, 'Cannot delete this rating');
      }

      await RatingModel.delete(ratingId);

      // Update user's average rating
      const userRatings = await RatingModel.getByUserId(rating.toUserId);
      const averageRating = userRatings.length > 0
        ? userRatings.reduce((sum, r) => sum + r.rating, 0) / userRatings.length
        : 0;

      await UserModel.updateRating(rating.toUserId, averageRating, userRatings.length);

      res.json({
        success: true,
        message: 'Rating deleted successfully'
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to delete rating' });
      }
    }
  }
}
