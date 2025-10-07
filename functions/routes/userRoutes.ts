import { Router } from 'express';
import { UserController } from '../controllers/userController';
import { authenticateToken } from '../middleware/auth';
import { devAuthenticateToken } from '../middleware/devAuth';

const router = Router();

// Public routes (no authentication required)
router.post('/', UserController.createUser);

// Protected routes (authentication required) - using dev auth for testing
router.get('/me', devAuthenticateToken, UserController.getCurrentUser);
router.get('/search', devAuthenticateToken, UserController.searchUsers);
router.get('/all', devAuthenticateToken, UserController.getAllUsers);
router.get('/:userId', devAuthenticateToken, UserController.getUserById);
router.put('/:userId', devAuthenticateToken, UserController.updateUser);
router.delete('/:userId', devAuthenticateToken, UserController.deleteUser);

// User preferences routes
router.get('/:userId/preferences', devAuthenticateToken, UserController.getUserPreferences);
router.put('/:userId/preferences', devAuthenticateToken, UserController.updateUserPreferences);

export default router;