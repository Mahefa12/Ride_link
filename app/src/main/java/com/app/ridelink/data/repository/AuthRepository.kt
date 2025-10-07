package com.app.ridelink.data.repository

import com.app.ridelink.api.UserApi
import com.app.ridelink.api.CreateUserRequest
import com.app.ridelink.api.UpdateUserRequest
import com.app.ridelink.data.model.User
import com.app.ridelink.auth.GoogleSignInManager
import com.google.android.gms.auth.api.signin.GoogleSignInAccount
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.GoogleAuthProvider
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.tasks.await
import android.util.Log
import javax.inject.Inject
import javax.inject.Singleton

sealed class AuthResult {
    data class Success(val user: User) : AuthResult()
    data class Error(val message: String) : AuthResult()
    object Loading : AuthResult()
}

@Singleton
class AuthRepository @Inject constructor(
    private val firebaseAuth: FirebaseAuth,
    private val userApi: UserApi,
    private val googleSignInManager: GoogleSignInManager
) {
    fun getCurrentUser(): Flow<User?> {
        val currentUser = firebaseAuth.currentUser
        return if (currentUser != null) {
            // Return a flow with the current user data
            flowOf(null) // We'll need to implement this properly with the API
        } else {
            flowOf(null)
        }
    }

    suspend fun getCurrentUserSync(): User? {
        val currentUser = firebaseAuth.currentUser
        return if (currentUser != null) {
            try {
                val response = userApi.getUserById(currentUser.uid)
                if (response.isSuccessful && response.body()?.success == true) {
                    response.body()?.data
                } else {
                    null
                }
            } catch (e: Exception) {
                Log.e("RideLink", "AuthRepository: Error getting current user: ${e.message}", e)
                null
            }
        } else {
            null
        }
    }

    suspend fun signInWithGoogle(): Result<User> {
        return try {
            val intent = googleSignInManager.getSignInIntent()
            // This method will be called from UI layer with the result
            Result.failure(Exception("Google Sign-In requires UI interaction. Use signInWithGoogle(account) instead."))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    fun getGoogleSignInIntent() = googleSignInManager.getSignInIntent()
    
    suspend fun handleGoogleSignInResult(data: android.content.Intent?): Result<User> {
        return try {
            val accountResult = googleSignInManager.handleSignInResult(data)
            if (accountResult.isSuccess) {
                val account = accountResult.getOrThrow()
                val authResult = signInWithGoogle(account)
                when (authResult) {
                    is AuthResult.Success -> Result.success(authResult.user)
                    is AuthResult.Error -> Result.failure(Exception(authResult.message))
                    is AuthResult.Loading -> Result.failure(Exception("Authentication in progress"))
                }
            } else {
                Result.failure(accountResult.exceptionOrNull() ?: Exception("Google Sign-In failed"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun signInWithGoogle(account: GoogleSignInAccount): AuthResult {
        return try {
            val credential = GoogleAuthProvider.getCredential(account.idToken, null)
            val result = firebaseAuth.signInWithCredential(credential).await()
            val firebaseUser = result.user

            if (firebaseUser != null) {
                val user = User(
                    id = firebaseUser.uid,
                    email = firebaseUser.email ?: "",
                    displayName = firebaseUser.displayName,
                    photoUrl = firebaseUser.photoUrl?.toString(),
                    phoneNumber = firebaseUser.phoneNumber,
                    isEmailVerified = firebaseUser.isEmailVerified
                )

                // Save user to REST API
                saveUserToApi(user)
                AuthResult.Success(user)
            } else {
                AuthResult.Error("Authentication failed")
            }
        } catch (e: Exception) {
            AuthResult.Error(e.message ?: "Unknown error occurred")
        }
    }

    suspend fun signInWithEmail(email: String, password: String): Result<User> {
        return try {
            val result = firebaseAuth.signInWithEmailAndPassword(email, password).await()
            val firebaseUser = result.user

            if (firebaseUser != null) {
                val user = getUserFromApi(firebaseUser.uid)
                    ?: User(
                        id = firebaseUser.uid,
                        email = firebaseUser.email ?: email,
                        displayName = firebaseUser.displayName,
                        photoUrl = firebaseUser.photoUrl?.toString(),
                        phoneNumber = firebaseUser.phoneNumber,
                        isEmailVerified = firebaseUser.isEmailVerified
                    )
                
                Result.success(user)
            } else {
                Result.failure(Exception("Sign in failed"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun signInWithEmailPassword(email: String, password: String): AuthResult {
        return try {
            val result = firebaseAuth.signInWithEmailAndPassword(email, password).await()
            val firebaseUser = result.user

            if (firebaseUser != null) {
                val user = getUserFromApi(firebaseUser.uid)
                if (user != null) {
                    AuthResult.Success(user)
                } else {
                    AuthResult.Error("User data not found")
                }
            } else {
                AuthResult.Error("Authentication failed")
            }
        } catch (e: Exception) {
            AuthResult.Error(e.message ?: "Unknown error occurred")
        }
    }

    suspend fun registerWithEmail(email: String, password: String, displayName: String): Result<User> {
        return try {
            val result = firebaseAuth.createUserWithEmailAndPassword(email, password).await()
            val firebaseUser = result.user

            if (firebaseUser != null) {
                val user = User(
                    id = firebaseUser.uid,
                    email = email,
                    displayName = displayName,
                    photoUrl = null,
                    phoneNumber = null,
                    isEmailVerified = firebaseUser.isEmailVerified
                )

                saveUserToApi(user)
                Result.success(user)
            } else {
                Result.failure(Exception("Registration failed"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun registerWithEmailPassword(email: String, password: String, displayName: String): AuthResult {
        return try {
            val result = firebaseAuth.createUserWithEmailAndPassword(email, password).await()
            val firebaseUser = result.user

            if (firebaseUser != null) {
                val user = User(
                    id = firebaseUser.uid,
                    email = email,
                    displayName = displayName,
                    photoUrl = null,
                    phoneNumber = null,
                    isEmailVerified = firebaseUser.isEmailVerified
                )

                saveUserToApi(user)
                AuthResult.Success(user)
            } else {
                AuthResult.Error("Registration failed")
            }
        } catch (e: Exception) {
            AuthResult.Error(e.message ?: "Unknown error occurred")
        }
    }

    suspend fun signOut() {
        firebaseAuth.signOut()
        // No need to delete user data from local database since we're using REST API
    }

    private suspend fun saveUserToApi(user: User) {
        try {
            val createRequest = CreateUserRequest(
                id = user.id,
                email = user.email,
                displayName = user.displayName ?: "",
                photoUrl = user.photoUrl,
                phoneNumber = user.phoneNumber,
                isEmailVerified = user.isEmailVerified
            )
            
            val response = userApi.createUser(createRequest)
            if (response.isSuccessful && response.body()?.success == true) {
                Log.d("RideLink", "AuthRepository: User saved to API: ${user.id}")
            } else {
                Log.e("RideLink", "AuthRepository: Failed to save user to API: ${response.body()?.error}")
            }
        } catch (e: Exception) {
            Log.e("RideLink", "AuthRepository: Exception saving user to API: ${e.message}", e)
        }
    }

    private suspend fun getUserFromApi(userId: String): User? {
        return try {
            val response = userApi.getUserById(userId)
            if (response.isSuccessful && response.body()?.success == true) {
                response.body()?.data
            } else {
                null
            }
        } catch (e: Exception) {
            Log.e("RideLink", "AuthRepository: Exception getting user from API: ${e.message}", e)
            null
        }
    }

    suspend fun updateUserProfile(user: User): Result<Unit> {
        return try {
            val updateRequest = UpdateUserRequest(
                displayName = user.displayName,
                photoUrl = user.photoUrl,
                phoneNumber = user.phoneNumber,
                isEmailVerified = user.isEmailVerified
            )
            
            val response = userApi.updateUser(user.id, updateRequest)
            if (response.isSuccessful && response.body()?.success == true) {
                Log.d("RideLink", "AuthRepository: User profile updated: ${user.id}")
                Result.success(Unit)
            } else {
                val errorMessage = response.body()?.error ?: "Unknown error"
                Log.e("RideLink", "AuthRepository: Failed to update user profile: $errorMessage")
                Result.failure(Exception(errorMessage))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "AuthRepository: Exception updating user profile: ${e.message}", e)
            Result.failure(e)
        }
    }

    suspend fun updateEmail(newEmail: String): Result<Unit> {
        return try {
            val currentUser = firebaseAuth.currentUser
            if (currentUser != null) {
                currentUser.updateEmail(newEmail).await()
                
                // Update user in REST API
                val updateRequest = UpdateUserRequest(
                    email = newEmail,
                    isEmailVerified = false
                )
                
                val response = userApi.updateUser(currentUser.uid, updateRequest)
                if (response.isSuccessful && response.body()?.success == true) {
                    Log.d("RideLink", "AuthRepository: Email updated: ${currentUser.uid}")
                    Result.success(Unit)
                } else {
                    val errorMessage = response.body()?.error ?: "Unknown error"
                    Log.e("RideLink", "AuthRepository: Failed to update email: $errorMessage")
                    Result.failure(Exception(errorMessage))
                }
            } else {
                Result.failure(Exception("No authenticated user"))
            }
        } catch (e: Exception) {
            Log.e("RideLink", "AuthRepository: Exception updating email: ${e.message}", e)
            Result.failure(e)
        }
    }

    suspend fun changePassword(currentPassword: String, newPassword: String): Result<Unit> {
        return try {
            val user = firebaseAuth.currentUser
            if (user != null && user.email != null) {
                val credential = com.google.firebase.auth.EmailAuthProvider.getCredential(user.email!!, currentPassword)
                user.reauthenticate(credential).await()
                user.updatePassword(newPassword).await()
                Result.success(Unit)
            } else {
                Result.failure(Exception("No authenticated user or email"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun sendPasswordResetEmail(email: String): Result<Unit> {
        return try {
            firebaseAuth.sendPasswordResetEmail(email).await()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}