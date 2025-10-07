package com.app.ridelink.network

import com.google.firebase.auth.FirebaseAuth
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.tasks.await
import okhttp3.Interceptor
import okhttp3.Response
import android.util.Log
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AuthInterceptor @Inject constructor() : Interceptor {
    
    override fun intercept(chain: Interceptor.Chain): Response {
        val originalRequest = chain.request()
        
        // Get current Firebase user
        val currentUser = FirebaseAuth.getInstance().currentUser
        
        if (currentUser != null) {
            try {
                // Get ID token synchronously (this is necessary for OkHttp interceptor)
                val idToken = runBlocking {
                    currentUser.getIdToken(false).await().token
                }
                
                if (idToken != null) {
                    Log.d("AuthInterceptor", "Adding auth token to request: ${originalRequest.url}")
                    
                    // Add Authorization header with Bearer token
                    val authenticatedRequest = originalRequest.newBuilder()
                        .header("Authorization", "Bearer $idToken")
                        .build()
                    
                    return chain.proceed(authenticatedRequest)
                } else {
                    Log.w("AuthInterceptor", "ID token is null for user: ${currentUser.uid}")
                }
            } catch (e: Exception) {
                Log.e("AuthInterceptor", "Failed to get ID token", e)
            }
        } else {
            Log.d("AuthInterceptor", "No authenticated user, proceeding without auth header")
        }
        
        // Proceed with original request if no token available
        return chain.proceed(originalRequest)
    }
}