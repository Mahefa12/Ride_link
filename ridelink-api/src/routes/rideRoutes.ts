import { Router } from 'express';
import { RideController } from '../controllers/rideController';
import { devAuthenticateToken } from '../middleware/devAuth';

const router = Router();

// All ride routes require authentication
router.use(devAuthenticateToken);

// Ride CRUD operations
router.post('/', RideController.createRide);
router.get('/search', RideController.searchRides);
router.get('/active', RideController.getActiveRides);
router.get('/my-rides', RideController.getMyRides);
router.get('/upcoming', RideController.getUpcomingRides);
router.get('/past', RideController.getPastRides);
router.get('/:rideId', RideController.getRideById);
router.put('/:rideId', RideController.updateRide);
router.delete('/:rideId', RideController.deleteRide);

export default router;