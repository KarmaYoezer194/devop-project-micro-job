import { Router } from 'express';
import { PaymentController } from '../controllers/paymentController.js';
import { authMiddleware, optionalAuthMiddleware } from '../middlewares/auth.js';

const router = Router();

router.post('/', authMiddleware, PaymentController.createPayment);
router.get('/:paymentId', optionalAuthMiddleware, PaymentController.getPayment);
router.get('/worker/:workerId', optionalAuthMiddleware, PaymentController.getWorkerPayments);
router.get('/provider/:providerId', optionalAuthMiddleware, PaymentController.getProviderPayments);
router.patch('/:paymentId/status', authMiddleware, PaymentController.updatePaymentStatus);
router.delete('/:paymentId', authMiddleware, PaymentController.deletePayment);

export default router;
