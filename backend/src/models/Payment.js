import mongoose from 'mongoose';

/**
 * Payment schema for MongoDB
 */
const paymentSchema = new mongoose.Schema({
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
  amount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  paidAt: Date,
  workerId: {
    type: String,
    required: true
  },
  providerId: {
    type: String,
    required: true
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

const Payment = mongoose.model('Payment', paymentSchema);

/**
 * Payment model for database operations
 */
export class PaymentModel {
  /**
   * Create a new payment
   * @param {{id: string, jobId: string, jobTitle: string, amount: number, status: string, paidAt?: Date, workerId: string, providerId: string}} payment
   * @returns {Promise<import('../types/index.js').Payment>}
   */
  static async create(payment) {
    try {
      const newPayment = new Payment({
        id: payment.id,
        jobId: payment.jobId,
        jobTitle: payment.jobTitle,
        amount: payment.amount,
        status: payment.status,
        paidAt: payment.paidAt,
        workerId: payment.workerId,
        providerId: payment.providerId
      });
      await newPayment.save();
      return this.formatPayment(newPayment);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get payment by ID
   * @param {string} id
   * @returns {Promise<import('../types/index.js').Payment | null>}
   */
  static async getById(id) {
    try {
      const payment = await Payment.findOne({ id });
      if (!payment) return null;
      return this.formatPayment(payment);
    } catch (error) {
      return null;
    }
  }

  /**
   * Get payment by job ID
   * @param {string} jobId
   * @returns {Promise<import('../types/index.js').Payment | null>}
   */
  static async getByJobId(jobId) {
    try {
      const payment = await Payment.findOne({ jobId });
      if (!payment) return null;
      return this.formatPayment(payment);
    } catch (error) {
      return null;
    }
  }

  /**
   * Get payments by worker ID
   * @param {string} workerId
   * @returns {Promise<import('../types/index.js').Payment[]>}
   */
  static async getByWorkerId(workerId) {
    try {
      const payments = await Payment.find({ workerId }).sort({ createdAt: -1 });
      return payments.map(payment => this.formatPayment(payment));
    } catch (error) {
      return [];
    }
  }

  /**
   * Get payments by provider ID
   * @param {string} providerId
   * @returns {Promise<import('../types/index.js').Payment[]>}
   */
  static async getByProviderId(providerId) {
    try {
      const payments = await Payment.find({ providerId }).sort({ createdAt: -1 });
      return payments.map(payment => this.formatPayment(payment));
    } catch (error) {
      return [];
    }
  }

  /**
   * Get payments by status
   * @param {string} status
   * @returns {Promise<import('../types/index.js').Payment[]>}
   */
  static async getByStatus(status) {
    try {
      const payments = await Payment.find({ status }).sort({ createdAt: -1 });
      return payments.map(payment => this.formatPayment(payment));
    } catch (error) {
      return [];
    }
  }

  /**
   * Update payment
   * @param {string} id
   * @param {Partial<import('../types/index.js').Payment>} updates
   * @returns {Promise<import('../types/index.js').Payment>}
   */
  static async update(id, updates) {
    try {
      const updateData = {
        ...updates,
        updatedAt: new Date()
      };

      const payment = await Payment.findOneAndUpdate(
        { id },
        updateData,
        { new: true }
      );

      if (!payment) throw new Error('Payment not found');
      return this.formatPayment(payment);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete payment
   * @param {string} id
   * @returns {Promise<void>}
   */
  static async delete(id) {
    try {
      await Payment.deleteOne({ id });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Format payment data from database
   * @private
   */
  static formatPayment(data) {
    return {
      id: data.id,
      jobId: data.jobId,
      jobTitle: data.jobTitle,
      amount: data.amount,
      status: data.status,
      paidAt: data.paidAt,
      workerId: data.workerId,
      providerId: data.providerId,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt
    };
  }
}
