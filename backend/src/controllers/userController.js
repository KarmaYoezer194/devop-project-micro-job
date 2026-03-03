import { UserModel } from '../models/User.js';
import { RatingModel } from '../models/Rating.js';
import { AppError } from '../middlewares/errorHandler.js';

/**
 * User controller
 */
export class UserController {
  /**
   * Get all users
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getAllUsers(req, res) {
    try {
      const users = await UserModel.getAll();
      res.json({
        success: true,
        data: users
      });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch users' });
    }
  }

  /**
   * Get user profile
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getProfile(req, res) {
    try {
      const { userId } = req.params;

      if (!userId) {
        throw new AppError(400, 'User ID required');
      }

      const user = await UserModel.getById(userId);
      if (!user) {
        throw new AppError(404, 'User not found');
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch profile' });
      }
    }
  }

  /**
   * Update user profile
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async updateProfile(req, res) {
    try {
      const currentUserId = req.user?.userId;
      const { userId } = req.params;
      const updates = req.body;

      // Ensure user can only update their own profile
      if (currentUserId !== userId) {
        throw new AppError(403, 'Cannot update other users profile');
      }

      const updatedUser = await UserModel.update(userId, updates);

      res.json({
        success: true,
        data: updatedUser
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to update profile' });
      }
    }
  }

  /**
   * Get user rating
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getUserRating(req, res) {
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
   * Search users
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async searchUsers(req, res) {
    try {
      const { query } = req.query;

      if (!query || typeof query !== 'string') {
        throw new AppError(400, 'Search query required');
      }

      const users = await UserModel.search(query);

      res.json({
        success: true,
        data: users
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Search failed' });
      }
    }
  }

  /**
   * Get users by role
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getUsersByRole(req, res) {
    try {
      const { role } = req.params;

      if (!['worker', 'provider', 'admin'].includes(role)) {
        throw new AppError(400, 'Invalid role');
      }

      const users = await UserModel.getByRole(role);

      res.json({
        success: true,
        data: users
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch users' });
      }
    }
  }
}
