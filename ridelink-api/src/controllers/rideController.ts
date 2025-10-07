import { Request, Response } from 'express';
import { RideService } from '../services/rideService';
import { AuthenticatedRequest, CreateRideRequest, UpdateRideRequest } from '../types';

export class RideController {
  static async createRide(req: Request, res: Response): Promise<void> {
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

      const rideData: CreateRideRequest = {
        ...req.body,
        driverId: userId // Ensure the driver ID matches the authenticated user
      };

      // Validate required fields
      if (!rideData.title || !rideData.originAddress || !rideData.destinationAddress || 
          !rideData.destinationState || !rideData.departureTime || !rideData.availableSeats || 
          !rideData.pricePerSeat) {
        res.status(400).json({
          success: false,
          error: 'Missing required fields: title, originAddress, destinationAddress, destinationState, departureTime, availableSeats, pricePerSeat'
        });
        return;
      }

      const ride = await RideService.createRide(rideData);
      
      res.status(201).json({
        success: true,
        data: ride,
        message: 'Ride created successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create ride'
      });
    }
  }

  static async getRideById(req: Request, res: Response): Promise<void> {
    try {
      const { rideId } = req.params;
      const ride = await RideService.getRideById(rideId);

      if (!ride) {
        res.status(404).json({
          success: false,
          error: 'Ride not found'
        });
        return;
      }

      res.json({
        success: true,
        data: ride
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get ride'
      });
    }
  }

  static async updateRide(req: Request, res: Response): Promise<void> {
    try {
      const { rideId } = req.params;
      const authReq = req as AuthenticatedRequest;
      const userId = authReq.user?.uid;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'User not authenticated'
        });
        return;
      }

      // Check if the ride exists and belongs to the user
      const existingRide = await RideService.getRideById(rideId);
      if (!existingRide) {
        res.status(404).json({
          success: false,
          error: 'Ride not found'
        });
        return;
      }

      if (existingRide.driverId !== userId) {
        res.status(403).json({
          success: false,
          error: 'You can only update your own rides'
        });
        return;
      }

      const updateData: UpdateRideRequest = req.body;
      const ride = await RideService.updateRide(rideId, updateData);

      res.json({
        success: true,
        data: ride,
        message: 'Ride updated successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update ride'
      });
    }
  }

  static async deleteRide(req: Request, res: Response): Promise<void> {
    try {
      const { rideId } = req.params;
      const authReq = req as AuthenticatedRequest;
      const userId = authReq.user?.uid;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'User not authenticated'
        });
        return;
      }

      // Check if the ride exists and belongs to the user
      const existingRide = await RideService.getRideById(rideId);
      if (!existingRide) {
        res.status(404).json({
          success: false,
          error: 'Ride not found'
        });
        return;
      }

      if (existingRide.driverId !== userId) {
        res.status(403).json({
          success: false,
          error: 'You can only delete your own rides'
        });
        return;
      }

      const success = await RideService.deleteRide(rideId);

      if (!success) {
        res.status(500).json({
          success: false,
          error: 'Failed to delete ride'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Ride deleted successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to delete ride'
      });
    }
  }

  static async getMyRides(req: Request, res: Response): Promise<void> {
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

      const { limit = '20' } = req.query;
      const rides = await RideService.getRidesByDriver(userId, parseInt(limit as string));

      res.json({
        success: true,
        data: rides
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get rides'
      });
    }
  }

  static async searchRides(req: Request, res: Response): Promise<void> {
    try {
      const { 
        originState, 
        destinationState, 
        departureDate, 
        limit = '20' 
      } = req.query;

      const departureDateNum = departureDate ? parseInt(departureDate as string) : undefined;
      
      const rides = await RideService.searchRides(
        originState as string,
        destinationState as string,
        departureDateNum,
        parseInt(limit as string)
      );

      res.json({
        success: true,
        data: rides
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to search rides'
      });
    }
  }

  static async getActiveRides(req: Request, res: Response): Promise<void> {
    try {
      const { limit = '50', offset = '0' } = req.query;
      
      const rides = await RideService.getActiveRides(
        parseInt(limit as string),
        parseInt(offset as string)
      );

      const total = await RideService.getActiveRidesCount();

      res.json({
        success: true,
        data: rides,
        pagination: {
          limit: parseInt(limit as string),
          offset: parseInt(offset as string),
          total
        }
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get active rides'
      });
    }
  }

  static async getUpcomingRides(req: Request, res: Response): Promise<void> {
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

      const rides = await RideService.getUpcomingRides(userId);

      res.json({
        success: true,
        data: rides
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get upcoming rides'
      });
    }
  }

  static async getPastRides(req: Request, res: Response): Promise<void> {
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

      const { limit = '20' } = req.query;
      const rides = await RideService.getPastRides(userId, parseInt(limit as string));

      res.json({
        success: true,
        data: rides
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get past rides'
      });
    }
  }
}