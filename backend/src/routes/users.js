import { Router } from 'express';
import { UserController } from '../controllers/userController.js';
import { authMiddleware, optionalAuthMiddleware } from '../middlewares/auth.js';

const router = Router();

router.get('/', optionalAuthMiddleware, UserController.getAllUsers);
router.get('/search', optionalAuthMiddleware, UserController.searchUsers);
router.get('/role/:role', optionalAuthMiddleware, UserController.getUsersByRole);
router.get('/:userId', optionalAuthMiddleware, UserController.getProfile);
router.get('/:userId/ratings', optionalAuthMiddleware, UserController.getUserRating);
router.put('/:userId', authMiddleware, UserController.updateProfile);

export default router;
