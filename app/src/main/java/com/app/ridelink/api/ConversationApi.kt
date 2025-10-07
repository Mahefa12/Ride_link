package com.app.ridelink.api

import com.app.ridelink.data.model.Conversation
import com.app.ridelink.data.model.ConversationWithParticipant
import retrofit2.Response
import retrofit2.http.*

interface ConversationApi {
    
    @POST("conversations")
    suspend fun createConversation(
        @Body conversation: CreateConversationRequest
    ): Response<ApiResponse<Conversation>>
    
    @GET("conversations/{conversationId}")
    suspend fun getConversationById(
        @Path("conversationId") conversationId: String
    ): Response<ApiResponse<Conversation>>
    
    @GET("conversations")
    suspend fun getConversationsByUser(
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20
    ): Response<PaginatedResponse<ConversationWithParticipant>>
    
    @GET("conversations/between")
    suspend fun getConversationBetweenUsers(
        @Query("user1Id") user1Id: String,
        @Query("user2Id") user2Id: String
    ): Response<ApiResponse<Conversation>>
    
    @DELETE("conversations/{conversationId}")
    suspend fun deleteConversation(
        @Path("conversationId") conversationId: String
    ): Response<ApiResponse<Unit>>
    
    @GET("conversations/ride/{rideId}")
    suspend fun getConversationsByRide(
        @Path("rideId") rideId: String,
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20
    ): Response<PaginatedResponse<Conversation>>
    
    @GET("conversations/unread-count")
    suspend fun getUnreadConversationCount(): Response<ApiResponse<UnreadConversationCountResponse>>
    
    @GET("conversations/active-count")
    suspend fun getActiveConversationCount(): Response<ApiResponse<ActiveConversationCountResponse>>
}

// Request/Response data classes
data class CreateConversationRequest(
    val user1Id: String,
    val user2Id: String,
    val rideId: String? = null
)

data class UnreadConversationCountResponse(
    val count: Int
)

data class ActiveConversationCountResponse(
    val count: Int
)