import mongoose from 'mongoose';

/**
 * Application schema for MongoDB
 */
const applicationSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: () => new mongoose.Types.ObjectId().toString()
  },
  id: {
    type: String,
    required: true,
    unique: true
  },
  jobId: {
    type: String,
    required: true
  },
  jobTitle: String,
  workerId: {
    type: String,
    required: true
  },
  workerName: String,
  workerRating: Number,
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'withdrawn'],
    default: 'pending'
  },
  message: String,
  appliedAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const Application = mongoose.model('Application', applicationSchema);

/**
 * Application model for database operations
 */
export class ApplicationModel {
  /**
   * Create a new application
   * @param {{id: string, jobId: string, jobTitle: string, workerId: string, workerName: string, workerRating?: number, status: string, message?: string}} application
   * @returns {Promise<import('../types/index.js').Application>}
   */
  static async create(application) {
    try {
      const newApp = new Application({
        id: application.id,
        jobId: application.jobId,
        jobTitle: application.jobTitle,
        workerId: application.workerId,
        workerName: application.workerName,
        workerRating: application.workerRating,
        status: application.status,
        message: application.message
      });
      await newApp.save();
      return this.formatApplication(newApp);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get application by ID
   * @param {string} id
   * @returns {Promise<import('../types/index.js').Application | null>}
   */
  static async getById(id) {
    try {
      const app = await Application.findOne({ id });
      if (!app) return null;
      return this.formatApplication(app);
    } catch (error) {
      return null;
    }
  }

  /**
   * Get applications by job ID
   * @param {string} jobId
   * @returns {Promise<import('../types/index.js').Application[]>}
   */
  static async getByJobId(jobId) {
    try {
      const apps = await Application.find({ jobId }).sort({ appliedAt: -1 });
      return apps.map(app => this.formatApplication(app));
    } catch (error) {
      return [];
    }
  }

  /**
   * Get applications by job ID with populated details
   * @param {string} jobId
   * @returns {Promise<import('../types/index.js').Application[]>}
   */
  static async getByJobIdWithDetails(jobId) {
    try {
      const apps = await Application.find({ jobId }).sort({ appliedAt: -1 });
      // Return formatted applications with full details
      return apps.map(app => this.formatApplicationWithDetails(app));
    } catch (error) {
      return [];
    }
  }

  /**
   * Format application data with populated details
   * @private
   */
  static formatApplicationWithDetails(data) {
    return {
      id: data.id,
      jobId: data.jobId,
      jobTitle: data.jobTitle,
      workerId: data.workerId,
      workerName: data.workerName,
      workerRating: data.workerRating,
      status: data.status,
      appliedAt: data.appliedAt,
      message: data.message,
      updatedAt: data.updatedAt
    };
  }

  /**
   * Get applications by worker ID
   * @param {string} workerId
   * @returns {Promise<import('../types/index.js').Application[]>}
   */
  static async getByWorkerId(workerId) {
    try {
      const apps = await Application.find({ workerId }).sort({ appliedAt: -1 });
      return apps.map(app => this.formatApplication(app));
    } catch (error) {
      return [];
    }
  }

  /**
   * Get applications by status
   * @param {string} status
   * @returns {Promise<import('../types/index.js').Application[]>}
   */
  static async getByStatus(status) {
    try {
      const apps = await Application.find({ status }).sort({ appliedAt: -1 });
      return apps.map(app => this.formatApplication(app));
    } catch (error) {
      return [];
    }
  }

  /**
   * Update application
   * @param {string} id
   * @param {Partial<import('../types/index.js').Application>} updates
   * @returns {Promise<import('../types/index.js').Application>}
   */
  static async update(id, updates) {
    try {
      const updateData = {
        ...updates,
        updatedAt: new Date()
      };

      const app = await Application.findOneAndUpdate(
        { id },
        updateData,
        { new: true }
      );

      if (!app) throw new Error('Application not found');
      return this.formatApplication(app);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete application
   * @param {string} id
   * @returns {Promise<void>}
   */
  static async delete(id) {
    try {
      await Application.deleteOne({ id });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Check if worker has already applied to a job
   * @param {string} jobId
   * @param {string} workerId
   * @returns {Promise<boolean>}
   */
  static async hasApplied(jobId, workerId) {
    try {
      const count = await Application.countDocuments({ jobId, workerId });
      return count > 0;
    } catch (error) {
      return false;
    }
  }

  /**
   * Format application data from database
   * @private
   */
  static formatApplication(data) {
    return {
      id: data.id,
      jobId: data.jobId,
      jobTitle: data.jobTitle,
      workerId: data.workerId,
      workerName: data.workerName,
      workerRating: data.workerRating,
      status: data.status,
      appliedAt: data.appliedAt,
      message: data.message,
      updatedAt: data.updatedAt
    };
  }
}
