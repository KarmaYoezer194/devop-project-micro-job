import mongoose from 'mongoose';

/**
 * Report schema for MongoDB
 */
const reportSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: () => new mongoose.Types.ObjectId().toString()
  },
  id: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    required: true
  },
  reportedBy: {
    type: String,
    required: true
  },
  targetId: {
    type: String,
    required: true
  },
  targetType: {
    type: String,
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'resolved', 'rejected'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const Report = mongoose.model('Report', reportSchema);

/**
 * Report model for database operations
 */
export class ReportModel {
  /**
   * Create a new report
   * @param {{id: string, type: string, reportedBy: string, targetId: string, targetType: string, reason: string, status: string}} report
   * @returns {Promise<import('../types/index.js').Report>}
   */
  static async create(report) {
    try {
      const newReport = new Report({
        id: report.id,
        type: report.type,
        reportedBy: report.reportedBy,
        targetId: report.targetId,
        targetType: report.targetType,
        reason: report.reason,
        status: report.status
      });
      await newReport.save();
      return this.formatReport(newReport);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get report by ID
   * @param {string} id
   * @returns {Promise<import('../types/index.js').Report | null>}
   */
  static async getById(id) {
    try {
      const report = await Report.findOne({ id });
      if (!report) return null;
      return this.formatReport(report);
    } catch (error) {
      return null;
    }
  }

  /**
   * Get all reports with optional filters
   * @param {{status?: string}} [filters]
   * @returns {Promise<import('../types/index.js').Report[]>}
   */
  static async getAll(filters) {
    try {
      const query = {};
      if (filters?.status) query.status = filters.status;

      const reports = await Report.find(query).sort({ createdAt: -1 });
      return reports.map(report => this.formatReport(report));
    } catch (error) {
      return [];
    }
  }

  /**
   * Get reports by status
   * @param {string} status
   * @returns {Promise<import('../types/index.js').Report[]>}
   */
  static async getByStatus(status) {
    try {
      const reports = await Report.find({ status }).sort({ createdAt: -1 });
      return reports.map(report => this.formatReport(report));
    } catch (error) {
      return [];
    }
  }

  /**
   * Get reports by target ID
   * @param {string} targetId
   * @returns {Promise<import('../types/index.js').Report[]>}
   */
  static async getByTargetId(targetId) {
    try {
      const reports = await Report.find({ targetId }).sort({ createdAt: -1 });
      return reports.map(report => this.formatReport(report));
    } catch (error) {
      return [];
    }
  }

  /**
   * Update report
   * @param {string} id
   * @param {Partial<import('../types/index.js').Report>} updates
   * @returns {Promise<import('../types/index.js').Report>}
   */
  static async update(id, updates) {
    try {
      const updateData = {
        ...updates,
        updatedAt: new Date()
      };

      const report = await Report.findOneAndUpdate(
        { id },
        updateData,
        { new: true }
      );

      if (!report) throw new Error('Report not found');
      return this.formatReport(report);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete report
   * @param {string} id
   * @returns {Promise<void>}
   */
  static async delete(id) {
    try {
      await Report.deleteOne({ id });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Format report data from database
   * @private
   */
  static formatReport(data) {
    return {
      id: data.id,
      type: data.type,
      reportedBy: data.reportedBy,
      targetId: data.targetId,
      targetType: data.targetType,
      reason: data.reason,
      status: data.status,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt
    };
  }
}
