import { PaymentModel } from '../models/Payment.js';
import { JobModel } from '../models/Job.js';
import { AppError } from '../middlewares/errorHandler.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Payment controller
 */
export class PaymentController {
  /**
   * Create payment
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async createPayment(req, res) {
    try {
      const providerId = req.user?.userId;
      const { jobId, jobTitle, amount, workerId } = req.body;

      if (!providerId) {
        throw new AppError(401, 'Authentication required');
      }

      if (!jobId || !jobTitle || !amount || !workerId) {
        throw new AppError(400, 'Missing required fields');
      }

      const payment = await PaymentModel.create({
        id: uuidv4(),
        jobId,
        jobTitle,
        amount,
        status: 'pending',
        workerId,
        providerId
      });

      res.status(201).json({
        success: true,
        data: payment
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to create payment' });
      }
    }
  }

  /**
   * Get payment by ID
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getPayment(req, res) {
    try {
      const { paymentId } = req.params;

      if (!paymentId) {
        throw new AppError(400, 'Payment ID required');
      }

      const payment = await PaymentModel.getById(paymentId);
      if (!payment) {
        throw new AppError(404, 'Payment not found');
      }

      res.json({
        success: true,
        data: payment
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch payment' });
      }
    }
  }

  /**
   * Get worker payments
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getWorkerPayments(req, res) {
    try {
      const { workerId } = req.params;

      if (!workerId) {
        throw new AppError(400, 'Worker ID required');
      }

      const payments = await PaymentModel.getByWorkerId(workerId);

      res.json({
        success: true,
        data: payments
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch payments' });
      }
    }
  }

  /**
   * Get provider payments
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getProviderPayments(req, res) {
    try {
      const { providerId } = req.params;

      if (!providerId) {
        throw new AppError(400, 'Provider ID required');
      }

      const payments = await PaymentModel.getByProviderId(providerId);

      res.json({
        success: true,
        data: payments
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch payments' });
      }
    }
  }

  /**
   * Update payment status
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async updatePaymentStatus(req, res) {
    try {
      const { paymentId } = req.params;
      const { status } = req.body;

      if (!paymentId) {
        throw new AppError(400, 'Payment ID required');
      }

      if (!['pending', 'completed'].includes(status)) {
        throw new AppError(400, 'Invalid status');
      }

      const payment = await PaymentModel.getById(paymentId);
      if (!payment) {
        throw new AppError(404, 'Payment not found');
      }

      // Only provider or admin can update payment status
      if (req.user?.userId !== payment.providerId && req.user?.role !== 'admin') {
        throw new AppError(403, 'Cannot update this payment');
      }

      const updatedPayment = await PaymentModel.update(paymentId, {
        status,
        paidAt: status === 'completed' ? new Date() : undefined
      });

      // If payment is completed, update job status to completed
      if (status === 'completed') {
        await JobModel.update(payment.jobId, {
          status: 'completed'
        });
      }

      res.json({
        success: true,
        data: updatedPayment
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to update payment' });
      }
    }
  }

  /**
   * Delete payment
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async deletePayment(req, res) {
    try {
      const { paymentId } = req.params;

      if (!paymentId) {
        throw new AppError(400, 'Payment ID required');
      }

      const payment = await PaymentModel.getById(paymentId);
      if (!payment) {
        throw new AppError(404, 'Payment not found');
      }

      // Only provider or admin can delete payment
      if (req.user?.userId !== payment.providerId && req.user?.role !== 'admin') {
        throw new AppError(403, 'Cannot delete this payment');
      }

      await PaymentModel.delete(paymentId);

      res.json({
        success: true,
        message: 'Payment deleted successfully'
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to delete payment' });
      }
    }
  }
}
