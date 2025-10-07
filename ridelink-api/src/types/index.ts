// User Types
export interface User {
  id: string;
  email: string;
  displayName?: string;
  photoUrl?: string;
  phoneNumber?: string;
  isEmailVerified: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface UserPreferences {
  notificationsEnabled: boolean;
  darkModeEnabled: boolean;
  locationSharingEnabled: boolean;
  autoAcceptRides: boolean;
}

// Ride Types
export interface Ride {
  id: string;
  driverId: string;
  title: string;
  description?: string;
  originAddress: string;
  destinationAddress: string;
  originLatitude?: number;
  originLongitude?: number;
  destinationLatitude?: number;
  destinationLongitude?: number;
  destinationState: string;
  departureTime: number;
  availableSeats: number;
  pricePerSeat: number;
  vehicleType: string;
  vehicleModel?: string;
  vehiclePlateNumber?: string;
  petsAllowed: boolean;
  smokingAllowed: boolean;
  recurringDays: string;
  isActive: boolean;
  createdAt: number;
  updatedAt: number;
}

// Message Types
export enum MessageType {
  TEXT = 'TEXT',
  LOCATION = 'LOCATION',
  RIDE_REQUEST = 'RIDE_REQUEST',
  RIDE_ACCEPTED = 'RIDE_ACCEPTED',
  RIDE_CANCELLED = 'RIDE_CANCELLED',
  RIDE_STATUS = 'RIDE_STATUS',
  PICKUP_ARRIVED = 'PICKUP_ARRIVED',
  RIDE_STARTED = 'RIDE_STARTED',
  RIDE_COMPLETED = 'RIDE_COMPLETED'
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
  messageType: MessageType;
  timestamp: number;
  isRead: boolean;
  isDelivered: boolean;
  rideId?: string;
}

export interface MessageWithSender extends Message {
  senderName: string;
  senderPhotoUrl?: string;
}

// Conversation Types
export interface Conversation {
  id: string;
  user1Id: string;
  user2Id: string;
  rideId?: string;
  lastMessage?: string;
  lastMessageTimestamp: number;
  lastMessageSenderId?: string;
  unreadCount: number;
  isActive: boolean;
  createdAt: number;
}

export interface ConversationWithParticipant extends Conversation {
  participantName: string;
  participantPhotoUrl?: string;
  participantId: string;
}

export interface ConversationDetails {
  conversation: Conversation;
  participant: User;
  lastMessage?: Message;
}

// Request/Response Types
export interface CreateUserRequest {
  id: string;
  email: string;
  displayName?: string;
  photoUrl?: string;
  phoneNumber?: string;
  isEmailVerified?: boolean;
}

export interface UpdateUserRequest {
  displayName?: string;
  photoUrl?: string;
  phoneNumber?: string;
}

export interface CreateRideRequest {
  driverId: string;
  title: string;
  description?: string;
  originAddress: string;
  destinationAddress: string;
  originLatitude?: number;
  originLongitude?: number;
  destinationLatitude?: number;
  destinationLongitude?: number;
  destinationState: string;
  departureTime: number;
  availableSeats: number;
  pricePerSeat: number;
  vehicleType?: string;
  vehicleModel?: string;
  vehiclePlateNumber?: string;
  petsAllowed?: boolean;
  smokingAllowed?: boolean;
  recurringDays?: string;
}

export interface UpdateRideRequest {
  title?: string;
  description?: string;
  originAddress?: string;
  destinationAddress?: string;
  originLatitude?: number;
  originLongitude?: number;
  destinationLatitude?: number;
  destinationLongitude?: number;
  destinationState?: string;
  departureTime?: number;
  availableSeats?: number;
  pricePerSeat?: number;
  vehicleType?: string;
  vehicleModel?: string;
  vehiclePlateNumber?: string;
  petsAllowed?: boolean;
  smokingAllowed?: boolean;
  recurringDays?: string;
  isActive?: boolean;
}

export interface CreateMessageRequest {
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
  messageType?: MessageType;
  rideId?: string;
}

export interface CreateConversationRequest {
  user1Id: string;
  user2Id: string;
  rideId?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Authentication Types
export interface AuthenticatedRequest {
  user?: {
    uid: string;
    email?: string;
  };
  // Express Request properties will be available when used with Express
  [key: string]: any;
}

// Error Types
export interface ApiError {
  code: string;
  message: string;
  details?: any;
}