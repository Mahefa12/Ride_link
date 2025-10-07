import { getFirestore } from '../config/firebase';
import { Conversation, ConversationWithParticipant, ConversationDetails, CreateConversationRequest } from '../types';
import { UserService } from './userService';
import { MessageService } from './messageService';

const db = getFirestore();
const CONVERSATIONS_COLLECTION = 'conversations';

export class ConversationService {
  static async createConversation(conversationData: CreateConversationRequest): Promise<Conversation> {
    const timestamp = Date.now();
    const conversationId = db.collection(CONVERSATIONS_COLLECTION).doc().id;
    
    const conversation: Conversation = {
      id: conversationId,
      ...conversationData,
      lastMessageTimestamp: timestamp,
      unreadCount: 0,
      isActive: true,
      createdAt: timestamp,
    };

    await db.collection(CONVERSATIONS_COLLECTION).doc(conversationId).set(conversation);
    return conversation;
  }

  static async getConversationById(conversationId: string): Promise<Conversation | null> {
    const doc = await db.collection(CONVERSATIONS_COLLECTION).doc(conversationId).get();
    
    if (!doc.exists) {
      return null;
    }

    return doc.data() as Conversation;
  }

  static async getConversationDetails(conversationId: string, currentUserId: string): Promise<ConversationDetails | null> {
    const conversation = await this.getConversationById(conversationId);
    
    if (!conversation) {
      return null;
    }

    // Determine the other participant
    const participantId = conversation.user1Id === currentUserId 
      ? conversation.user2Id 
      : conversation.user1Id;

    const participant = await UserService.getUserById(participantId);
    
    if (!participant) {
      return null;
    }

    const lastMessage = await MessageService.getLatestMessageInConversation(conversationId);

    return {
      conversation,
      participant,
      lastMessage: lastMessage || undefined
    };
  }

  static async getConversationsByUser(userId: string): Promise<ConversationWithParticipant[]> {
    // Get conversations where user is either user1 or user2
    const [user1Conversations, user2Conversations] = await Promise.all([
      db.collection(CONVERSATIONS_COLLECTION)
        .where('user1Id', '==', userId)
        .where('isActive', '==', true)
        .get(),
      db.collection(CONVERSATIONS_COLLECTION)
        .where('user2Id', '==', userId)
        .where('isActive', '==', true)
        .get()
    ]);

    const allConversations = [
      ...user1Conversations.docs.map((doc: any) => doc.data() as Conversation),
      ...user2Conversations.docs.map((doc: any) => doc.data() as Conversation)
    ];

    // Sort by last message timestamp
    allConversations.sort((a, b) => b.lastMessageTimestamp - a.lastMessageTimestamp);

    // Get participant information for each conversation
    const conversationsWithParticipant: ConversationWithParticipant[] = [];
    
    for (const conversation of allConversations) {
      const participantId = conversation.user1Id === userId 
        ? conversation.user2Id 
        : conversation.user1Id;

      const participant = await UserService.getUserById(participantId);
      
      if (participant) {
        conversationsWithParticipant.push({
          ...conversation,
          participantName: participant.displayName || 'Unknown User',
          participantPhotoUrl: participant.photoUrl,
          participantId: participant.id
        });
      }
    }

    return conversationsWithParticipant;
  }

  static async findConversationBetweenUsers(user1Id: string, user2Id: string): Promise<Conversation | null> {
    // Try both combinations since we don't know which user is user1 or user2
    const [conversation1, conversation2] = await Promise.all([
      db.collection(CONVERSATIONS_COLLECTION)
        .where('user1Id', '==', user1Id)
        .where('user2Id', '==', user2Id)
        .where('isActive', '==', true)
        .limit(1)
        .get(),
      db.collection(CONVERSATIONS_COLLECTION)
        .where('user1Id', '==', user2Id)
        .where('user2Id', '==', user1Id)
        .where('isActive', '==', true)
        .limit(1)
        .get()
    ]);

    if (!conversation1.empty) {
      return conversation1.docs[0].data() as Conversation;
    }

    if (!conversation2.empty) {
      return conversation2.docs[0].data() as Conversation;
    }

    return null;
  }

  static async updateConversationLastMessage(
    conversationId: string,
    lastMessage: string,
    lastMessageTimestamp: number,
    lastMessageSenderId: string
  ): Promise<boolean> {
    try {
      const conversationRef = db.collection(CONVERSATIONS_COLLECTION).doc(conversationId);
      
      await conversationRef.update({
        lastMessage,
        lastMessageTimestamp,
        lastMessageSenderId
      });

      return true;
    } catch (error) {
      return false;
    }
  }

  static async updateUnreadCount(conversationId: string, userId: string, increment: boolean = true): Promise<boolean> {
    try {
      const conversationRef = db.collection(CONVERSATIONS_COLLECTION).doc(conversationId);
      const conversationDoc = await conversationRef.get();

      if (!conversationDoc.exists) {
        return false;
      }

      const conversation = conversationDoc.data() as Conversation;
      
      // Only update unread count for the receiver
      const currentUnreadCount = conversation.unreadCount || 0;
      const newUnreadCount = increment 
        ? currentUnreadCount + 1 
        : Math.max(0, currentUnreadCount - 1);

      await conversationRef.update({
        unreadCount: newUnreadCount
      });

      return true;
    } catch (error) {
      return false;
    }
  }

  static async resetUnreadCount(conversationId: string): Promise<boolean> {
    try {
      const conversationRef = db.collection(CONVERSATIONS_COLLECTION).doc(conversationId);
      
      await conversationRef.update({
        unreadCount: 0
      });

      return true;
    } catch (error) {
      return false;
    }
  }

  static async deleteConversation(conversationId: string, userId: string): Promise<boolean> {
    try {
      const conversation = await this.getConversationById(conversationId);
      
      if (!conversation) {
        return false;
      }

      // Only participants can delete the conversation
      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        return false;
      }

      // Mark as inactive instead of deleting to preserve message history
      const conversationRef = db.collection(CONVERSATIONS_COLLECTION).doc(conversationId);
      await conversationRef.update({
        isActive: false
      });

      return true;
    } catch (error) {
      return false;
    }
  }

  static async getConversationsByRide(rideId: string): Promise<Conversation[]> {
    const snapshot = await db.collection(CONVERSATIONS_COLLECTION)
      .where('rideId', '==', rideId)
      .where('isActive', '==', true)
      .get();

    return snapshot.docs.map((doc: any) => doc.data() as Conversation);
  }

  static async getTotalUnreadCount(userId: string): Promise<number> {
    const conversations = await this.getConversationsByUser(userId);
    
    return conversations.reduce((total, conversation) => {
      // Only count unread messages where the current user is the receiver
      const isReceiver = conversation.lastMessageSenderId !== userId;
      return total + (isReceiver ? conversation.unreadCount : 0);
    }, 0);
  }

  static async getActiveConversationsCount(userId: string): Promise<number> {
    const [user1Count, user2Count] = await Promise.all([
      db.collection(CONVERSATIONS_COLLECTION)
        .where('user1Id', '==', userId)
        .where('isActive', '==', true)
        .get(),
      db.collection(CONVERSATIONS_COLLECTION)
        .where('user2Id', '==', userId)
        .where('isActive', '==', true)
        .get()
    ]);

    return user1Count.size + user2Count.size;
  }
}