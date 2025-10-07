package com.app.ridelink.data.repository

import com.app.ridelink.api.UserApi
import com.app.ridelink.api.CreateUserRequest
import com.app.ridelink.api.UpdateUserRequest
import com.app.ridelink.data.model.User
import com.app.ridelink.data.model.UserPreferences
import android.util.Log
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class UserRepository @Inject constructor(
    private val userApi: UserApi
) {
    
    /**
     * Create a new user
     */
    suspend fun createUser(user: User): Result<User> {
        return try {
            val createRequest = CreateUserRequest(
                id = user.id,
                email = user.email,
                displayName = user.displayName ?: "",
                phoneNumber = user.phoneNumber,
                profileImageUrl = user.photoUrl
            )
            
            val response = userApi.createUser(createRequest)
            if (response.isSuccessful && response.body()?.success == true) {
                val createdUser = response.body()?.data
                if (createdUser != null) {
                    Log.d("RideLink", "UserRepository: Created user with ID: ${createdUser.id}")
                    Result.success(createdUser)
                } else {
                    Result.failure(Exception("User creation failed: No data returned"))
                }
            } else {
                val errorMessage = response.body()?.error ?: "Unknown error"
                Log.e("RideLink", "UserRepository: Error creating user: $errorMessage")
                Result.failure(Exception(errorMessage))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "UserRepository: Exception creating user: ${e.message}", e)
            Result.failure(e)
        }
    }
    
    /**
     * Get user by ID
     */
    suspend fun getUserById(userId: String): User? {
        return try {
            val response = userApi.getUserById(userId)
            if (response.isSuccessful && response.body()?.success == true) {
                val user = response.body()?.data
                Log.d("RideLink", "UserRepository: Found user: $userId")
                user
            } else {
                Log.w("RideLink", "UserRepository: User not found: $userId")
                null
            }
        } catch (e: Exception) {
            Log.e("RideLink", "UserRepository: Error getting user by ID: ${e.message}", e)
            null
        }
    }
    
    /**
     * Get current user
     */
    suspend fun getCurrentUser(): User? {
        return try {
            val response = userApi.getCurrentUser()
            if (response.isSuccessful && response.body()?.success == true) {
                val user = response.body()?.data
                Log.d("RideLink", "UserRepository: Found current user")
                user
            } else {
                Log.w("RideLink", "UserRepository: Current user not found")
                null
            }
        } catch (e: Exception) {
            Log.e("RideLink", "UserRepository: Error getting current user: ${e.message}", e)
            null
        }
    }
    
    /**
     * Update user
     */
    suspend fun updateUser(userId: String, updates: Map<String, Any?>): Result<User> {
        return try {
            val updateRequest = UpdateUserRequest(
                displayName = updates["displayName"] as? String,
                firstName = updates["firstName"] as? String,
                lastName = updates["lastName"] as? String,
                phoneNumber = updates["phoneNumber"] as? String,
                profileImageUrl = updates["profileImageUrl"] as? String,
                bio = updates["bio"] as? String,
                dateOfBirth = updates["dateOfBirth"] as? String,
                gender = updates["gender"] as? String,
                emergencyContactName = updates["emergencyContactName"] as? String,
                emergencyContactPhone = updates["emergencyContactPhone"] as? String,
                isDriver = updates["isDriver"] as? Boolean,
                driverLicenseNumber = updates["driverLicenseNumber"] as? String,
                vehicleInfo = updates["vehicleInfo"] as? String,
                isActive = updates["isActive"] as? Boolean
            )
            
            val response = userApi.updateUser(userId, updateRequest)
            if (response.isSuccessful && response.body()?.success == true) {
                val updatedUser = response.body()?.data
                if (updatedUser != null) {
                    Log.d("RideLink", "UserRepository: Updated user: $userId")
                    Result.success(updatedUser)
                } else {
                    Result.failure(Exception("User update failed: No data returned"))
                }
            } else {
                val errorMessage = response.body()?.error ?: "Unknown error"
                Log.e("RideLink", "UserRepository: Error updating user: $errorMessage")
                Result.failure(Exception(errorMessage))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "UserRepository: Exception updating user: ${e.message}", e)
            Result.failure(e)
        }
    }
    
    /**
     * Delete user
     */
    suspend fun deleteUser(userId: String): Result<Unit> {
        return try {
            val response = userApi.deleteUser(userId)
            if (response.isSuccessful && response.body()?.success == true) {
                Log.d("RideLink", "UserRepository: Deleted user: $userId")
                Result.success(Unit)
            } else {
                val errorMessage = response.body()?.error ?: "Unknown error"
                Log.e("RideLink", "UserRepository: Error deleting user: $errorMessage")
                Result.failure(Exception(errorMessage))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "UserRepository: Exception deleting user: ${e.message}", e)
            Result.failure(e)
        }
    }
    
    /**
     * Search users
     */
    suspend fun searchUsers(query: String, page: Int = 1, limit: Int = 20): List<User> {
        return try {
            val response = userApi.searchUsers(query, page, limit)
            if (response.isSuccessful && response.body()?.success == true) {
                val users = response.body()?.data ?: emptyList()
                Log.d("RideLink", "UserRepository: Found ${users.size} users matching query: $query")
                users
            } else {
                Log.w("RideLink", "UserRepository: No users found for query: $query")
                emptyList()
            }
        } catch (e: Exception) {
            Log.e("RideLink", "UserRepository: Error searching users: ${e.message}", e)
            emptyList()
        }
    }
    
    /**
     * Get all users with pagination
     */
    suspend fun getAllUsers(page: Int = 1, limit: Int = 20): List<User> {
        return try {
            val response = userApi.getAllUsers(page, limit)
            if (response.isSuccessful && response.body()?.success == true) {
                val users = response.body()?.data ?: emptyList()
                Log.d("RideLink", "UserRepository: Found ${users.size} users")
                users
            } else {
                Log.w("RideLink", "UserRepository: No users found")
                emptyList()
            }
        } catch (e: Exception) {
            Log.e("RideLink", "UserRepository: Error getting all users: ${e.message}", e)
            emptyList()
        }
    }
    
    /**
     * Get user preferences
     */
    suspend fun getUserPreferences(userId: String): UserPreferences? {
        return try {
            val response = userApi.getUserPreferences(userId)
            if (response.isSuccessful && response.body()?.success == true) {
                val preferences = response.body()?.data
                Log.d("RideLink", "UserRepository: Found preferences for user: $userId")
                preferences
            } else {
                Log.w("RideLink", "UserRepository: Preferences not found for user: $userId")
                null
            }
        } catch (e: Exception) {
            Log.e("RideLink", "UserRepository: Error getting user preferences: ${e.message}", e)
            null
        }
    }
    
    /**
     * Update user preferences
     */
    suspend fun updateUserPreferences(userId: String, preferences: UserPreferences): Result<UserPreferences> {
        return try {
            val response = userApi.updateUserPreferences(userId, preferences)
            if (response.isSuccessful && response.body()?.success == true) {
                val updatedPreferences = response.body()?.data
                if (updatedPreferences != null) {
                    Log.d("RideLink", "UserRepository: Updated preferences for user: $userId")
                    Result.success(updatedPreferences)
                } else {
                    Result.failure(Exception("Preferences update failed: No data returned"))
                }
            } else {
                val errorMessage = response.body()?.error ?: "Unknown error"
                Log.e("RideLink", "UserRepository: Error updating preferences: $errorMessage")
                Result.failure(Exception(errorMessage))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "UserRepository: Exception updating preferences: ${e.message}", e)
            Result.failure(e)
        }
    }
}