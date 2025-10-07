import { Request, Response } from 'express';
import { MessageService } from '../services/messageService';
import { ConversationService } from '../services/conversationService';
import { AuthenticatedRequest, CreateMessageRequest } from '../types';

export class MessageController {
  static async createMessage(req: Request, res: Response): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const userId = authReq.user?.uid;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'User not authenticated'
        });
        return;
      }

      const messageData: CreateMessageRequest = {
        ...req.body,
        senderId: userId // Ensure the sender ID matches the authenticated user
      };

      // Validate required fields
      if (!messageData.conversationId || !messageData.receiverId || !messageData.content) {
        res.status(400).json({
          success: false,
          error: 'Missing required fields: conversationId, receiverId, content'
        });
        return;
      }

      // Verify the conversation exists and user is a participant
      const conversation = await ConversationService.getConversationById(messageData.conversationId);
      if (!conversation) {
        res.status(404).json({
          success: false,
          error: 'Conversation not found'
        });
        return;
      }

      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        res.status(403).json({
          success: false,
          error: 'You are not a participant in this conversation'
        });
        return;
      }

      const message = await MessageService.createMessage(messageData);

      // Update conversation with last message info
      await ConversationService.updateConversationLastMessage(
        messageData.conversationId,
        messageData.content,
        message.timestamp,
        userId
      );

      // Increment unread count for the receiver
      await ConversationService.updateUnreadCount(messageData.conversationId, messageData.receiverId, true);
      
      res.status(201).json({
        success: true,
        data: message,
        message: 'Message sent successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create message'
      });
    }
  }

  static async getMessagesByConversation(req: Request, res: Response): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const userId = authReq.user?.uid;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'User not authenticated'
        });
        return;
      }

      const { conversationId } = req.params;
      const { limit = '50', lastMessageTimestamp } = req.query;

      // Verify the conversation exists and user is a participant
      const conversation = await ConversationService.getConversationById(conversationId);
      if (!conversation) {
        res.status(404).json({
          success: false,
          error: 'Conversation not found'
        });
        return;
      }

      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        res.status(403).json({
          success: false,
          error: 'You are not a participant in this conversation'
        });
        return;
      }

      const lastTimestamp = lastMessageTimestamp ? parseInt(lastMessageTimestamp as string) : undefined;
      const messages = await MessageService.getMessagesByConversation(
        conversationId,
        parseInt(limit as string),
        lastTimestamp
      );

      res.json({
        success: true,
        data: messages
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get messages'
      });
    }
  }

  static async markMessageAsRead(req: Request, res: Response): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const userId = authReq.user?.uid;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'User not authenticated'
        });
        return;
      }

      const { messageId } = req.params;
      const success = await MessageService.markMessageAsRead(messageId, userId);

      if (!success) {
        res.status(404).json({
          success: false,
          error: 'Message not found or you are not the receiver'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Message marked as read'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to mark message as read'
      });
    }
  }

  static async markConversationAsRead(req: Request, res: Response): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const userId = authReq.user?.uid;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'User not authenticated'
        });
        return;
      }

      const { conversationId } = req.params;

      // Verify the conversation exists and user is a participant
      const conversation = await ConversationService.getConversationById(conversationId);
      if (!conversation) {
        res.status(404).json({
          success: false,
          error: 'Conversation not found'
        });
        return;
      }

      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        res.status(403).json({
          success: false,
          error: 'You are not a participant in this conversation'
        });
        return;
      }

      const markedCount = await MessageService.markConversationMessagesAsRead(conversationId, userId);
      
      // Reset unread count for the conversation
      await ConversationService.resetUnreadCount(conversationId);

      res.json({
        success: true,
        data: { markedCount },
        message: `${markedCount} messages marked as read`
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to mark conversation as read'
      });
    }
  }

  static async deleteMessage(req: Request, res: Response): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const userId = authReq.user?.uid;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'User not authenticated'
        });
        return;
      }

      const { messageId } = req.params;
      const success = await MessageService.deleteMessage(messageId, userId);

      if (!success) {
        res.status(404).json({
          success: false,
          error: 'Message not found or you are not the sender'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Message deleted successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to delete message'
      });
    }
  }

  static async getUnreadCount(req: Request, res: Response): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const userId = authReq.user?.uid;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'User not authenticated'
        });
        return;
      }

      const unreadCount = await MessageService.getUnreadMessagesCount(userId);

      res.json({
        success: true,
        data: { unreadCount }
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get unread count'
      });
    }
  }

  static async searchMessages(req: Request, res: Response): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const userId = authReq.user?.uid;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'User not authenticated'
        });
        return;
      }

      const { conversationId } = req.params;
      const { q: searchTerm, limit = '20' } = req.query;

      if (!searchTerm || typeof searchTerm !== 'string') {
        res.status(400).json({
          success: false,
          error: 'Search term is required'
        });
        return;
      }

      // Verify the conversation exists and user is a participant
      const conversation = await ConversationService.getConversationById(conversationId);
      if (!conversation) {
        res.status(404).json({
          success: false,
          error: 'Conversation not found'
        });
        return;
      }

      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        res.status(403).json({
          success: false,
          error: 'You are not a participant in this conversation'
        });
        return;
      }

      const messages = await MessageService.searchMessages(
        conversationId,
        searchTerm,
        parseInt(limit as string)
      );

      res.json({
        success: true,
        data: messages
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to search messages'
      });
    }
  }
}