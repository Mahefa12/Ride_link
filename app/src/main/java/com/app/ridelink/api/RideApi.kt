package com.app.ridelink.api

import com.app.ridelink.data.model.Ride
import retrofit2.Response
import retrofit2.http.*

interface RideApi {
    
    @POST("rides")
    suspend fun createRide(
        @Body ride: CreateRideRequest
    ): Response<ApiResponse<Ride>>
    
    @GET("rides/{rideId}")
    suspend fun getRideById(
        @Path("rideId") rideId: String
    ): Response<ApiResponse<Ride>>
    
    @PUT("rides/{rideId}")
    suspend fun updateRide(
        @Path("rideId") rideId: String,
        @Body updateRequest: UpdateRideRequest
    ): Response<ApiResponse<Ride>>
    
    @DELETE("rides/{rideId}")
    suspend fun deleteRide(
        @Path("rideId") rideId: String
    ): Response<ApiResponse<Unit>>
    
    @GET("rides")
    suspend fun getAllRides(
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20
    ): Response<PaginatedResponse<Ride>>
    
    @GET("rides/search")
    suspend fun searchRides(
        @Query("from") from: String? = null,
        @Query("to") to: String? = null,
        @Query("date") date: String? = null,
        @Query("minPrice") minPrice: Double? = null,
        @Query("maxPrice") maxPrice: Double? = null,
        @Query("availableSeats") availableSeats: Int? = null,
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20
    ): Response<PaginatedResponse<Ride>>
    
    @GET("rides/active")
    suspend fun getActiveRides(
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20
    ): Response<PaginatedResponse<Ride>>
    
    @GET("rides/upcoming")
    suspend fun getUpcomingRides(
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20
    ): Response<PaginatedResponse<Ride>>
    
    @GET("rides/past")
    suspend fun getPastRides(
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20
    ): Response<PaginatedResponse<Ride>>
    
    @GET("rides/driver/{driverId}")
    suspend fun getRidesByDriver(
        @Path("driverId") driverId: String,
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20
    ): Response<PaginatedResponse<Ride>>
    
    @GET("rides/count")
    suspend fun getRideCount(): Response<ApiResponse<RideCountResponse>>
}

// Request/Response data classes
data class CreateRideRequest(
    val driverId: String,
    val from: String,
    val to: String,
    val departureTime: String, // ISO 8601 format
    val availableSeats: Int,
    val pricePerSeat: Double,
    val description: String? = null,
    val vehicleInfo: String? = null,
    val pickupLocation: LocationRequest? = null,
    val dropoffLocation: LocationRequest? = null,
    val allowInstantBooking: Boolean = true,
    val smokingAllowed: Boolean = false,
    val petsAllowed: Boolean = false,
    val maxBaggage: Int = 1
)

data class UpdateRideRequest(
    val from: String? = null,
    val to: String? = null,
    val departureTime: String? = null,
    val availableSeats: Int? = null,
    val pricePerSeat: Double? = null,
    val description: String? = null,
    val vehicleInfo: String? = null,
    val pickupLocation: LocationRequest? = null,
    val dropoffLocation: LocationRequest? = null,
    val allowInstantBooking: Boolean? = null,
    val smokingAllowed: Boolean? = null,
    val petsAllowed: Boolean? = null,
    val maxBaggage: Int? = null,
    val status: String? = null
)

data class LocationRequest(
    val latitude: Double,
    val longitude: Double,
    val address: String? = null
)

data class RideCountResponse(
    val total: Int,
    val active: Int,
    val completed: Int,
    val cancelled: Int
)