import { Router } from 'express';
import { JobController } from '../controllers/jobController.js';
import { authMiddleware, optionalAuthMiddleware } from '../middlewares/auth.js';

const router = Router();

router.post('/', authMiddleware, JobController.createJob);
router.get('/', optionalAuthMiddleware, JobController.getAllJobs);
router.get('/search', optionalAuthMiddleware, JobController.searchJobs);
router.get('/provider/:providerId', optionalAuthMiddleware, JobController.getJobsByProvider);
router.get('/:jobId', optionalAuthMiddleware, JobController.getJob);
router.put('/:jobId', authMiddleware, JobController.updateJob);
router.delete('/:jobId', authMiddleware, JobController.deleteJob);

export default router;
