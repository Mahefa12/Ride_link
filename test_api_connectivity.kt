// Simple test to verify API connectivity
// This simulates what the Android app would do when making API calls

import java.net.HttpURLConnection
import java.net.URL
import java.io.BufferedReader
import java.io.InputStreamReader

fun main() {
    println("Testing API connectivity...")
    
    // Test 1: Health check endpoint
    testHealthEndpoint()
    
    // Test 2: User creation endpoint (simulating what AuthRepository does)
    testUserCreationEndpoint()
}

fun testHealthEndpoint() {
    try {
        val url = URL("http://localhost:3000/health")
        val connection = url.openConnection() as HttpURLConnection
        connection.requestMethod = "GET"
        connection.connectTimeout = 5000
        connection.readTimeout = 5000
        
        val responseCode = connection.responseCode
        println("Health endpoint response code: $responseCode")
        
        if (responseCode == 200) {
            val reader = BufferedReader(InputStreamReader(connection.inputStream))
            val response = reader.readText()
            reader.close()
            println("Health endpoint response: $response")
            println("✅ Health endpoint test PASSED")
        } else {
            println("❌ Health endpoint test FAILED")
        }
        
        connection.disconnect()
    } catch (e: Exception) {
        println("❌ Health endpoint test FAILED with exception: ${e.message}")
    }
}

fun testUserCreationEndpoint() {
    try {
        val url = URL("http://localhost:3000/api/users")
        val connection = url.openConnection() as HttpURLConnection
        connection.requestMethod = "POST"
        connection.setRequestProperty("Content-Type", "application/json")
        connection.doOutput = true
        connection.connectTimeout = 5000
        connection.readTimeout = 5000
        
        val testUserData = """
        {
            "id": "test-android-user-${System.currentTimeMillis()}",
            "email": "android-test@ridelink.app",
            "displayName": "Android Test User",
            "phoneNumber": "+1234567890",
            "isDriver": false,
            "isEmailVerified": true
        }
        """.trimIndent()
        
        connection.outputStream.use { os ->
            os.write(testUserData.toByteArray())
        }
        
        val responseCode = connection.responseCode
        println("User creation endpoint response code: $responseCode")
        
        val reader = if (responseCode >= 200 && responseCode < 300) {
            BufferedReader(InputStreamReader(connection.inputStream))
        } else {
            BufferedReader(InputStreamReader(connection.errorStream))
        }
        
        val response = reader.readText()
        reader.close()
        println("User creation endpoint response: $response")
        
        if (responseCode == 200 || responseCode == 201) {
            println("✅ User creation endpoint test PASSED")
        } else {
            println("❌ User creation endpoint test FAILED")
        }
        
        connection.disconnect()
    } catch (e: Exception) {
        println("❌ User creation endpoint test FAILED with exception: ${e.message}")
    }
}