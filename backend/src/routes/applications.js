import { Router } from 'express';
import { ApplicationController } from '../controllers/applicationController.js';
import { authMiddleware, optionalAuthMiddleware } from '../middlewares/auth.js';

const router = Router();

router.post('/', authMiddleware, ApplicationController.applyJob);
router.get('/:applicationId', optionalAuthMiddleware, ApplicationController.getApplication);
router.get('/job/:jobId', optionalAuthMiddleware, ApplicationController.getJobApplications);
router.get('/worker/:workerId', optionalAuthMiddleware, ApplicationController.getWorkerApplications);
router.patch('/:applicationId/status', authMiddleware, ApplicationController.updateApplicationStatus);
router.delete('/:applicationId', authMiddleware, ApplicationController.deleteApplication);

export default router;
