import mongoose from 'mongoose';

/**
 * Job schema for MongoDB
 */
const jobSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: () => new mongoose.Types.ObjectId().toString()
  },
  id: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  payment: {
    type: Number,
    required: true
  },
  deadline: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['open', 'in-progress', 'completed', 'cancelled'],
    default: 'open'
  },
  providerId: {
    type: String,
    required: true
  },
  providerName: String,
  providerRating: Number,
  workerId: String,
  workerName: String,
  category: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  image: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const Job = mongoose.model('Job', jobSchema);

/**
 * Job model for database operations
 */
export class JobModel {
  /**
   * Create a new job
   * @param {{id: string, title: string, description: string, payment: number, deadline: string, status: string, providerId: string, providerName: string, providerRating?: number, workerId?: string, workerName?: string, category: string, location: string, image?: string}} job
   * @returns {Promise<import('../types/index.js').Job>}
   */
  static async create(job) {
    try {
      const newJob = new Job({
        id: job.id,
        title: job.title,
        description: job.description,
        payment: job.payment,
        deadline: new Date(job.deadline),
        status: job.status,
        providerId: job.providerId,
        providerName: job.providerName,
        providerRating: job.providerRating,
        workerId: job.workerId,
        workerName: job.workerName,
        category: job.category,
        location: job.location,
        image: job.image
      });
      await newJob.save();
      return this.formatJob(newJob);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get job by ID
   * @param {string} id
   * @returns {Promise<import('../types/index.js').Job | null>}
   */
  static async getById(id) {
    try {
      const job = await Job.findOne({ id });
      if (!job) return null;
      return this.formatJob(job);
    } catch (error) {
      return null;
    }
  }

  /**
   * Get all jobs with filters
   * @param {{status?: string, category?: string, location?: string}} [filters]
   * @returns {Promise<import('../types/index.js').Job[]>}
   */
  static async getAll(filters) {
    try {
      const query = {};
      if (filters?.status) query.status = filters.status;
      if (filters?.category) query.category = filters.category;
      if (filters?.location) query.location = { $regex: filters.location, $options: 'i' };

      const jobs = await Job.find(query).sort({ createdAt: -1 });
      return jobs.map(job => this.formatJob(job));
    } catch (error) {
      return [];
    }
  }

  /**
   * Get jobs by provider ID
   * @param {string} providerId
   * @returns {Promise<import('../types/index.js').Job[]>}
   */
  static async getByProviderId(providerId) {
    try {
      const jobs = await Job.find({ providerId }).sort({ createdAt: -1 });
      return jobs.map(job => this.formatJob(job));
    } catch (error) {
      return [];
    }
  }

  /**
   * Get jobs by worker ID
   * @param {string} workerId
   * @returns {Promise<import('../types/index.js').Job[]>}
   */
  static async getByWorkerId(workerId) {
    try {
      const jobs = await Job.find({ workerId }).sort({ createdAt: -1 });
      return jobs.map(job => this.formatJob(job));
    } catch (error) {
      return [];
    }
  }

  /**
   * Update job
   * @param {string} id
   * @param {Partial<import('../types/index.js').Job>} updates
   * @returns {Promise<import('../types/index.js').Job>}
   */
  static async update(id, updates) {
    try {
      const updateData = {
        ...updates,
        updatedAt: new Date()
      };

      const job = await Job.findOneAndUpdate(
        { id },
        updateData,
        { new: true }
      );

      if (!job) throw new Error('Job not found');
      return this.formatJob(job);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete job
   * @param {string} id
   * @returns {Promise<void>}
   */
  static async delete(id) {
    try {
      await Job.deleteOne({ id });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Search jobs
   * @param {string} query
   * @returns {Promise<import('../types/index.js').Job[]>}
   */
  static async search(query) {
    try {
      const jobs = await Job.find({
        $or: [
          { title: { $regex: query, $options: 'i' } },
          { description: { $regex: query, $options: 'i' } },
          { category: { $regex: query, $options: 'i' } }
        ]
      }).sort({ createdAt: -1 });
      return jobs.map(job => this.formatJob(job));
    } catch (error) {
      return [];
    }
  }

  /**
   * Format job data from database
   * @private
   */
  static formatJob(data) {
    return {
      id: data.id,
      title: data.title,
      description: data.description,
      payment: data.payment,
      deadline: data.deadline,
      status: data.status,
      providerId: data.providerId,
      providerName: data.providerName,
      providerRating: data.providerRating,
      workerId: data.workerId,
      workerName: data.workerName,
      category: data.category,
      location: data.location,
      image: data.image,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt
    };
  }
}
