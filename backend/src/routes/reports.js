import { Router } from 'express';
import { ReportController } from '../controllers/reportController.js';
import { authMiddleware, roleMiddleware } from '../middlewares/auth.js';

const router = Router();

router.post('/', authMiddleware, ReportController.createReport);
router.get('/', authMiddleware, roleMiddleware('admin'), ReportController.getAllReports);
router.get('/:reportId', authMiddleware, roleMiddleware('admin'), ReportController.getReport);
router.patch('/:reportId/status', authMiddleware, roleMiddleware('admin'), ReportController.updateReportStatus);
router.delete('/:reportId', authMiddleware, roleMiddleware('admin'), ReportController.deleteReport);

export default router;
