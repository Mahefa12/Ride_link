package com.app.ridelink.api

import com.app.ridelink.data.model.User
import com.app.ridelink.data.model.UserPreferences
import com.squareup.moshi.JsonClass
import retrofit2.Response
import retrofit2.http.*

interface UserApi {
    
    @POST("users")
    suspend fun createUser(
        @Body user: CreateUserRequest
    ): Response<ApiResponse<User>>
    
    @GET("users/{userId}")
    suspend fun getUserById(
        @Path("userId") userId: String
    ): Response<ApiResponse<User>>
    
    @GET("users/me")
    suspend fun getCurrentUser(): Response<ApiResponse<User>>
    
    @PUT("users/{userId}")
    suspend fun updateUser(
        @Path("userId") userId: String,
        @Body updateRequest: UpdateUserRequest
    ): Response<ApiResponse<User>>
    
    @DELETE("users/{userId}")
    suspend fun deleteUser(
        @Path("userId") userId: String
    ): Response<ApiResponse<Unit>>
    
    @GET("users")
    suspend fun getAllUsers(
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20
    ): Response<PaginatedResponse<User>>
    
    @GET("users/search")
    suspend fun searchUsers(
        @Query("query") query: String,
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20
    ): Response<PaginatedResponse<User>>
    
    @GET("users/{userId}/preferences")
    suspend fun getUserPreferences(
        @Path("userId") userId: String
    ): Response<ApiResponse<UserPreferences>>
    
    @PUT("users/{userId}/preferences")
    suspend fun updateUserPreferences(
        @Path("userId") userId: String,
        @Body preferences: UserPreferences
    ): Response<ApiResponse<UserPreferences>>
}

// Request/Response data classes
@JsonClass(generateAdapter = true)
data class CreateUserRequest(
    val id: String,
    val email: String,
    val displayName: String,
    val firstName: String? = null,
    val lastName: String? = null,
    val phoneNumber: String? = null,
    val profileImageUrl: String? = null,
    val photoUrl: String? = null,
    val isEmailVerified: Boolean = false,
    val bio: String? = null,
    val dateOfBirth: String? = null,
    val gender: String? = null,
    val emergencyContactName: String? = null,
    val emergencyContactPhone: String? = null,
    val isDriver: Boolean = false,
    val driverLicenseNumber: String? = null,
    val vehicleInfo: String? = null,
    val rating: Double = 0.0,
    val totalRides: Int = 0,
    val totalEarnings: Double = 0.0,
    val isActive: Boolean = true
)

@JsonClass(generateAdapter = true)
data class UpdateUserRequest(
    val displayName: String? = null,
    val firstName: String? = null,
    val lastName: String? = null,
    val phoneNumber: String? = null,
    val profileImageUrl: String? = null,
    val photoUrl: String? = null,
    val email: String? = null,
    val isEmailVerified: Boolean? = null,
    val bio: String? = null,
    val dateOfBirth: String? = null,
    val gender: String? = null,
    val emergencyContactName: String? = null,
    val emergencyContactPhone: String? = null,
    val isDriver: Boolean? = null,
    val driverLicenseNumber: String? = null,
    val vehicleInfo: String? = null,
    val isActive: Boolean? = null
)

@JsonClass(generateAdapter = true)
data class ApiResponse<T>(
    val success: Boolean,
    val data: T? = null,
    val message: String? = null,
    val error: String? = null
)

@JsonClass(generateAdapter = true)
data class PaginatedResponse<T>(
    val success: Boolean,
    val data: List<T>,
    val pagination: Pagination,
    val message: String? = null,
    val error: String? = null
)

@JsonClass(generateAdapter = true)
data class Pagination(
    val page: Int,
    val limit: Int,
    val total: Int,
    val totalPages: Int
)