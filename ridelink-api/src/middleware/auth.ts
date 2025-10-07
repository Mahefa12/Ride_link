import { Request, Response, NextFunction } from 'express';
import { getAuth } from '../config/firebase';
import { AuthenticatedRequest } from '../types';

export const authenticateToken = async (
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

    // Verify Firebase ID token
    const decodedToken = await getAuth().verifyIdToken(token);
    
    // Add user info to request
    (req as AuthenticatedRequest).user = {
      uid: decodedToken.uid,
      email: decodedToken.email
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(403).json({
      success: false,
      error: 'Invalid or expired token'
    });
  }
};

export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decodedToken = await getAuth().verifyIdToken(token);
      (req as AuthenticatedRequest).user = {
        uid: decodedToken.uid,
        email: decodedToken.email
      };
    }

    next();
  } catch (error) {
    // Continue without authentication for optional auth
    next();
  }
};