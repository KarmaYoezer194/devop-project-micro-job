import { Router } from 'express';
import { RatingController } from '../controllers/ratingController.js';
import { authMiddleware, optionalAuthMiddleware } from '../middlewares/auth.js';

const router = Router();

router.post('/', authMiddleware, RatingController.createRating);
router.get('/user/:userId', optionalAuthMiddleware, RatingController.getUserRatings);
router.get('/job/:jobId', optionalAuthMiddleware, RatingController.getJobRatings);
router.delete('/:ratingId', authMiddleware, RatingController.deleteRating);

export default router;
