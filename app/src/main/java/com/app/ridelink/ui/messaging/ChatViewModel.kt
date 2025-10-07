package com.app.ridelink.ui.messaging

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.app.ridelink.data.model.*
import com.app.ridelink.data.repository.MessagingRepository

import com.app.ridelink.auth.AuthenticationManager
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import android.util.Log
import javax.inject.Inject

data class ChatUiState(
    val messages: List<MessageWithSender> = emptyList(),
    val conversationDetails: ConversationDetails? = null,
    val isLoading: Boolean = false,
    val error: String? = null,
    val isSendingMessage: Boolean = false,
    val currentUserId: String? = null
)

@HiltViewModel
class ChatViewModel @Inject constructor(
    private val messagingRepository: MessagingRepository,
    private val authenticationManager: AuthenticationManager,
    private val userRepository: com.app.ridelink.data.repository.UserRepository
) : ViewModel() {
    
    private val _uiState = MutableStateFlow(ChatUiState())
    val uiState: StateFlow<ChatUiState> = _uiState.asStateFlow()
    
    private var currentConversationId: String? = null
    
    init {
        // Get current user ID
        viewModelScope.launch {
            authenticationManager.currentUser.collect { user ->
                _uiState.value = _uiState.value.copy(currentUserId = user?.id)
            }
        }
    }
    
    /**
     * Load conversation and messages
     */
    fun loadConversation(conversationId: String) {
        Log.d("RideLink", "ChatViewModel: Loading conversation with ID: $conversationId")
        currentConversationId = conversationId
        _uiState.value = _uiState.value.copy(isLoading = true, error = null)
        
        viewModelScope.launch {
            try {
                val currentUserId = _uiState.value.currentUserId
                Log.d("RideLink", "ChatViewModel: Current user ID: $currentUserId")
                if (currentUserId != null) {
                    // Launch both flows concurrently
                    launch {
                        // Load conversation details - simplified approach
                        // For now, we'll just set loading to false since we don't have getConversationDetails
                        _uiState.value = _uiState.value.copy(
                            conversationDetails = null,
                            isLoading = false
                        )
                    }
                    
                    launch {
                        // Load messages
                        val messages = messagingRepository.getMessagesForConversation(conversationId)
                        Log.d("RideLink", "ChatViewModel: Loaded ${messages.size} messages for conversation $conversationId")
                        
                        // Convert Message to MessageWithSender by fetching sender info
                        val messagesWithSender = messages.map { message ->
                            val sender = userRepository.getUserById(message.senderId)
                            MessageWithSender(
                                id = message.id,
                                conversationId = message.conversationId,
                                senderId = message.senderId,
                                receiverId = message.receiverId,
                                content = message.content,
                                messageType = message.messageType,
                                timestamp = message.timestamp,
                                isRead = message.isRead,
                                isDelivered = message.isDelivered,
                                rideId = message.rideId,
                                senderName = sender?.displayName ?: "Unknown",
                                senderPhotoUrl = sender?.photoUrl
                            )
                        }
                        
                        _uiState.value = _uiState.value.copy(
                            messages = messagesWithSender,
                            isLoading = false
                        )
                    }
                    
                    // Mark messages as read
                    markMessagesAsRead()
                } else {
                    Log.e("RideLink", "ChatViewModel: User not authenticated")
                    _uiState.value = _uiState.value.copy(
                        error = "User not authenticated",
                        isLoading = false
                    )
                }
            } catch (e: Exception) {
                Log.e("RideLink", "ChatViewModel: Error loading conversation: ${e.message}", e)
                _uiState.value = _uiState.value.copy(
                    error = e.message ?: "Failed to load conversation",
                    isLoading = false
                )
            }
        }
    }
    
    /**
     * Send a text message
     */
    fun sendMessage(content: String) {
        val conversationId = currentConversationId ?: return
        val currentUserId = _uiState.value.currentUserId ?: return
        
        if (content.isBlank()) return
        
        _uiState.value = _uiState.value.copy(isSendingMessage = true)
        
        viewModelScope.launch {
            try {
                val result = messagingRepository.sendMessage(
                    conversationId = conversationId,
                    senderId = currentUserId,
                    content = content.trim(),
                    messageType = MessageType.TEXT.name
                )
                
                result.fold(
                    onSuccess = {
                        _uiState.value = _uiState.value.copy(
                            isSendingMessage = false,
                            error = null
                        )
                        // Reload messages to show the new message
                        loadConversation(conversationId)
                    },
                    onFailure = { exception ->
                        Log.e("RideLink", "ChatViewModel: Error sending message: ${exception.message}", exception)
                        _uiState.value = _uiState.value.copy(
                            isSendingMessage = false,
                            error = exception.message ?: "Failed to send message"
                        )
                    }
                )
            } catch (e: Exception) {
                Log.e("RideLink", "ChatViewModel: Unexpected error sending message: ${e.message}", e)
                _uiState.value = _uiState.value.copy(
                    isSendingMessage = false,
                    error = e.message ?: "Failed to send message"
                )
            }
        }
    }
    
    /**
     * Send a location message
     */
    fun sendLocationMessage(latitude: Double, longitude: Double) {
        val conversationId = currentConversationId ?: return
        val currentUserId = _uiState.value.currentUserId ?: return
        
        _uiState.value = _uiState.value.copy(isSendingMessage = true)
        
        viewModelScope.launch {
            try {
                val locationContent = "Location: $latitude, $longitude"
                val result = messagingRepository.sendMessage(
                    conversationId = conversationId,
                    senderId = currentUserId,
                    content = locationContent,
                    messageType = MessageType.LOCATION.name
                )
                
                result.fold(
                    onSuccess = {
                        _uiState.value = _uiState.value.copy(
                            isSendingMessage = false,
                            error = null
                        )
                        // Reload messages to show the new message
                        loadConversation(conversationId)
                    },
                    onFailure = { exception ->
                        Log.e("RideLink", "ChatViewModel: Error sending location: ${exception.message}", exception)
                        _uiState.value = _uiState.value.copy(
                            isSendingMessage = false,
                            error = exception.message ?: "Failed to send location"
                        )
                    }
                )
            } catch (e: Exception) {
                Log.e("RideLink", "ChatViewModel: Unexpected error sending location: ${e.message}", e)
                _uiState.value = _uiState.value.copy(
                    isSendingMessage = false,
                    error = e.message ?: "Failed to send location"
                )
            }
        }
    }
    
    /**
     * Mark messages as read
     */
    private fun markMessagesAsRead() {
        val conversationId = currentConversationId ?: return
        val currentUserId = _uiState.value.currentUserId ?: return
        
        viewModelScope.launch {
            messagingRepository.markConversationAsRead(conversationId)
        }
    }
    
    /**
     * Clear error message
     */
    fun clearError() {
        _uiState.value = _uiState.value.copy(error = null)
    }
    
    /**
     * Create conversation with another user
     */
    fun createConversationWithUser(otherUserId: String, rideId: String? = null) {
        val currentUserId = _uiState.value.currentUserId ?: return
        
        _uiState.value = _uiState.value.copy(isLoading = true)
        
        viewModelScope.launch {
            val result = messagingRepository.createConversation(
                participant1Id = currentUserId,
                participant2Id = otherUserId,
                rideId = rideId
            )
            
            result.fold(
                onSuccess = { conversation ->
                    loadConversation(conversation.id)
                },
                onFailure = { exception ->
                    _uiState.value = _uiState.value.copy(
                        error = exception.message ?: "Failed to create conversation",
                        isLoading = false
                    )
                }
            )
        }
    }
    
    /**
     * Check if message is from current user
     */
    fun isMessageFromCurrentUser(message: MessageWithSender): Boolean {
        return message.senderId == _uiState.value.currentUserId
    }
    
    /**
     * Format message timestamp
     */
    fun formatMessageTime(timestamp: Long): String {
        val now = System.currentTimeMillis()
        val diff = now - timestamp
        
        return when {
            diff < 60_000 -> "Just now"
            diff < 3600_000 -> "${diff / 60_000}m ago"
            diff < 86400_000 -> "${diff / 3600_000}h ago"
            else -> {
                val date = java.util.Date(timestamp)
                java.text.SimpleDateFormat("MMM dd, HH:mm", java.util.Locale.getDefault()).format(date)
            }
        }
    }
}