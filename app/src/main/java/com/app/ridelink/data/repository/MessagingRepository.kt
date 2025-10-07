package com.app.ridelink.data.repository

import com.app.ridelink.api.MessageApi
import com.app.ridelink.api.ConversationApi
import com.app.ridelink.api.CreateMessageRequest
import com.app.ridelink.api.CreateConversationRequest
import com.app.ridelink.data.model.Conversation
import com.app.ridelink.data.model.ConversationWithParticipant
import com.app.ridelink.data.model.Message
import android.util.Log
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class MessagingRepository @Inject constructor(
    private val messageApi: MessageApi,
    private val conversationApi: ConversationApi
) {
    
    /**
     * Get all conversations for a user
     */
    suspend fun getConversationsForUser(userId: String): List<ConversationWithParticipant> {
        return try {
            val response = conversationApi.getConversationsByUser()
            if (response.isSuccessful && response.body()?.success == true) {
                val conversations = response.body()?.data ?: emptyList()
                Log.d("RideLink", "MessagingRepository: Found ${conversations.size} conversations for user: $userId")
                conversations
            } else {
                Log.w("RideLink", "MessagingRepository: No conversations found for user: $userId")
                emptyList()
            }
        } catch (e: Exception) {
            Log.e("RideLink", "MessagingRepository: Error getting conversations: ${e.message}", e)
            emptyList()
        }
    }
    
    /**
     * Get messages for a conversation
     */
    suspend fun getMessagesForConversation(conversationId: String): List<Message> {
        return try {
            val response = messageApi.getMessagesByConversation(conversationId)
            if (response.isSuccessful && response.body()?.success == true) {
                val messages = response.body()?.data ?: emptyList()
                Log.d("RideLink", "MessagingRepository: Found ${messages.size} messages for conversation: $conversationId")
                messages
            } else {
                Log.w("RideLink", "MessagingRepository: No messages found for conversation: $conversationId")
                emptyList()
            }
        } catch (e: Exception) {
            Log.e("RideLink", "MessagingRepository: Error getting messages: ${e.message}", e)
            emptyList()
        }
    }
    
    /**
     * Send a message
     */
    suspend fun sendMessage(
        conversationId: String,
        senderId: String,
        content: String,
        messageType: String = "TEXT",
        receiverId: String? = null,
        rideId: String? = null
    ): Result<Message> {
        return try {
            // If receiverId is not provided, we need to get it from the conversation
            val actualReceiverId = receiverId ?: run {
                // Get conversation to determine the other participant
                val conversationResponse = conversationApi.getConversationById(conversationId)
                if (conversationResponse.isSuccessful && conversationResponse.body()?.success == true) {
                    val conversation = conversationResponse.body()?.data
                    if (conversation != null) {
                        if (conversation.user1Id == senderId) conversation.user2Id else conversation.user1Id
                    } else {
                        return Result.failure(Exception("Conversation not found"))
                    }
                } else {
                    return Result.failure(Exception("Failed to fetch conversation"))
                }
            }
            
            val createRequest = CreateMessageRequest(
                conversationId = conversationId,
                senderId = senderId,
                receiverId = actualReceiverId,
                content = content,
                messageType = messageType,
                rideId = rideId
            )
            
            val response = messageApi.createMessage(createRequest)
            if (response.isSuccessful && response.body()?.success == true) {
                val message = response.body()?.data
                if (message != null) {
                    Log.d("RideLink", "MessagingRepository: Sent message with ID: ${message.id}")
                    Result.success(message)
                } else {
                    Result.failure(Exception("Message creation failed: No data returned"))
                }
            } else {
                val errorMessage = response.body()?.error ?: "Unknown error"
                Log.e("RideLink", "MessagingRepository: Error sending message: $errorMessage")
                Result.failure(Exception(errorMessage))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "MessagingRepository: Exception sending message: ${e.message}", e)
            Result.failure(e)
        }
    }
    
    /**
     * Mark message as read
     */
    suspend fun markMessageAsRead(messageId: String): Result<Unit> {
        return try {
            val response = messageApi.markMessageAsRead(messageId)
            if (response.isSuccessful && response.body()?.success == true) {
                Log.d("RideLink", "MessagingRepository: Marked message as read: $messageId")
                Result.success(Unit)
            } else {
                val errorMessage = response.body()?.error ?: "Unknown error"
                Log.e("RideLink", "MessagingRepository: Error marking message as read: $errorMessage")
                Result.failure(Exception(errorMessage))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "MessagingRepository: Exception marking message as read: ${e.message}", e)
            Result.failure(e)
        }
    }
    
    /**
     * Mark all messages in conversation as read
     */
    suspend fun markConversationAsRead(conversationId: String): Result<Unit> {
        return try {
            val response = messageApi.markConversationAsRead(conversationId)
            if (response.isSuccessful && response.body()?.success == true) {
                Log.d("RideLink", "MessagingRepository: Marked conversation as read: $conversationId")
                Result.success(Unit)
            } else {
                val errorMessage = response.body()?.error ?: "Unknown error"
                Log.e("RideLink", "MessagingRepository: Error marking conversation as read: $errorMessage")
                Result.failure(Exception(errorMessage))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "MessagingRepository: Exception marking conversation as read: ${e.message}", e)
            Result.failure(e)
        }
    }
    
    /**
     * Get unread message count for user
     */
    suspend fun getUnreadMessageCount(userId: String): Int {
        return try {
            val response = messageApi.getUnreadMessageCount()
            if (response.isSuccessful && response.body()?.success == true) {
                val count = response.body()?.data?.total ?: 0
                Log.d("RideLink", "MessagingRepository: Found $count unread messages for user: $userId")
                count
            } else {
                Log.w("RideLink", "MessagingRepository: Could not get unread count for user: $userId")
                0
            }
        } catch (e: Exception) {
            Log.e("RideLink", "MessagingRepository: Error getting unread count: ${e.message}", e)
            0
        }
    }
    
    /**
     * Get unread conversation count for user
     */
    suspend fun getUnreadConversationCount(userId: String): Int {
        return try {
            val response = conversationApi.getUnreadConversationCount()
            if (response.isSuccessful && response.body()?.success == true) {
                val count = response.body()?.data?.count ?: 0
                Log.d("RideLink", "MessagingRepository: Found $count unread conversations for user: $userId")
                count
            } else {
                Log.w("RideLink", "MessagingRepository: Could not get unread conversation count for user: $userId")
                0
            }
        } catch (e: Exception) {
            Log.e("RideLink", "MessagingRepository: Error getting unread conversation count: ${e.message}", e)
            0
        }
    }
    
    /**
     * Create a new conversation
     */
    suspend fun createConversation(
        participant1Id: String,
        participant2Id: String,
        rideId: String? = null,
        title: String? = null
    ): Result<Conversation> {
        return try {
            val createRequest = CreateConversationRequest(
                user1Id = participant1Id,
                user2Id = participant2Id,
                rideId = rideId
            )
            
            val response = conversationApi.createConversation(createRequest)
            if (response.isSuccessful && response.body()?.success == true) {
                val conversation = response.body()?.data
                if (conversation != null) {
                    Log.d("RideLink", "MessagingRepository: Created conversation with ID: ${conversation.id}")
                    Result.success(conversation)
                } else {
                    Result.failure(Exception("Conversation creation failed: No data returned"))
                }
            } else {
                val errorMessage = response.body()?.error ?: "Unknown error"
                Log.e("RideLink", "MessagingRepository: Error creating conversation: $errorMessage")
                Result.failure(Exception(errorMessage))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "MessagingRepository: Exception creating conversation: ${e.message}", e)
            Result.failure(e)
        }
    }
    
    /**
     * Get conversation between two users
     */
    suspend fun getConversationBetweenUsers(user1Id: String, user2Id: String): Conversation? {
        return try {
            val response = conversationApi.getConversationBetweenUsers(user1Id, user2Id)
            if (response.isSuccessful && response.body()?.success == true) {
                val conversation = response.body()?.data
                if (conversation != null) {
                    Log.d("RideLink", "MessagingRepository: Found conversation between users: ${conversation.id}")
                } else {
                    Log.w("RideLink", "MessagingRepository: No conversation found between users: $user1Id and $user2Id")
                }
                conversation
            } else {
                Log.w("RideLink", "MessagingRepository: No conversation found between users: $user1Id and $user2Id")
                null
            }
        } catch (e: Exception) {
            Log.e("RideLink", "MessagingRepository: Error getting conversation between users: ${e.message}", e)
            null
        }
    }
    
    /**
     * Get conversations for a ride
     */
    suspend fun getConversationsForRide(rideId: String): List<Conversation> {
        return try {
            val response = conversationApi.getConversationsByRide(rideId)
            if (response.isSuccessful && response.body()?.success == true) {
                val conversations = response.body()?.data ?: emptyList()
                Log.d("RideLink", "MessagingRepository: Found ${conversations.size} conversations for ride: $rideId")
                conversations
            } else {
                Log.w("RideLink", "MessagingRepository: No conversations found for ride: $rideId")
                emptyList()
            }
        } catch (e: Exception) {
            Log.e("RideLink", "MessagingRepository: Error getting conversations for ride: ${e.message}", e)
            emptyList()
        }
    }
    
    /**
     * Delete a conversation
     */
    suspend fun deleteConversation(conversationId: String): Result<Unit> {
        return try {
            val response = conversationApi.deleteConversation(conversationId)
            if (response.isSuccessful && response.body()?.success == true) {
                Log.d("RideLink", "MessagingRepository: Deleted conversation: $conversationId")
                Result.success(Unit)
            } else {
                val errorMessage = response.body()?.error ?: "Unknown error"
                Log.e("RideLink", "MessagingRepository: Error deleting conversation: $errorMessage")
                Result.failure(Exception(errorMessage))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "MessagingRepository: Exception deleting conversation: ${e.message}", e)
            Result.failure(e)
        }
    }
    
    /**
     * Delete a message
     */
    suspend fun deleteMessage(messageId: String): Result<Unit> {
        return try {
            val response = messageApi.deleteMessage(messageId)
            if (response.isSuccessful && response.body()?.success == true) {
                Log.d("RideLink", "MessagingRepository: Deleted message: $messageId")
                Result.success(Unit)
            } else {
                val errorMessage = response.body()?.error ?: "Unknown error"
                Log.e("RideLink", "MessagingRepository: Error deleting message: $errorMessage")
                Result.failure(Exception(errorMessage))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "MessagingRepository: Exception deleting message: ${e.message}", e)
            Result.failure(e)
        }
    }
    
    /**
     * Search messages
     */
    suspend fun searchMessages(query: String, userId: String): List<Message> {
        return try {
            val response = messageApi.searchMessages(query, userId)
            if (response.isSuccessful && response.body()?.success == true) {
                val messages = response.body()?.data ?: emptyList()
                Log.d("RideLink", "MessagingRepository: Found ${messages.size} messages matching query: $query")
                messages
            } else {
                Log.w("RideLink", "MessagingRepository: No messages found matching query: $query")
                emptyList()
            }
        } catch (e: Exception) {
            Log.e("RideLink", "MessagingRepository: Error searching messages: ${e.message}", e)
            emptyList()
        }
    }
}