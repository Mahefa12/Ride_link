import { getFirestore } from '../config/firebase';
import { Ride, CreateRideRequest, UpdateRideRequest } from '../types';

const db = getFirestore();
const RIDES_COLLECTION = 'rides';

export class RideService {
  static async createRide(rideData: CreateRideRequest): Promise<Ride> {
    const timestamp = Date.now();
    const rideId = db.collection(RIDES_COLLECTION).doc().id;
    
    const ride: Ride = {
      id: rideId,
      ...rideData,
      vehicleType: rideData.vehicleType || 'Car',
      petsAllowed: rideData.petsAllowed || false,
      smokingAllowed: rideData.smokingAllowed || false,
      recurringDays: rideData.recurringDays || '',
      isActive: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    await db.collection(RIDES_COLLECTION).doc(rideId).set(ride);
    return ride;
  }

  static async getRideById(rideId: string): Promise<Ride | null> {
    const doc = await db.collection(RIDES_COLLECTION).doc(rideId).get();
    
    if (!doc.exists) {
      return null;
    }

    return doc.data() as Ride;
  }

  static async updateRide(rideId: string, updateData: UpdateRideRequest): Promise<Ride | null> {
    const rideRef = db.collection(RIDES_COLLECTION).doc(rideId);
    const rideDoc = await rideRef.get();

    if (!rideDoc.exists) {
      return null;
    }

    const updatedData = {
      ...updateData,
      updatedAt: Date.now(),
    };

    await rideRef.update(updatedData);
    
    const updatedDoc = await rideRef.get();
    return updatedDoc.data() as Ride;
  }

  static async deleteRide(rideId: string): Promise<boolean> {
    try {
      await db.collection(RIDES_COLLECTION).doc(rideId).delete();
      return true;
    } catch (error) {
      return false;
    }
  }

  static async getRidesByDriver(driverId: string, limit: number = 20): Promise<Ride[]> {
    const snapshot = await db.collection(RIDES_COLLECTION)
      .where('driverId', '==', driverId)
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();

    return snapshot.docs.map((doc: any) => doc.data() as Ride);
  }

  static async searchRides(
    originState?: string,
    destinationState?: string,
    departureDate?: number,
    limit: number = 20
  ): Promise<Ride[]> {
    let query = db.collection(RIDES_COLLECTION)
      .where('isActive', '==', true);

    if (destinationState) {
      query = query.where('destinationState', '==', destinationState);
    }

    // For date filtering, we'll get all active rides and filter in memory
    // In production, you might want to create composite indexes for better performance
    const snapshot = await query
      .orderBy('departureTime', 'asc')
      .limit(limit * 2) // Get more to account for filtering
      .get();

    let rides = snapshot.docs.map((doc: any) => doc.data() as Ride);

    // Filter by departure date if provided (same day)
    if (departureDate) {
      const targetDate = new Date(departureDate);
      const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate()).getTime();
      const endOfDay = startOfDay + 24 * 60 * 60 * 1000 - 1;

      rides = rides.filter(ride => 
        ride.departureTime >= startOfDay && ride.departureTime <= endOfDay
      );
    }

    return rides.slice(0, limit);
  }

  static async getActiveRides(limit: number = 50, offset: number = 0): Promise<Ride[]> {
    const snapshot = await db.collection(RIDES_COLLECTION)
      .where('isActive', '==', true)
      .orderBy('departureTime', 'asc')
      .limit(limit)
      .offset(offset)
      .get();

    return snapshot.docs.map((doc: any) => doc.data() as Ride);
  }

  static async getUpcomingRides(driverId: string): Promise<Ride[]> {
    const now = Date.now();
    
    const snapshot = await db.collection(RIDES_COLLECTION)
      .where('driverId', '==', driverId)
      .where('isActive', '==', true)
      .where('departureTime', '>', now)
      .orderBy('departureTime', 'asc')
      .get();

    return snapshot.docs.map((doc: any) => doc.data() as Ride);
  }

  static async getPastRides(driverId: string, limit: number = 20): Promise<Ride[]> {
    const now = Date.now();
    
    const snapshot = await db.collection(RIDES_COLLECTION)
      .where('driverId', '==', driverId)
      .where('departureTime', '<', now)
      .orderBy('departureTime', 'desc')
      .limit(limit)
      .get();

    return snapshot.docs.map((doc: any) => doc.data() as Ride);
  }

  static async getRidesCount(): Promise<number> {
    const snapshot = await db.collection(RIDES_COLLECTION).get();
    return snapshot.size;
  }

  static async getActiveRidesCount(): Promise<number> {
    const snapshot = await db.collection(RIDES_COLLECTION)
      .where('isActive', '==', true)
      .get();
    return snapshot.size;
  }
}