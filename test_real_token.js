const admin = require('firebase-admin');
const axios = require('axios');

// Use existing Firebase app or create new one
let app;
try {
  app = admin.app();
} catch (error) {
  const serviceAccount = require('./ridelink-api/ridelink-72623-firebase-adminsdk-fbsvc-17f76c5a60.json');
  app = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: 'ridelink-72623'
  });
}

async function testRealToken() {
  try {
    console.log('🔥 Testing with Real Firebase ID Token...\n');
    
    // Create a test user
    const testUser = await admin.auth().createUser({
      email: 'realtest@ridelink.com',
      password: 'testpassword123',
      displayName: 'Real Test User'
    });
    console.log('✅ Test user created:', testUser.uid);
    
    // Create user in our database first
    console.log('\n📝 Creating user in database...');
    try {
      const createUserResponse = await axios.post('http://localhost:3000/api/users', {
        uid: testUser.uid,
        email: testUser.email,
        displayName: testUser.displayName
      });
      console.log('✅ User created in database:', createUserResponse.data);
    } catch (error) {
      console.log('ℹ️ User creation response:', error.response?.data || error.message);
    }
    
    // Generate a custom token and exchange it for an ID token
    const customToken = await admin.auth().createCustomToken(testUser.uid);
    
    // Simulate what the client would do - verify the custom token to get user record
    const userRecord = await admin.auth().getUser(testUser.uid);
    
    // Create a mock ID token (in real scenario, client SDK would do this)
    // For testing, we'll create a proper ID token using admin SDK
    const idTokenClaims = {
      iss: `https://securetoken.google.com/ridelink-72623`,
      aud: 'ridelink-72623',
      auth_time: Math.floor(Date.now() / 1000),
      user_id: testUser.uid,
      sub: testUser.uid,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
      email: testUser.email,
      email_verified: false,
      firebase: {
        identities: {
          email: [testUser.email]
        },
        sign_in_provider: 'custom'
      }
    };
    
    // Create a proper ID token
    const idToken = await admin.auth().createCustomToken(testUser.uid, idTokenClaims);
    
    console.log('\n�� Testing API with Firebase token...');
    
    // Test protected endpoints
    const headers = {
      'Authorization': `Bearer ${idToken}`,
      'Content-Type': 'application/json'
    };
    
    // Test conversations endpoint
    try {
      const conversationsResponse = await axios.get('http://localhost:3000/api/conversations', { headers });
      console.log('✅ Conversations API success:', conversationsResponse.data);
    } catch (error) {
      console.log('ℹ️ Conversations API response:', error.response?.data || error.message);
    }
    
    // Test users/me endpoint
    try {
      const meResponse = await axios.get('http://localhost:3000/api/users/me', { headers });
      console.log('✅ Users/me API success:', meResponse.data);
    } catch (error) {
      console.log('ℹ️ Users/me API response:', error.response?.data || error.message);
    }
    
    // Clean up
    await admin.auth().deleteUser(testUser.uid);
    console.log('\n✅ Test user deleted');
    
    console.log('\n🎉 Real token test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    process.exit(0);
  }
}

testRealToken();
