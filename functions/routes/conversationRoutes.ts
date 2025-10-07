import { Router } from 'express';
import { ConversationController } from '../controllers/conversationController';
import { authenticateToken } from '../middleware/auth';
import { devAuthenticateToken } from '../middleware/devAuth';

const router = Router();

// Apply authentication middleware to all routes
router.use(devAuthenticateToken);

// Create a new conversation
router.post('/', ConversationController.createConversation);

// Get my conversations
router.get('/', ConversationController.getMyConversations);

// Get conversation by ID
router.get('/:conversationId', ConversationController.getConversationById);

// Delete conversation
router.delete('/:conversationId', ConversationController.deleteConversation);

// Find conversation between two users
router.get('/between/:otherUserId', ConversationController.findConversationBetweenUsers);

// Get conversations by ride
router.get('/ride/:rideId', ConversationController.getConversationsByRide);

// Get total unread count
router.get('/unread/count', ConversationController.getTotalUnreadCount);

// Get conversations count
router.get('/count/active', ConversationController.getConversationsCount);

export default router;