/**
 * API Utility Module
 * Centralized API calls for all backend endpoints
 */

// Base URL from environment variable
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Helper function to handle API responses
const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || `API Error: ${response.status}`);
  }
  return response.json();
};

/**
 * Authentication API calls
 */
export const authAPI = {
  // Login user with email and password
  login: async (email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      credentials: 'include',
    });
    return handleResponse(response);
  },

  // Register new user
  register: async (data: any) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      formData.append(key, data[key]);
    });
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      body: formData,
      credentials: 'include',
    });
    return handleResponse(response);
  },

  // Get current user
  getMe: async (token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/auth/me`, {}, token);
    return handleResponse(response);
  },

  // Refresh access token using stored or provided refresh token
  refreshToken: async (refreshToken?: string) => {
    const token = refreshToken || localStorage.getItem('refreshToken');
    if (!token) {
      throw new Error('Refresh token is missing');
    }

    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: token }),
      credentials: 'include',
    });
    const result = await handleResponse(response);
    return result;
  },

  // Logout user
  logout: async (token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
    }, token);
    return handleResponse(response);
  },
};

// Helper to add Authorization header and retry once on 401 using refresh token
const fetchWithAuth = async (url: string, options: RequestInit = {}, token?: string) => {
  const tryFetch = async (authToken?: string) => {
    const mergedHeaders: HeadersInit = {
      ...(options.headers || {}),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    };

    return fetch(url, {
      ...options,
      headers: mergedHeaders,
      credentials: 'include',
    });
  };

  const initialToken = token || localStorage.getItem('accessToken') || undefined;
  let response = await tryFetch(initialToken);

  if (response.status !== 401) return response;

  const storedRefresh = localStorage.getItem('refreshToken');
  if (!storedRefresh) return response;

  try {
    const refreshResult = await authAPI.refreshToken(storedRefresh);
    const newAccessToken = refreshResult?.data?.data?.accessToken || refreshResult?.data?.accessToken;

    if (newAccessToken) {
      localStorage.setItem('accessToken', newAccessToken);
      response = await tryFetch(newAccessToken);
    }
  } catch (err) {
    // Swallow error and return original 401 response
  }

  return response;
};

/**
 * Posts API calls
 */
export const postsAPI = {
  // Get all posts with pagination (feed)
  getPosts: async (page = 1, limit = 10, token?: string) => {
    const headers: any = { 'Content-Type': 'application/json' };
    const response = await fetchWithAuth(
      `${API_BASE_URL}/posts/feed?page=${page}&limit=${limit}`,
      { headers },
      token
    );
    return handleResponse(response);
  },

  // Get single post by ID
  getPost: async (postId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/posts/${postId}`, {}, token);
    return handleResponse(response);
  },

  // Create a new post
  createPost: async (content: string, visibility = 'public', targetBatch?: string, token?: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, visibility, targetBatch }),
    }, token);
    return handleResponse(response);
  },

  // Update own post
  updatePost: async (postId: string, content: string, visibility = 'public', token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/posts/${postId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, visibility }),
    }, token);
    return handleResponse(response);
  },

  // Delete own post
  deletePost: async (postId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/posts/${postId}`, {
      method: 'DELETE',
    }, token);
    return handleResponse(response);
  },

  // Toggle like on post (like/unlike)
  likePost: async (postId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/posts/${postId}/like`, {
      method: 'POST',
    }, token);
    return handleResponse(response);
  },

  // Get users who liked a post
  getPostLikes: async (postId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/posts/${postId}/likes`, {}, token);
    return handleResponse(response);
  },

  // Add comment to post
  commentPost: async (postId: string, content: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/posts/${postId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    }, token);
    return handleResponse(response);
  },

  // Get comments for a post
  getPostComments: async (postId: string, page = 1, limit = 20, token: string) => {
    const response = await fetchWithAuth(
      `${API_BASE_URL}/posts/${postId}/comments?page=${page}&limit=${limit}`,
      {},
      token
    );
    return handleResponse(response);
  },

  // Delete own comment
  deleteComment: async (postId: string, commentId: string, token: string) => {
    const response = await fetchWithAuth(
      `${API_BASE_URL}/posts/${postId}/comments/${commentId}`,
      { method: 'DELETE' },
      token
    );
    return handleResponse(response);
  },

  // Get posts for specific batch
  getBatchPosts: async (batch: string, page = 1, limit = 10, token: string) => {
    const response = await fetchWithAuth(
      `${API_BASE_URL}/posts/batch/${batch}?page=${page}&limit=${limit}`,
      {},
      token
    );
    return handleResponse(response);
  },
};

/**
 * Users API calls
 */
export const usersAPI = {
  // Get user profile
  getProfile: async (userId: string, token?: string) => {
    const headers: any = {};
    const response = await fetchWithAuth(`${API_BASE_URL}/users/profile/${userId}`, {
      headers,
    }, token);
    return handleResponse(response);
  },

  // Update user profile
  updateProfile: async (data: any, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }, token);
    return handleResponse(response);
  },

  // Search users
  searchUsers: async (filters: any = {}, page = 1, limit = 20, token?: string) => {
    const queryParams = new URLSearchParams({
      ...filters,
      page: page.toString(),
      limit: limit.toString(),
    }).toString();
    const response = await fetchWithAuth(
      `${API_BASE_URL}/users/search?${queryParams}`,
      {},
      token
    );
    return handleResponse(response);
  },

  // Get users by batch
  getBatchUsers: async (batch: string, page = 1, limit = 20, token: string) => {
    const response = await fetchWithAuth(
      `${API_BASE_URL}/users/batch/${batch}?page=${page}&limit=${limit}`,
      {},
      token
    );
    return handleResponse(response);
  },

  // Get posts by specific user
  getUserPosts: async (userId: string, page = 1, limit = 10, token: string) => {
    const response = await fetchWithAuth(
      `${API_BASE_URL}/users/${userId}/posts?page=${page}&limit=${limit}`,
      {},
      token
    );
    return handleResponse(response);
  },
};

/**
 * Friends API calls
 */
export const friendsAPI = {
  // Get friends list
  getFriends: async (token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/friends`, {}, token);
    return handleResponse(response);
  },

  // Send friend request
  sendRequest: async (receiverId: string, message: string = '', token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/friends/request/${receiverId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    }, token);
    return handleResponse(response);
  },

  // Accept friend request
  acceptRequest: async (requestId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/friends/accept/${requestId}`, {
      method: 'PUT',
    }, token);
    return handleResponse(response);
  },

  // Reject friend request
  rejectRequest: async (requestId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/friends/reject/${requestId}`, {
      method: 'PUT',
    }, token);
    return handleResponse(response);
  },

  // Get received friend requests
  getReceivedRequests: async (token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/friends/requests/received`, {}, token);
    return handleResponse(response);
  },

  // Get sent friend requests
  getSentRequests: async (token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/friends/requests/sent`, {}, token);
    return handleResponse(response);
  },

  // Unfriend a user
  unfriend: async (friendId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/friends/${friendId}`, {
      method: 'DELETE',
    }, token);
    return handleResponse(response);
  },
};

/**
 * Chat API calls
 */
export const chatsAPI = {
  // Get all chats for logged-in user
  getChats: async (token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/chat`, {}, token);
    return handleResponse(response);
  },

  // Get unread message count
  getUnreadCount: async (token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/chat/unread-count`, {}, token);
    return handleResponse(response);
  },

  // Create or get existing chat with a user
  createOrGetChat: async (userId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/chat/${userId}`, {
      method: 'POST',
    }, token);
    return handleResponse(response);
  },

  // Get messages for a chat
  getMessages: async (chatId: string, page = 1, limit = 50, token: string) => {
    const response = await fetchWithAuth(
      `${API_BASE_URL}/chat/${chatId}/messages?page=${page}&limit=${limit}`,
      {},
      token
    );
    return handleResponse(response);
  },

  // Send a message in chat
  sendMessage: async (chatId: string, content: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/chat/${chatId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    }, token);
    return handleResponse(response);
  },

  // Mark message as read
  markAsRead: async (messageId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/chat/messages/${messageId}/read`, {
      method: 'PUT',
    }, token);
    return handleResponse(response);
  },
};

/**
 * Notifications API calls
 */
export const notificationsAPI = {
  // Get all notifications with pagination
  getNotifications: async (page = 1, limit = 20, token: string) => {
    const response = await fetchWithAuth(
      `${API_BASE_URL}/notifications?page=${page}&limit=${limit}`,
      {},
      token
    );
    return handleResponse(response);
  },

  // Get only unread notifications
  getUnreadNotifications: async (token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/notifications/unread`, {}, token);
    return handleResponse(response);
  },

  // Get unread notification count
  getUnreadCount: async (token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/notifications/unread-count`, {}, token);
    return handleResponse(response);
  },

  // Mark single notification as read
  markAsRead: async (notificationId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/notifications/${notificationId}/read`, {
      method: 'PUT',
    }, token);
    return handleResponse(response);
  },

  // Mark all notifications as read
  markAllAsRead: async (token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/notifications/mark-all-read`, {
      method: 'PUT',
    }, token);
    return handleResponse(response);
  },
};

/**
 * Alumni Session API calls
 */
export const sessionsAPI = {
  // Create alumni session (alumni only)
  createSession: async (data: any, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }, token);
    return handleResponse(response);
  },

  // Get all upcoming sessions
  getSessions: async (page = 1, limit = 10, token: string) => {
    const response = await fetchWithAuth(
      `${API_BASE_URL}/sessions?page=${page}&limit=${limit}`,
      {},
      token
    );
    return handleResponse(response);
  },

  // Get session details
  getSession: async (sessionId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/sessions/${sessionId}`, {}, token);
    return handleResponse(response);
  },

  // Update session (host only)
  updateSession: async (sessionId: string, data: any, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/sessions/${sessionId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }, token);
    return handleResponse(response);
  },

  // Cancel session (host only)
  cancelSession: async (sessionId: string, reason: string = '', token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/sessions/${sessionId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    }, token);
    return handleResponse(response);
  },

  // Register for session
  registerForSession: async (sessionId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/sessions/${sessionId}/register`, {
      method: 'POST',
    }, token);
    return handleResponse(response);
  },

  // Cancel session registration
  cancelRegistration: async (sessionId: string, reason: string = '', token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/sessions/${sessionId}/register`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    }, token);
    return handleResponse(response);
  },

  // Get registrations for session (host only)
  getSessionRegistrations: async (sessionId: string, token: string) => {
    const response = await fetchWithAuth(
      `${API_BASE_URL}/sessions/${sessionId}/registrations`,
      {},
      token
    );
    return handleResponse(response);
  },

  // Get user's registered sessions
  getMyRegisteredSessions: async (token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/sessions/my/registered`, {}, token);
    return handleResponse(response);
  },

  // Get sessions hosted by user (alumni only)
  getMyHostedSessions: async (token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/sessions/my/hosted`, {}, token);
    return handleResponse(response);
  },
};

/**
 * Admin API calls
 */
export const adminAPI = {
  // Get all pending user registrations
  getPendingUsers: async (token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/admin/pending-users`, {}, token);
    return handleResponse(response);
  },

  // Approve pending user
  approveUser: async (userId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/admin/approve-user/${userId}`, {
      method: 'PUT',
    }, token);
    return handleResponse(response);
  },

  // Reject pending user
  rejectUser: async (userId: string, reason: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/admin/reject-user/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    }, token);
    return handleResponse(response);
  },

  // Block/unblock user (toggle)
  blockUser: async (userId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/admin/block-user/${userId}`, {
      method: 'PUT',
    }, token);
    return handleResponse(response);
  },

  // Get all users with filters
  getUsers: async (filters: any = {}, page = 1, limit = 20, token: string) => {
    const queryParams = new URLSearchParams({
      ...filters,
      page: page.toString(),
      limit: limit.toString(),
    }).toString();
    const response = await fetchWithAuth(`${API_BASE_URL}/admin/users?${queryParams}`, {}, token);
    return handleResponse(response);
  },

  // Delete any post (admin moderation)
  deletePost: async (postId: string, token: string) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/admin/delete-post/${postId}`, {
      method: 'DELETE',
    }, token);
    return handleResponse(response);
  },
};
