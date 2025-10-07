package com.app.ridelink.api

import com.app.ridelink.data.model.Message
import retrofit2.Response
import retrofit2.http.*

interface MessageApi {
    
    @POST("messages")
    suspend fun createMessage(
        @Body message: CreateMessageRequest
    ): Response<ApiResponse<Message>>
    
    @GET("messages/conversation/{conversationId}")
    suspend fun getMessagesByConversation(
        @Path("conversationId") conversationId: String,
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 50
    ): Response<PaginatedResponse<Message>>
    
    @PUT("messages/{messageId}/read")
    suspend fun markMessageAsRead(
        @Path("messageId") messageId: String
    ): Response<ApiResponse<Unit>>
    
    @PUT("messages/conversation/{conversationId}/read")
    suspend fun markConversationAsRead(
        @Path("conversationId") conversationId: String
    ): Response<ApiResponse<Unit>>
    
    @DELETE("messages/{messageId}")
    suspend fun deleteMessage(
        @Path("messageId") messageId: String
    ): Response<ApiResponse<Unit>>
    
    @GET("messages/unread-count")
    suspend fun getUnreadMessageCount(): Response<ApiResponse<UnreadCountResponse>>
    
    @GET("messages/search")
    suspend fun searchMessages(
        @Query("query") query: String,
        @Query("conversationId") conversationId: String? = null,
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20
    ): Response<PaginatedResponse<Message>>
}

// Request/Response data classes
data class CreateMessageRequest(
    val conversationId: String,
    val senderId: String,
    val receiverId: String,
    val content: String,
    val messageType: String = "TEXT",
    val rideId: String? = null
)

data class UnreadCountResponse(
    val total: Int,
    val byConversation: Map<String, Int>
)