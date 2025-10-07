const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Manually load environment variables from .env file
const envPath = path.join(__dirname, 'ridelink-api', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const envLines = envContent.split('\n');

envLines.forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && valueParts.length > 0) {
    const value = valueParts.join('=').replace(/^"(.*)"$/, '$1');
    process.env[key] = value;
  }
});

async function testFirebaseInit() {
  try {
    console.log('🔥 Testing Firebase Admin SDK initialization...');
    
    const serviceAccount = {
      projectId: process.env.FIREBASE_PROJECT_ID,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL
    };
    
    console.log('Project ID:', serviceAccount.projectId);
    console.log('Client Email:', serviceAccount.clientEmail);
    console.log('Private Key Length:', serviceAccount.privateKey?.length || 0);
    
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.projectId
      });
    }
    
    console.log('✅ Firebase Admin SDK initialized successfully');
    
    // Test creating a custom token for the existing user
    const testUid = 'jmbkOLpFWFO9fm8O1BGGM1MSCuw1';
    console.log('\n🔑 Testing custom token creation...');
    
    const customToken = await admin.auth().createCustomToken(testUid);
    console.log('✅ Custom token created successfully');
    console.log('Token length:', customToken.length);
    
    // Test verifying the custom token (this simulates what the API does)
    console.log('\n🔍 Testing token verification...');
    try {
      const decodedToken = await admin.auth().verifyIdToken(customToken);
      console.log('✅ Token verified successfully');
      console.log('Decoded UID:', decodedToken.uid);
    } catch (verifyError) {
      console.log('ℹ️ Custom token verification note:', verifyError.message);
      console.log('(Custom tokens need to be exchanged for ID tokens first)');
    }
    
    console.log('\n🎉 Firebase Admin SDK is working correctly!');
    
  } catch (error) {
    console.error('❌ Firebase initialization failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

testFirebaseInit();