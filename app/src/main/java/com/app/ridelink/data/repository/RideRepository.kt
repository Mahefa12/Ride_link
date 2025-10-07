package com.app.ridelink.data.repository

import com.app.ridelink.api.RideApi
import com.app.ridelink.api.CreateRideRequest
import com.app.ridelink.api.UpdateRideRequest
import com.app.ridelink.data.model.Ride
import com.app.ridelink.data.model.RideSearchFilters
import android.util.Log
import javax.inject.Inject
import javax.inject.Singleton
import java.text.SimpleDateFormat
import java.util.*

@Singleton
class RideRepository @Inject constructor(
    private val rideApi: RideApi
) {
    
    private val dateFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.getDefault()).apply {
        timeZone = TimeZone.getTimeZone("UTC")
    }
    
    /**
     * Create a new ride
     */
    suspend fun createRide(
        driverId: String,
        title: String,
        description: String?,
        originAddress: String,
        destinationAddress: String,
        destinationState: String,
        departureTime: Long,
        availableSeats: Int,
        pricePerSeat: Double,
        vehicleType: String = "Car",
        vehicleModel: String? = null,
        vehiclePlateNumber: String? = null,
        petsAllowed: Boolean = false,
        smokingAllowed: Boolean = false,
        recurringDays: String = ""
    ): Result<String> {
        return try {
            val createRequest = CreateRideRequest(
                driverId = driverId,
                from = originAddress,
                to = destinationAddress,
                departureTime = dateFormat.format(Date(departureTime)),
                availableSeats = availableSeats,
                pricePerSeat = pricePerSeat,
                description = description,
                vehicleInfo = vehicleModel?.let { "$vehicleType - $it" } ?: vehicleType,
                allowInstantBooking = true,
                smokingAllowed = smokingAllowed,
                petsAllowed = petsAllowed,
                maxBaggage = 1
            )
            
            val response = rideApi.createRide(createRequest)
            if (response.isSuccessful && response.body()?.success == true) {
                val createdRide = response.body()?.data
                if (createdRide != null) {
                    Log.d("RideLink", "RideRepository: Created ride with ID: ${createdRide.id}")
                    Result.success(createdRide.id)
                } else {
                    Result.failure(Exception("Ride creation failed: No data returned"))
                }
            } else {
                val errorMessage = response.body()?.error ?: "Unknown error"
                Log.e("RideLink", "RideRepository: Error creating ride: $errorMessage")
                Result.failure(Exception(errorMessage))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "RideRepository: Exception creating ride: ${e.message}", e)
            Result.failure(e)
        }
    }
    
    /**
     * Get available rides
     */
    suspend fun getAvailableRides(): List<Ride> {
        return try {
            val response = rideApi.getActiveRides()
            if (response.isSuccessful && response.body()?.success == true) {
                val rides = response.body()?.data ?: emptyList()
                Log.d("RideLink", "RideRepository: Found ${rides.size} available rides")
                rides
            } else {
                Log.w("RideLink", "RideRepository: No available rides found")
                emptyList()
            }
        } catch (e: Exception) {
            Log.e("RideLink", "RideRepository: Error getting available rides: ${e.message}", e)
            emptyList()
        }
    }
    
    /**
     * Search rides with filters
     */
    suspend fun searchRides(filters: RideSearchFilters): List<Ride> {
        return try {
            val response = rideApi.searchRides(
                from = filters.originAddress,
                to = filters.destinationAddress,
                maxPrice = filters.maxPrice,
                availableSeats = filters.minSeats,
                page = 1,
                limit = 50
            )
            
            if (response.isSuccessful && response.body()?.success == true) {
                val rides = response.body()?.data ?: emptyList()
                Log.d("RideLink", "RideRepository: Found ${rides.size} rides matching filters")
                rides
            } else {
                Log.w("RideLink", "RideRepository: No rides found matching filters")
                emptyList()
            }
        } catch (e: Exception) {
            Log.e("RideLink", "RideRepository: Error searching rides: ${e.message}", e)
            emptyList()
        }
    }
    
    /**
     * Get rides by driver
     */
    suspend fun getRidesByDriver(driverId: String): List<Ride> {
        return try {
            val response = rideApi.getRidesByDriver(driverId)
            if (response.isSuccessful && response.body()?.success == true) {
                val rides = response.body()?.data ?: emptyList()
                Log.d("RideLink", "RideRepository: Found ${rides.size} rides for driver: $driverId")
                rides
            } else {
                Log.w("RideLink", "RideRepository: No rides found for driver: $driverId")
                emptyList()
            }
        } catch (e: Exception) {
            Log.e("RideLink", "RideRepository: Error getting rides by driver: ${e.message}", e)
            emptyList()
        }
    }
    
    /**
     * Get ride by ID
     */
    suspend fun getRideById(rideId: String): Ride? {
        return try {
            val response = rideApi.getRideById(rideId)
            if (response.isSuccessful && response.body()?.success == true) {
                val ride = response.body()?.data
                if (ride != null) {
                    Log.d("RideLink", "RideRepository: Found ride: $rideId")
                } else {
                    Log.w("RideLink", "RideRepository: Ride not found: $rideId")
                }
                ride
            } else {
                Log.w("RideLink", "RideRepository: Ride not found: $rideId")
                null
            }
        } catch (e: Exception) {
            Log.e("RideLink", "RideRepository: Error getting ride by ID: ${e.message}", e)
            null
        }
    }
    
    /**
     * Update ride
     */
    suspend fun updateRide(ride: Ride): Result<Unit> {
        return try {
            val updateRequest = UpdateRideRequest(
                from = ride.originAddress,
                to = ride.destinationAddress,
                departureTime = dateFormat.format(Date(ride.departureTime)),
                availableSeats = ride.availableSeats,
                pricePerSeat = ride.pricePerSeat,
                description = ride.description,
                vehicleInfo = ride.vehicleModel?.let { "${ride.vehicleType} - $it" } ?: ride.vehicleType,
                allowInstantBooking = true,
                smokingAllowed = ride.smokingAllowed,
                petsAllowed = ride.petsAllowed,
                maxBaggage = 1,
                status = if (ride.isActive) "active" else "inactive"
            )
            
            val response = rideApi.updateRide(ride.id, updateRequest)
            if (response.isSuccessful && response.body()?.success == true) {
                Log.d("RideLink", "RideRepository: Updated ride: ${ride.id}")
                Result.success(Unit)
            } else {
                val errorMessage = response.body()?.error ?: "Unknown error"
                Log.e("RideLink", "RideRepository: Error updating ride: $errorMessage")
                Result.failure(Exception(errorMessage))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "RideRepository: Exception updating ride: ${e.message}", e)
            Result.failure(e)
        }
    }
    
    /**
     * Book seats for a ride
     */
    suspend fun bookSeats(rideId: String, seatsBooked: Int): Result<Boolean> {
        return try {
            // First get the current ride
            val ride = getRideById(rideId)
            if (ride != null && ride.availableSeats >= seatsBooked) {
                // Update the ride with reduced available seats
                val updatedRide = ride.copy(availableSeats = ride.availableSeats - seatsBooked)
                val updateResult = updateRide(updatedRide)
                if (updateResult.isSuccess) {
                    Log.d("RideLink", "RideRepository: Booked $seatsBooked seats for ride: $rideId")
                    Result.success(true)
                } else {
                    Log.w("RideLink", "RideRepository: Failed to update ride after booking")
                    Result.success(false)
                }
            } else {
                Log.w("RideLink", "RideRepository: Not enough seats available for ride: $rideId")
                Result.success(false)
            }
        } catch (e: Exception) {
            Log.e("RideLink", "RideRepository: Error booking seats: ${e.message}", e)
            Result.failure(e)
        }
    }
    
    /**
     * Cancel ride
     */
    suspend fun cancelRide(rideId: String): Result<Unit> {
        return try {
            val ride = getRideById(rideId)
            if (ride != null) {
                val cancelledRide = ride.copy(isActive = false)
                updateRide(cancelledRide)
            } else {
                Log.w("RideLink", "RideRepository: Ride not found for cancellation: $rideId")
                Result.success(Unit)
            }
        } catch (e: Exception) {
            Log.e("RideLink", "RideRepository: Error cancelling ride: ${e.message}", e)
            Result.failure(e)
        }
    }
    
    /**
     * Delete ride
     */
    suspend fun deleteRide(rideId: String): Result<Unit> {
        return try {
            val response = rideApi.deleteRide(rideId)
            if (response.isSuccessful && response.body()?.success == true) {
                Log.d("RideLink", "RideRepository: Deleted ride: $rideId")
                Result.success(Unit)
            } else {
                val errorMessage = response.body()?.error ?: "Unknown error"
                Log.e("RideLink", "RideRepository: Error deleting ride: $errorMessage")
                Result.failure(Exception(errorMessage))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "RideRepository: Exception deleting ride: ${e.message}", e)
            Result.failure(e)
        }
    }
    
    /**
     * Get upcoming rides
     */
    suspend fun getUpcomingRides(): List<Ride> {
        return try {
            val response = rideApi.getUpcomingRides()
            if (response.isSuccessful && response.body()?.success == true) {
                val rides = response.body()?.data ?: emptyList()
                Log.d("RideLink", "RideRepository: Found ${rides.size} upcoming rides")
                rides
            } else {
                Log.w("RideLink", "RideRepository: No upcoming rides found")
                emptyList()
            }
        } catch (e: Exception) {
            Log.e("RideLink", "RideRepository: Error getting upcoming rides: ${e.message}", e)
            emptyList()
        }
    }
    
    /**
     * Get past rides
     */
    suspend fun getPastRides(): List<Ride> {
        return try {
            val response = rideApi.getPastRides()
            if (response.isSuccessful && response.body()?.success == true) {
                val rides = response.body()?.data ?: emptyList()
                Log.d("RideLink", "RideRepository: Found ${rides.size} past rides")
                rides
            } else {
                Log.w("RideLink", "RideRepository: No past rides found")
                emptyList()
            }
        } catch (e: Exception) {
            Log.e("RideLink", "RideRepository: Error getting past rides: ${e.message}", e)
            emptyList()
        }
    }
    
    /**
     * Insert ride (for backward compatibility)
     */
    suspend fun insertRide(ride: Ride): Result<Unit> {
        return createRide(
            driverId = ride.driverId,
            title = ride.title,
            description = ride.description,
            originAddress = ride.originAddress,
            destinationAddress = ride.destinationAddress,
            destinationState = ride.destinationState,
            departureTime = ride.departureTime,
            availableSeats = ride.availableSeats,
            pricePerSeat = ride.pricePerSeat,
            vehicleType = ride.vehicleType,
            vehicleModel = ride.vehicleModel,
            vehiclePlateNumber = ride.vehiclePlateNumber,
            petsAllowed = ride.petsAllowed,
            smokingAllowed = ride.smokingAllowed,
            recurringDays = ride.recurringDays
        ).map { Unit }
    }
}