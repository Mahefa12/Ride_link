# RideLink 🚗

A modern ride-sharing application built with Android (Kotlin/Jetpack Compose) and a Node.js backend API, powered by Firebase.

## 📱 What is RideLink?

RideLink is a comprehensive ride-sharing platform that connects drivers and passengers, enabling users to:

- **Share Rides**: Create and join ride offers for efficient transportation
- **Real-time Messaging**: Communicate with other users through an integrated chat system
- **User Management**: Complete user profiles with authentication
- **Smart Search**: Find rides based on destination, timing, and preferences
- **Secure Platform**: Firebase-powered authentication and data security

## ✨ Features

### 🚀 Core Functionality
- **User Registration & Authentication**: Secure login/signup system
- **Ride Creation**: Drivers can create ride offers with details like destination, departure time, available seats, and pricing
- **Ride Search & Booking**: Passengers can search for rides and book available seats
- **Real-time Chat**: In-app messaging system for communication between users
- **Profile Management**: User profiles with personal information and ride history

### 🛠 Technical Features
- **Modern Android UI**: Built with Jetpack Compose for a smooth, native experience
- **RESTful API**: Comprehensive backend API with full CRUD operations
- **Firebase Integration**: Real-time database, authentication, and cloud storage
- **Development Mode**: Easy testing with development authentication
- **Responsive Design**: Optimized for various screen sizes and orientations

## 🏗 Architecture

### Frontend (Android)
- **Language**: Kotlin
- **UI Framework**: Jetpack Compose
- **Architecture**: MVVM with Repository pattern
- **Networking**: Retrofit for API communication
- **Dependency Injection**: Hilt/Dagger

### Backend (API)
- **Runtime**: Node.js
- **Framework**: Express.js with TypeScript
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **API Design**: RESTful endpoints with proper HTTP methods

## 🚀 Getting Started

### Prerequisites

- **Android Development**:
  - Android Studio (latest version)
  - Android SDK (API level 24+)
  - Kotlin support

- **Backend Development**:
  - Node.js (v16 or higher)
  - npm or yarn
  - Firebase CLI (optional, for deployment)

### 📋 Installation & Setup

#### 1. Clone the Repository
```bash
git clone https://github.com/Mahefa12/Ride_link.git
cd Ride_link
```

#### 2. Backend API Setup
```bash
# Navigate to the API directory
cd ridelink-api

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your Firebase configuration

# Start the development server
npm run dev
```

The API server will start on `http://localhost:3000`

#### 3. Android App Setup
```bash
# Open the project in Android Studio
# Or build from command line:

# Make sure you're in the root directory
./gradlew build

# Install on connected device/emulator
./gradlew installDebug
```

#### 4. Firebase Configuration

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Add your Android app to the project
3. Download `google-services.json` and place it in `app/` directory
4. Set up Firestore database with the provided security rules
5. Configure authentication providers as needed

### 🔧 Development Mode

For easy testing, the app includes a development authentication mode:

- **API**: Uses `devAuthenticateToken` middleware for simplified testing
- **Test Token**: Use `test-token` as Authorization header for API requests
- **Test User**: Pre-configured test user for immediate testing

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Main Endpoints

#### Users
- `POST /users` - Create new user
- `GET /users/:id` - Get user by ID
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

#### Rides
- `POST /rides` - Create new ride
- `GET /rides/:id` - Get ride by ID
- `GET /rides/search` - Search rides with filters
- `PUT /rides/:id` - Update ride
- `DELETE /rides/:id` - Delete ride

#### Messaging
- `POST /conversations` - Create conversation
- `GET /conversations/:id` - Get conversation
- `POST /messages` - Send message
- `GET /messages/:conversationId` - Get messages

### Authentication
All endpoints require authentication. In development mode, use:
```
Authorization: Bearer test-token
```

## 🧪 Testing

### API Testing
```bash
# Test API endpoints with curl or Postman
curl -H "Authorization: Bearer test-token" http://localhost:3000/api/users/test-user-id
```

### Android Testing
```bash
# Run unit tests
./gradlew test

# Run instrumented tests
./gradlew connectedAndroidTest
```

## 📱 Running the App

1. **Start the Backend**: Run `npm run dev` in the `ridelink-api` directory
2. **Launch Android App**: Open in Android Studio and run, or use `./gradlew installDebug`
3. **Test Features**: Use the development mode for immediate testing

## 🔒 Security

- Firebase Authentication for secure user management
- Firestore security rules for data protection
- Input validation and sanitization
- Secure API endpoints with proper authentication

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/Mahefa12/Ride_link/issues) page
2. Create a new issue with detailed information
3. Contact the development team

## 🚀 Future Enhancements

- Real-time location tracking
- Payment integration
- Push notifications
- Rating and review system
- Advanced ride matching algorithms
- Multi-language support

---

**Happy Riding with RideLink! 🚗💨**