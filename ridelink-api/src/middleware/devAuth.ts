import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';

// Development authentication bypass
export const devAuthenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({
        success: false,
        error: 'Access token required'
      });
      return;
    }

    // In development mode, create a mock user from any token
    console.log('Development mode: Bypassing Firebase token verification');
    
    // Create a mock authenticated user for development
    (req as AuthenticatedRequest).user = {
      uid: 'jmbkOLpFWFO9fm8O1BGGM1MSCuw1', // Use the existing seeded user ID
      email: 'john.doe@example.com'
    };

    next();
  } catch (error) {
    console.error('Development authentication error:', error);
    res.status(403).json({
      success: false,
      error: 'Invalid or expired token'
    });
  }
};

export const devOptionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      // Create a mock authenticated user for development
      (req as AuthenticatedRequest).user = {
        uid: 'jmbkOLpFWFO9fm8O1BGGM1MSCuw1', // Use the existing seeded user ID
        email: 'john.doe@example.com'
      };
    }

    next();
  } catch (error) {
    // Continue without authentication for optional auth
    next();
  }
};