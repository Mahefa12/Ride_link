import { Router } from 'express';
import { MessageController } from '../controllers/messageController';
import { authenticateToken } from '../middleware/auth';
import { devAuthenticateToken } from '../middleware/devAuth';

const router = Router();

// All message routes require authentication
router.use(devAuthenticateToken);

// Create a new message
router.post('/', MessageController.createMessage);

// Get messages by conversation
router.get('/conversation/:conversationId', MessageController.getMessagesByConversation);

// Mark message as read
router.patch('/:messageId/read', MessageController.markMessageAsRead);

// Mark all messages in conversation as read
router.patch('/conversation/:conversationId/read', MessageController.markConversationAsRead);

// Delete message
router.delete('/:messageId', MessageController.deleteMessage);

// Get unread count for user
router.get('/unread/count', MessageController.getUnreadCount);

// Search messages
router.get('/search', MessageController.searchMessages);

export default router;