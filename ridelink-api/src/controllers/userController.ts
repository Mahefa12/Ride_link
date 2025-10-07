import { Request, Response } from 'express';
import { UserService } from '../services/userService';
import { AuthenticatedRequest, CreateUserRequest, UpdateUserRequest } from '../types';

export class UserController {
  static async createUser(req: Request, res: Response): Promise<void> {
    try {
      const userData: CreateUserRequest = req.body;
      
      // Validate required fields
      if (!userData.id || !userData.email) {
        res.status(400).json({
          success: false,
          error: 'User ID and email are required'
        });
        return;
      }

      const user = await UserService.createUser(userData);
      
      res.status(201).json({
        success: true,
        data: user,
        message: 'User created successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create user'
      });
    }
  }

  static async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const user = await UserService.getUserById(userId);

      if (!user) {
        res.status(404).json({
          success: false,
          error: 'User not found'
        });
        return;
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get user'
      });
    }
  }

  static async getCurrentUser(req: Request, res: Response): Promise<void> {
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

      const user = await UserService.getUserById(userId);

      if (!user) {
        res.status(404).json({
          success: false,
          error: 'User not found'
        });
        return;
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get current user'
      });
    }
  }

  static async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const authReq = req as AuthenticatedRequest;
      const currentUserId = authReq.user?.uid;

      // Users can only update their own profile
      if (userId !== currentUserId) {
        res.status(403).json({
          success: false,
          error: 'You can only update your own profile'
        });
        return;
      }

      const updateData: UpdateUserRequest = req.body;
      const user = await UserService.updateUser(userId, updateData);

      if (!user) {
        res.status(404).json({
          success: false,
          error: 'User not found'
        });
        return;
      }

      res.json({
        success: true,
        data: user,
        message: 'User updated successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update user'
      });
    }
  }

  static async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const authReq = req as AuthenticatedRequest;
      const currentUserId = authReq.user?.uid;

      // Users can only delete their own account
      if (userId !== currentUserId) {
        res.status(403).json({
          success: false,
          error: 'You can only delete your own account'
        });
        return;
      }

      const success = await UserService.deleteUser(userId);

      if (!success) {
        res.status(500).json({
          success: false,
          error: 'Failed to delete user'
        });
        return;
      }

      res.json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to delete user'
      });
    }
  }

  static async searchUsers(req: Request, res: Response): Promise<void> {
    try {
      const { q: query, limit = '10' } = req.query;

      if (!query || typeof query !== 'string') {
        res.status(400).json({
          success: false,
          error: 'Search query is required'
        });
        return;
      }

      const users = await UserService.searchUsers(query, parseInt(limit as string));

      res.json({
        success: true,
        data: users
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to search users'
      });
    }
  }

  static async getUserPreferences(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const authReq = req as AuthenticatedRequest;
      const currentUserId = authReq.user?.uid;

      // Users can only get their own preferences
      if (userId !== currentUserId) {
        res.status(403).json({
          success: false,
          error: 'You can only access your own preferences'
        });
        return;
      }

      const preferences = await UserService.getUserPreferences(userId);

      res.json({
        success: true,
        data: preferences
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get user preferences'
      });
    }
  }

  static async updateUserPreferences(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const authReq = req as AuthenticatedRequest;
      const currentUserId = authReq.user?.uid;

      // Users can only update their own preferences
      if (userId !== currentUserId) {
        res.status(403).json({
          success: false,
          error: 'You can only update your own preferences'
        });
        return;
      }

      const preferences = await UserService.updateUserPreferences(userId, req.body);

      res.json({
        success: true,
        data: preferences,
        message: 'Preferences updated successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update preferences'
      });
    }
  }

  static async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const { limit = '50', offset = '0' } = req.query;
      
      const users = await UserService.getAllUsers(
        parseInt(limit as string),
        parseInt(offset as string)
      );

      const total = await UserService.getUsersCount();

      res.json({
        success: true,
        data: users,
        pagination: {
          limit: parseInt(limit as string),
          offset: parseInt(offset as string),
          total
        }
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get users'
      });
    }
  }
}