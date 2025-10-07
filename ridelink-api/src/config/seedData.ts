import { getFirestore } from './firebase';
import { User } from '../types';

const db = getFirestore();

// Seed data for development
export const seedMockData = async (): Promise<void> => {
  console.log('Seeding mock data for development...');

  // Create test users
  const testUsers: User[] = [
    {
      id: 'jmbkOLpFWFO9fm8O1BGGM1MSCuw1',
      email: 'john.doe@example.com',
      displayName: 'John Doe',
      phoneNumber: '+1234567890',
      photoUrl: 'https://via.placeholder.com/150',
      isEmailVerified: true,
      createdAt: Date.now() - 86400000, // 1 day ago
      updatedAt: Date.now()
    },
    {
      id: 'other-user-456',
      email: 'jane.smith@example.com',
      displayName: 'Jane Smith',
      phoneNumber: '+1987654321',
      photoUrl: 'https://via.placeholder.com/150',
      isEmailVerified: true,
      createdAt: Date.now() - 172800000, // 2 days ago
      updatedAt: Date.now()
    },
    {
      id: 'test-user-789',
      email: 'mike.johnson@example.com',
      displayName: 'Mike Johnson',
      phoneNumber: '+1555123456',
      photoUrl: 'https://via.placeholder.com/150',
      isEmailVerified: true,
      createdAt: Date.now() - 259200000, // 3 days ago
      updatedAt: Date.now()
    }
  ];

  // Seed users
  for (const user of testUsers) {
    await db.collection('users').doc(user.id).set(user);
  }

  console.log(`Seeded ${testUsers.length} test users`);
};

// Initialize seed data in development mode
export const initializeSeedData = async (): Promise<void> => {
  // Only seed data if we're using mock Firestore
  if (process.env.NODE_ENV === 'development' && 
      (!process.env.FIREBASE_PROJECT_ID || 
       !process.env.FIREBASE_PRIVATE_KEY || 
       process.env.FIREBASE_PRIVATE_KEY.includes('your_private_key_here') ||
       !process.env.FIREBASE_CLIENT_EMAIL)) {
    try {
      await seedMockData();
    } catch (error) {
      console.error('Error seeding mock data:', error);
    }
  } else {
    console.log('Using real Firebase - skipping seed data initialization');
  }
};