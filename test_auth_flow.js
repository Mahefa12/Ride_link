const admin = require('firebase-admin');
const axios = require('axios');

// Initialize Firebase Admin SDK
const serviceAccount = require('./ridelink-api/ridelink-72623-firebase-adminsdk-fbsvc-17f76c5a60.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'ridelink-72623'
});

async function testAuthFlow() {
  try {
    console.log('🔥 Testing Firebase Authentication Flow...\n');
    
    // Create a test user
    console.log('1. Creating test user...');
    const testUser = await admin.auth().createUser({
      email: 'test@ridelink.com',
      password: 'testpassword123',
      displayName: 'Test User'
    });
    console.log('✅ Test user created:', testUser.uid);
    
    // Generate a custom token
    console.log('\n2. Generating custom token...');
    const customToken = await admin.auth().createCustomToken(testUser.uid);
    console.log('✅ Custom token generated');
    
    // Simulate getting ID token (in real app, this would be done by Firebase Auth SDK)
    console.log('\n3. Creating ID token for API testing...');
    const additionalClaims = {
      email: testUser.email,
      name: testUser.displayName
    };
    const idToken = await admin.auth().createCustomToken(testUser.uid, additionalClaims);
    
    // Test API calls with the token
    console.log('\n4. Testing API endpoints with Firebase token...');
    
    const apiBaseUrl = 'http://localhost:3000/api';
    const headers = {
      'Authorization': `Bearer ${idToken}`,
      'Content-Type': 'application/json'
    };
    
    // Test conversations endpoint
    try {
      const conversationsResponse = await axios.get(`${apiBaseUrl}/conversations`, { headers });
      console.log('✅ Conversations API:', conversationsResponse.data);
    } catch (error) {
      console.log('❌ Conversations API error:', error.response?.data || error.message);
    }
    
    // Test users endpoint
    try {
      const usersResponse = await axios.get(`${apiBaseUrl}/users/me`, { headers });
      console.log('✅ Users API:', usersResponse.data);
    } catch (error) {
      console.log('❌ Users API error:', error.response?.data || error.message);
    }
    
    // Clean up - delete test user
    console.log('\n5. Cleaning up test user...');
    await admin.auth().deleteUser(testUser.uid);
    console.log('✅ Test user deleted');
    
    console.log('\n🎉 Authentication flow test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    process.exit(0);
  }
}

testAuthFlow();
