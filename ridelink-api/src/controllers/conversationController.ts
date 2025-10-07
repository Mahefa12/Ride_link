import { Request, Response } from 'express';
import { ConversationService } from '../services/conversationService';
import { AuthenticatedRequest, CreateConversationRequest } from '../types';

export class ConversationController {
  static async createConversation(req: Request, res: Response): Promise<void> {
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

      const conversationData: CreateConversationRequest = req.body;

      // Validate required fields
      if (!conversationData.user1Id || !conversationData.user2Id) {
        res.status(400).json({
          success: false,
          error: 'Missing required fields: user1Id, user2Id'
        });
        return;
      }

      // Ensure the authenticated user is one of the participants
      if (conversationData.user1Id !== userId && conversationData.user2Id !== userId) {
        res.status(403).json({
          success: false,
          error: 'You can only create conversations where you are a participant'
        });
        return;
      }

      // Check if conversation already exists between these users
      const existingConversation = await ConversationService.findConversationBetweenUsers(
        conversationData.user1Id,
        conversationData.user2Id
      );

      if (existingConversation) {
        res.json({
          success: true,
          data: existingConversation,
          message: 'Conversation already exists'
        });
        return;
      }

      const conversation = await ConversationService.createConversation(conversationData);
      
      res.status(201).json({
        success: true,
        data: conversation,
        message: 'Conversation created successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create conversation'
      });
    }
  }

  static async getConversationById(req: Request, res: Response): Promise<void> {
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
      const conversationDetails = await ConversationService.getConversationDetails(conversationId, userId);

      if (!conversationDetails) {
        res.status(404).json({
          success: false,
          error: 'Conversation not found'
        });
        return;
      }

      // Verify user is a participant
      const conversation = conversationDetails.conversation;
      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        res.status(403).json({
          success: false,
          error: 'You are not a participant in this conversation'
        });
        return;
      }

      res.json({
        success: true,
        data: conversationDetails
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get conversation'
      });
    }
  }

  static async getMyConversations(req: Request, res: Response): Promise<void> {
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

      const conversations = await ConversationService.getConversationsByUser(userId);

      res.json({
        success: true,
        data: conversations
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get conversations'
      });
    }
  }

  static async deleteConversation(req: Request, res: Response): Promise<void> {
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
      const success = await ConversationService.deleteConversation(conversationId, userId);

      if (!success) {
        res.status(404).json({
          success: false,
          error: 'Conversation not found or you are not a participant'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Conversation deleted successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to delete conversation'
      });
    }
  }

  static async findConversationBetweenUsers(req: Request, res: Response): Promise<void> {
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

      const { otherUserId } = req.params;

      // Ensure the authenticated user is one of the participants
      const conversation = await ConversationService.findConversationBetweenUsers(userId, otherUserId);

      if (!conversation) {
        res.status(404).json({
          success: false,
          error: 'No conversation found between these users'
        });
        return;
      }

      res.json({
        success: true,
        data: conversation
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to find conversation'
      });
    }
  }

  static async getConversationsByRide(req: Request, res: Response): Promise<void> {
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

      const { rideId } = req.params;
      const conversations = await ConversationService.getConversationsByRide(rideId);

      // Filter conversations to only include those where the user is a participant
      const userConversations = conversations.filter(conv => 
        conv.user1Id === userId || conv.user2Id === userId
      );

      res.json({
        success: true,
        data: userConversations
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get conversations for ride'
      });
    }
  }

  static async getTotalUnreadCount(req: Request, res: Response): Promise<void> {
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

      const unreadCount = await ConversationService.getTotalUnreadCount(userId);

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

  static async getConversationsCount(req: Request, res: Response): Promise<void> {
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

      const count = await ConversationService.getActiveConversationsCount(userId);

      res.json({
        success: true,
        data: { count }
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get conversations count'
      });
    }
  }
}