import { getFirestore } from '../config/firebase';
import { User, CreateUserRequest, UpdateUserRequest, UserPreferences } from '../types';

const db = getFirestore();
const USERS_COLLECTION = 'users';
const USER_PREFERENCES_COLLECTION = 'userPreferences';

export class UserService {
  static async createUser(userData: CreateUserRequest): Promise<User> {
    try {
      console.log('Creating user with data:', userData);
      const timestamp = Date.now();
      const user: User = {
        ...userData,
        isEmailVerified: userData.isEmailVerified || false,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      console.log('Saving user to Firestore:', user);
      await db.collection(USERS_COLLECTION).doc(user.id).set(user);
      console.log('User created successfully:', user.id);
      return user;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  static async getUserById(userId: string): Promise<User | null> {
    const doc = await db.collection(USERS_COLLECTION).doc(userId).get();
    
    if (!doc.exists) {
      return null;
    }

    return doc.data() as User;
  }

  static async updateUser(userId: string, updateData: UpdateUserRequest): Promise<User | null> {
    const userRef = db.collection(USERS_COLLECTION).doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return null;
    }

    const updatedData = {
      ...updateData,
      updatedAt: Date.now(),
    };

    await userRef.update(updatedData);
    
    const updatedDoc = await userRef.get();
    return updatedDoc.data() as User;
  }

  static async deleteUser(userId: string): Promise<boolean> {
    try {
      await db.collection(USERS_COLLECTION).doc(userId).delete();
      // Also delete user preferences
      await db.collection(USER_PREFERENCES_COLLECTION).doc(userId).delete();
      return true;
    } catch (error) {
      return false;
    }
  }

  static async searchUsers(query: string, limit: number = 10): Promise<User[]> {
    const usersRef = db.collection(USERS_COLLECTION);
    
    // Search by display name (case-insensitive)
    const snapshot = await usersRef
      .where('displayName', '>=', query)
      .where('displayName', '<=', query + '\uf8ff')
      .limit(limit)
      .get();

    return snapshot.docs.map((doc: any) => doc.data() as User);
  }

  static async getUserPreferences(userId: string): Promise<UserPreferences | null> {
    const doc = await db.collection(USER_PREFERENCES_COLLECTION).doc(userId).get();
    
    if (!doc.exists) {
      // Return default preferences
      return {
        notificationsEnabled: true,
        darkModeEnabled: false,
        locationSharingEnabled: true,
        autoAcceptRides: false,
      };
    }

    return doc.data() as UserPreferences;
  }

  static async updateUserPreferences(
    userId: string, 
    preferences: Partial<UserPreferences>
  ): Promise<UserPreferences> {
    const preferencesRef = db.collection(USER_PREFERENCES_COLLECTION).doc(userId);
    
    // Get current preferences or create default ones
    const currentDoc = await preferencesRef.get();
    const currentPreferences: UserPreferences = currentDoc.exists 
      ? currentDoc.data() as UserPreferences
      : {
          notificationsEnabled: true,
          darkModeEnabled: false,
          locationSharingEnabled: true,
          autoAcceptRides: false,
        };

    const updatedPreferences = {
      ...currentPreferences,
      ...preferences,
    };

    await preferencesRef.set(updatedPreferences);
    return updatedPreferences;
  }

  static async getAllUsers(limit: number = 50, offset: number = 0): Promise<User[]> {
    const snapshot = await db.collection(USERS_COLLECTION)
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .offset(offset)
      .get();

    return snapshot.docs.map((doc: any) => doc.data() as User);
  }

  static async getUsersCount(): Promise<number> {
    const snapshot = await db.collection(USERS_COLLECTION).get();
    return snapshot.size;
  }
}