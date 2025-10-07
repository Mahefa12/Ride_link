import { getFirestore } from '../config/firebase';
import { Message, MessageWithSender, CreateMessageRequest, MessageType } from '../types';
import { UserService } from './userService';

const db = getFirestore();
const MESSAGES_COLLECTION = 'messages';

export class MessageService {
  static async createMessage(messageData: CreateMessageRequest): Promise<Message> {
    const timestamp = Date.now();
    const messageId = db.collection(MESSAGES_COLLECTION).doc().id;
    
    const message: Message = {
      id: messageId,
      ...messageData,
      messageType: messageData.messageType || MessageType.TEXT,
      timestamp,
      isRead: false,
      isDelivered: true,
    };

    await db.collection(MESSAGES_COLLECTION).doc(messageId).set(message);
    return message;
  }

  static async getMessageById(messageId: string): Promise<Message | null> {
    const doc = await db.collection(MESSAGES_COLLECTION).doc(messageId).get();
    
    if (!doc.exists) {
      return null;
    }

    return doc.data() as Message;
  }

  static async getMessagesByConversation(
    conversationId: string, 
    limit: number = 50,
    lastMessageTimestamp?: number
  ): Promise<MessageWithSender[]> {
    let query = db.collection(MESSAGES_COLLECTION)
      .where('conversationId', '==', conversationId)
      .orderBy('timestamp', 'desc')
      .limit(limit);

    // For pagination - get messages before the last timestamp
    if (lastMessageTimestamp) {
      query = query.where('timestamp', '<', lastMessageTimestamp);
    }

    const snapshot = await query.get();
    const messages = snapshot.docs.map((doc: any) => doc.data() as Message);

    // Get sender information for each message
    const messagesWithSender: MessageWithSender[] = [];
    
    for (const message of messages) {
      const sender = await UserService.getUserById(message.senderId);
      
      messagesWithSender.push({
        ...message,
        senderName: sender?.displayName || 'Unknown User',
        senderPhotoUrl: sender?.photoUrl
      });
    }

    // Return in chronological order (oldest first)
    return messagesWithSender.reverse();
  }

  static async markMessageAsRead(messageId: string, userId: string): Promise<boolean> {
    try {
      const messageRef = db.collection(MESSAGES_COLLECTION).doc(messageId);
      const messageDoc = await messageRef.get();

      if (!messageDoc.exists) {
        return false;
      }

      const message = messageDoc.data() as Message;
      
      // Only the receiver can mark the message as read
      if (message.receiverId !== userId) {
        return false;
      }

      await messageRef.update({ isRead: true });
      return true;
    } catch (error) {
      return false;
    }
  }

  static async markConversationMessagesAsRead(
    conversationId: string, 
    userId: string
  ): Promise<number> {
    try {
      const snapshot = await db.collection(MESSAGES_COLLECTION)
        .where('conversationId', '==', conversationId)
        .where('receiverId', '==', userId)
        .where('isRead', '==', false)
        .get();

      const batch = db.batch();
      
      snapshot.docs.forEach((doc: any) => {
        batch.update(doc.ref, { isRead: true });
      });

      await batch.commit();
      return snapshot.size;
    } catch (error) {
      return 0;
    }
  }

  static async deleteMessage(messageId: string, userId: string): Promise<boolean> {
    try {
      const messageRef = db.collection(MESSAGES_COLLECTION).doc(messageId);
      const messageDoc = await messageRef.get();

      if (!messageDoc.exists) {
        return false;
      }

      const message = messageDoc.data() as Message;
      
      // Only the sender can delete the message
      if (message.senderId !== userId) {
        return false;
      }

      await messageRef.delete();
      return true;
    } catch (error) {
      return false;
    }
  }

  static async getUnreadMessagesCount(userId: string): Promise<number> {
    const snapshot = await db.collection(MESSAGES_COLLECTION)
      .where('receiverId', '==', userId)
      .where('isRead', '==', false)
      .get();

    return snapshot.size;
  }

  static async getMessagesByUser(
    userId: string, 
    limit: number = 50,
    offset: number = 0
  ): Promise<Message[]> {
    const snapshot = await db.collection(MESSAGES_COLLECTION)
      .where('senderId', '==', userId)
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .offset(offset)
      .get();

    return snapshot.docs.map((doc: any) => doc.data() as Message);
  }

  static async searchMessages(
    conversationId: string,
    searchTerm: string,
    limit: number = 20
  ): Promise<MessageWithSender[]> {
    // Note: Firestore doesn't support full-text search natively
    // This is a basic implementation that searches for exact matches
    // In production, you might want to use Algolia or Elasticsearch
    
    const snapshot = await db.collection(MESSAGES_COLLECTION)
      .where('conversationId', '==', conversationId)
      .where('content', '>=', searchTerm)
      .where('content', '<=', searchTerm + '\uf8ff')
      .orderBy('content')
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .get();

    const messages = snapshot.docs.map((doc: any) => doc.data() as Message);

    // Get sender information for each message
    const messagesWithSender: MessageWithSender[] = [];
    
    for (const message of messages) {
      const sender = await UserService.getUserById(message.senderId);
      
      messagesWithSender.push({
        ...message,
        senderName: sender?.displayName || 'Unknown User',
        senderPhotoUrl: sender?.photoUrl
      });
    }

    return messagesWithSender;
  }

  static async getLatestMessageInConversation(conversationId: string): Promise<Message | null> {
    const snapshot = await db.collection(MESSAGES_COLLECTION)
      .where('conversationId', '==', conversationId)
      .orderBy('timestamp', 'desc')
      .limit(1)
      .get();

    if (snapshot.empty) {
      return null;
    }

    return snapshot.docs[0].data() as Message;
  }
}