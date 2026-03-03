import { UserModel } from '../models/User.js';
import { JobModel } from '../models/Job.js';

/**
 * Utility class for populating related data in models
 */
export class DataPopulator {
  /**
   * Populate user data for a single item
   * @param {Object} item - The item containing userId
   * @param {string} userIdField - The field name containing the user ID
   * @returns {Promise<Object>} - Item with populated user data
   */
  static async populateUser(item, userIdField = 'userId') {
    if (!item || !item[userIdField]) return item;
    
    const user = await UserModel.getById(item[userIdField]);
    if (user) {
      return {
        ...item,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          rating: user.rating,
          totalRatings: user.totalRatings
        }
      };
    }
    return item;
  }

  /**
   * Populate user data for an array of items
   * @param {Array} items - Array of items containing userId
   * @param {string} userIdField - The field name containing the user ID
   * @returns {Promise<Array>} - Items with populated user data
   */
  static async populateUsers(items, userIdField = 'userId') {
    if (!items || !Array.isArray(items)) return items;
    
    return Promise.all(
      items.map(item => this.populateUser(item, userIdField))
    );
  }

  /**
   * Populate job data for a single item
   * @param {Object} item - The item containing jobId
   * @param {string} jobIdField - The field name containing the job ID
   * @returns {Promise<Object>} - Item with populated job data
   */
  static async populateJob(item, jobIdField = 'jobId') {
    if (!item || !item[jobIdField]) return item;
    
    const job = await JobModel.getById(item[jobIdField]);
    if (job) {
      return {
        ...item,
        job: {
          id: job.id,
          title: job.title,
          description: job.description,
          payment: job.payment,
          status: job.status,
          providerId: job.providerId,
          providerName: job.providerName,
          workerId: job.workerId,
          workerName: job.workerName,
          category: job.category,
          location: job.location,
          deadline: job.deadline
        }
      };
    }
    return item;
  }

  /**
   * Populate job data for an array of items
   * @param {Array} items - Array of items containing jobId
   * @param {string} jobIdField - The field name containing the job ID
   * @returns {Promise<Array>} - Items with populated job data
   */
  static async populateJobs(items, jobIdField = 'jobId') {
    if (!items || !Array.isArray(items)) return items;
    
    return Promise.all(
      items.map(item => this.populateJob(item, jobIdField))
    );
  }

  /**
   * Populate both user and job data for applications
   * @param {Array} applications - Array of applications
   * @returns {Promise<Array>} - Applications with populated user and job
   */
  static async populateApplications(applications) {
    if (!applications || !Array.isArray(applications)) return applications;
    
    return Promise.all(
      applications.map(async (app) => {
        let populated = { ...app };
        
        // Populate worker (user)
        if (app.workerId) {
          const worker = await UserModel.getById(app.workerId);
          if (worker) {
            populated.worker = {
              id: worker.id,
              name: worker.name,
              email: worker.email,
              avatar: worker.avatar,
              rating: worker.rating,
              totalRatings: worker.totalRatings
            };
          }
        }
        
        // Populate job
        if (app.jobId) {
          const job = await JobModel.getById(app.jobId);
          if (job) {
            populated.job = {
              id: job.id,
              title: job.title,
              description: job.description,
              payment: job.payment,
              status: job.status,
              providerId: job.providerId,
              providerName: job.providerName,
              workerId: job.workerId,
              category: job.category,
              location: job.location,
              deadline: job.deadline
            };
          }
        }
        
        return populated;
      })
    );
  }

  /**
   * Populate both provider and worker data for payments
   * @param {Array} payments - Array of payments
   * @returns {Promise<Array>} - Payments with populated user data
   */
  static async populatePayments(payments) {
    if (!payments || !Array.isArray(payments)) return payments;
    
    return Promise.all(
      payments.map(async (payment) => {
        let populated = { ...payment };
        
        // Populate provider
        if (payment.providerId) {
          const provider = await UserModel.getById(payment.providerId);
          if (provider) {
            populated.provider = {
              id: provider.id,
              name: provider.name,
              email: provider.email,
              avatar: provider.avatar
            };
          }
        }
        
        // Populate worker
        if (payment.workerId) {
          const worker = await UserModel.getById(payment.workerId);
          if (worker) {
            populated.worker = {
              id: worker.id,
              name: worker.name,
              email: worker.email,
              avatar: worker.avatar,
              rating: worker.rating
            };
          }
        }
        
        // Populate job
        if (payment.jobId) {
          const job = await JobModel.getById(payment.jobId);
          if (job) {
            populated.job = {
              id: job.id,
              title: job.title,
              description: job.description,
              status: job.status
            };
          }
        }
        
        return populated;
      })
    );
  }

  /**
   * Populate fromUser and toUser data for ratings
   * @param {Array} ratings - Array of ratings
   * @returns {Promise<Array>} - Ratings with populated user data
   */
  static async populateRatings(ratings) {
    if (!ratings || !Array.isArray(ratings)) return ratings;
    
    return Promise.all(
      ratings.map(async (rating) => {
        let populated = { ...rating };
        
        // Populate fromUser
        if (rating.fromUserId) {
          const fromUser = await UserModel.getById(rating.fromUserId);
          if (fromUser) {
            populated.fromUser = {
              id: fromUser.id,
              name: fromUser.name,
              avatar: fromUser.avatar
            };
          }
        }
        
        // Populate toUser
        if (rating.toUserId) {
          const toUser = await UserModel.getById(rating.toUserId);
          if (toUser) {
            populated.toUser = {
              id: toUser.id,
              name: toUser.name,
              avatar: toUser.avatar
            };
          }
        }
        
        // Populate job
        if (rating.jobId) {
          const job = await JobModel.getById(rating.jobId);
          if (job) {
            populated.job = {
              id: job.id,
              title: job.title
            };
          }
        }
        
        return populated;
      })
    );
  }
}
