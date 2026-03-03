import { ReportModel } from '../models/Report.js';
import { AppError } from '../middlewares/errorHandler.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Report controller
 */
export class ReportController {
  /**
   * Create report
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async createReport(req, res) {
    try {
      const reportedBy = req.user?.userId;
      const { type, targetId, targetType, reason } = req.body;

      if (!reportedBy) {
        throw new AppError(401, 'Authentication required');
      }

      if (!type || !targetId || !targetType || !reason) {
        throw new AppError(400, 'Missing required fields');
      }

      if (!['job', 'user'].includes(targetType)) {
        throw new AppError(400, 'Invalid target type');
      }

      const report = await ReportModel.create({
        id: uuidv4(),
        type,
        reportedBy,
        targetId,
        targetType,
        reason,
        status: 'pending'
      });

      res.status(201).json({
        success: true,
        data: report
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to create report' });
      }
    }
  }

  /**
   * Get report by ID
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getReport(req, res) {
    try {
      const { reportId } = req.params;

      if (!reportId) {
        throw new AppError(400, 'Report ID required');
      }

      const report = await ReportModel.getById(reportId);
      if (!report) {
        throw new AppError(404, 'Report not found');
      }

      res.json({
        success: true,
        data: report
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch report' });
      }
    }
  }

  /**
   * Get all reports (admin only)
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getAllReports(req, res) {
    try {
      // Only admin can view all reports
      if (req.user?.role !== 'admin') {
        throw new AppError(403, 'Only admins can view all reports');
      }

      const { status } = req.query;

      const reports = await ReportModel.getAll({
        status: status ? String(status) : undefined
      });

      res.json({
        success: true,
        data: reports
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch reports' });
      }
    }
  }

  /**
   * Update report status (admin only)
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async updateReportStatus(req, res) {
    try {
      const { reportId } = req.params;
      const { status } = req.body;

      // Only admin can update report status
      if (req.user?.role !== 'admin') {
        throw new AppError(403, 'Only admins can update reports');
      }

      if (!reportId) {
        throw new AppError(400, 'Report ID required');
      }

      if (!['pending', 'resolved', 'dismissed'].includes(status)) {
        throw new AppError(400, 'Invalid status');
      }

      const report = await ReportModel.getById(reportId);
      if (!report) {
        throw new AppError(404, 'Report not found');
      }

      const updatedReport = await ReportModel.update(reportId, {
        status
      });

      res.json({
        success: true,
        data: updatedReport
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to update report' });
      }
    }
  }

  /**
   * Delete report (admin only)
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async deleteReport(req, res) {
    try {
      const { reportId } = req.params;

      // Only admin can delete reports
      if (req.user?.role !== 'admin') {
        throw new AppError(403, 'Only admins can delete reports');
      }

      if (!reportId) {
        throw new AppError(400, 'Report ID required');
      }

      const report = await ReportModel.getById(reportId);
      if (!report) {
        throw new AppError(404, 'Report not found');
      }

      await ReportModel.delete(reportId);

      res.json({
        success: true,
        message: 'Report deleted successfully'
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to delete report' });
      }
    }
  }
}
