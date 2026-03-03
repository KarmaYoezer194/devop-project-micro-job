import mongoose from 'mongoose';

/**
 * Rating schema for MongoDB
 */
const ratingSchema = new mongoose.Schema({
  jobId: {
    type: String,
    required: true
  },
  fromUserId: {
    type: String,
    required: true
  },
  toUserId: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Rating = mongoose.model('Rating', ratingSchema);

/**
 * Rating model for database operations
 */
export class RatingModel {
  /**
   * Create a new rating
   * @param {{jobId: string, fromUserId: string, toUserId: string, rating: number, comment?: string}} rating
   * @returns {Promise<import('../types/index.js').Rating>}
   */
  static async create(rating) {
    try {
      const newRating = new Rating({
        jobId: rating.jobId,
        fromUserId: rating.fromUserId,
        toUserId: rating.toUserId,
        rating: rating.rating,
        comment: rating.comment
      });
      await newRating.save();
      return this.formatRating(newRating);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get rating by ID
   * @param {string} id
   * @returns {Promise<import('../types/index.js').Rating | null>}
   */
  static async getById(id) {
    try {
      const rating = await Rating.findOne({ _id: id });
      if (!rating) return null;
      return this.formatRating(rating);
    } catch (error) {
      return null;
    }
  }

  /**
   * Get ratings for a user
   * @param {string} userId
   * @returns {Promise<import('../types/index.js').Rating[]>}
   */
  static async getByUserId(userId) {
    try {
      const ratings = await Rating.find({ toUserId: userId }).sort({ createdAt: -1 });
      return ratings.map(rating => this.formatRating(rating));
    } catch (error) {
      return [];
    }
  }

  /**
   * Get ratings by job ID
   * @param {string} jobId
   * @returns {Promise<import('../types/index.js').Rating[]>}
   */
  static async getByJobId(jobId) {
    try {
      const ratings = await Rating.find({ jobId }).sort({ createdAt: -1 });
      return ratings.map(rating => this.formatRating(rating));
    } catch (error) {
      return [];
    }
  }

  /**
   * Get ratings given by a user
   * @param {string} userId
   * @returns {Promise<import('../types/index.js').Rating[]>}
   */
  static async getByFromUser(userId) {
    try {
      const ratings = await Rating.find({ fromUserId: userId }).sort({ createdAt: -1 });
      return ratings.map(rating => this.formatRating(rating));
    } catch (error) {
      return [];
    }
  }

  /**
   * Get user's average rating
   * @param {string} userId
   * @returns {Promise<number>}
   */
  static async getUserAverageRating(userId) {
    try {
      const ratings = await Rating.find({ toUserId: userId });
      if (ratings.length === 0) return 0;
      const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
      return sum / ratings.length;
    } catch (error) {
      return 0;
    }
  }

  /**
   * Delete rating
   * @param {string} id
   * @returns {Promise<void>}
   */
  static async delete(id) {
    try {
      await Rating.deleteOne({ _id: id });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Check if a user has already rated another user for a specific job
   * @param {string} jobId
   * @param {string} fromUserId
   * @param {string} toUserId
   * @returns {Promise<boolean>}
   */
  static async hasRated(jobId, fromUserId, toUserId) {
    try {
      const count = await Rating.countDocuments({ jobId, fromUserId, toUserId });
      return count > 0;
    } catch (error) {
      return false;
    }
  }

  /**
   * Format rating data from database
   * @private
   */
  static formatRating(data) {
    return {
      id: data._id.toString(),
      jobId: data.jobId,
      fromUserId: data.fromUserId,
      toUserId: data.toUserId,
      rating: data.rating,
      comment: data.comment,
      createdAt: data.createdAt
    };
  }
}
