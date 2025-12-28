/**
 * API USAGE EXAMPLE COMPONENT
 * 
 * This component demonstrates how to correctly extract data from backend API responses.
 * 
 * CRITICAL: Backend returns data in this structure:
 * {
 *   "success": true,
 *   "message": "Success message",
 *   "data": {
 *     // ACTUAL DATA IS HERE
 *   }
 * }
 * 
 * ALWAYS access: response.data.data (NOT response.data)
 */

import { useState, useEffect } from 'react';
import { postsAPI, usersAPI, friendsAPI, notificationsAPI } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

const ApiUsageExample = () => {
  const { token } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [friends, setFriends] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  /**
   * EXAMPLE 1: Fetching Posts
   * Backend returns: { success, message, data: { posts, pagination } }
   */
  const fetchPosts = async () => {
    try {
      const response = await postsAPI.getPosts(1, 10, token || undefined);
      
      // ✅ CORRECT: Extract from response.data.data
      const postsData = response?.data?.data?.posts || [];
      setPosts(postsData);
      
      // ❌ WRONG: response.data (this is just { posts, pagination })
      // ❌ WRONG: response.data.posts (missing .data nesting)
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    }
  };

  /**
   * EXAMPLE 2: Creating a Post
   * Backend returns: { success, message, data: { post } }
   */
  const createPost = async (content: string) => {
    if (!token) return;
    
    try {
      const response = await postsAPI.createPost(content, 'public', undefined, token);
      
      // ✅ CORRECT: Extract post from response.data.data
      const newPost = response?.data?.data?.post || response?.data?.data;
      
      // Add to existing posts
      setPosts([newPost, ...posts]);
    } catch (error) {
      console.error('Failed to create post:', error);
    }
  };

  /**
   * EXAMPLE 3: Liking a Post
   * Backend returns: { success, message, data: { action, likesCount } }
   */
  const likePost = async (postId: string) => {
    if (!token) return;
    
    try {
      const response = await postsAPI.likePost(postId, token);
      
      // ✅ CORRECT: Extract from response.data.data
      const action = response?.data?.data?.action; // 'liked' or 'unliked'
      const likesCount = response?.data?.data?.likesCount;
      
      console.log(`Post ${action}, new count: ${likesCount}`);
    } catch (error) {
      console.error('Failed to like post:', error);
    }
  };

  /**
   * EXAMPLE 4: Fetching User Profile
   * Backend returns: { success, message, data: { user, areFriends, mutualFriendsCount } }
   */
  const fetchUserProfile = async (userId: string) => {
    if (!token) return;
    
    try {
      const response = await usersAPI.getProfile(userId, token);
      
      // ✅ CORRECT: Extract from response.data.data
      const user = response?.data?.data?.user;
      const areFriends = response?.data?.data?.areFriends;
      const mutualFriendsCount = response?.data?.data?.mutualFriendsCount;
      
      console.log('User:', user);
      console.log('Are friends:', areFriends);
      console.log('Mutual friends:', mutualFriendsCount);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    }
  };

  /**
   * EXAMPLE 5: Searching Users
   * Backend returns: { success, message, data: { users, pagination } }
   */
  const searchUsers = async (query: string) => {
    if (!token) return;
    
    try {
      const response = await usersAPI.searchUsers({ q: query }, 1, 20, token);
      
      // ✅ CORRECT: Extract from response.data.data
      const usersData = response?.data?.data?.users || [];
      const pagination = response?.data?.data?.pagination;
      
      setUsers(usersData);
      console.log('Pagination:', pagination);
    } catch (error) {
      console.error('Failed to search users:', error);
    }
  };

  /**
   * EXAMPLE 6: Getting Friends List
   * Backend returns: { success, message, data: { friends, count } }
   */
  const fetchFriends = async () => {
    if (!token) return;
    
    try {
      const response = await friendsAPI.getFriends(token);
      
      // ✅ CORRECT: Extract from response.data.data
      const friendsData = response?.data?.data?.friends || [];
      const count = response?.data?.data?.count || 0;
      
      setFriends(friendsData);
      console.log(`Total friends: ${count}`);
    } catch (error) {
      console.error('Failed to fetch friends:', error);
    }
  };

  /**
   * EXAMPLE 7: Getting Notifications
   * Backend returns: { success, message, data: { notifications, unreadCount, pagination } }
   */
  const fetchNotifications = async () => {
    if (!token) return;
    
    try {
      const response = await notificationsAPI.getNotifications(1, 20, token);
      
      // ✅ CORRECT: Extract from response.data.data
      const notificationsData = response?.data?.data?.notifications || [];
      const unreadCount = response?.data?.data?.unreadCount || 0;
      
      setNotifications(notificationsData);
      console.log(`Unread notifications: ${unreadCount}`);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  /**
   * EXAMPLE 8: Sending Friend Request
   * Backend returns: { success, message, data: { friendRequest } }
   */
  const sendFriendRequest = async (userId: string) => {
    if (!token) return;
    
    try {
      const response = await friendsAPI.sendRequest(userId, 'Hi! Let\'s connect.', token);
      
      // ✅ CORRECT: Extract from response.data.data
      const friendRequest = response?.data?.data?.friendRequest;
      
      console.log('Friend request sent:', friendRequest);
    } catch (error) {
      console.error('Failed to send friend request:', error);
    }
  };

  /**
   * EXAMPLE 9: Handling Success/Error Messages
   * All backend responses include success flag and message
   */
  const handleApiResponse = async () => {
    try {
      const response = await postsAPI.getPosts(1, 10, token || undefined);
      
      // Check success flag
      if (response.success) {
        // ✅ Show success message to user
        console.log('Success:', response.message);
        
        // Extract data
        const posts = response?.data?.data?.posts || [];
        setPosts(posts);
      } else {
        // ❌ Handle error
        console.error('Error:', response.message);
      }
    } catch (error: any) {
      // Handle network or other errors
      console.error('Failed:', error.message);
    }
  };

  /**
   * COMMON PATTERNS SUMMARY:
   * 
   * 1. Single item response:
   *    response?.data?.data?.user
   *    response?.data?.data?.post
   *    response?.data?.data?.friendRequest
   * 
   * 2. List response:
   *    response?.data?.data?.posts || []
   *    response?.data?.data?.users || []
   *    response?.data?.data?.friends || []
   * 
   * 3. Count response:
   *    response?.data?.data?.count || 0
   *    response?.data?.data?.unreadCount || 0
   * 
   * 4. Pagination response:
   *    response?.data?.data?.pagination
   * 
   * 5. Always use optional chaining (?.) to avoid errors
   * 6. Always provide fallback values (|| [] or || 0)
   */

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">API Usage Examples</h1>
      <p className="text-sm text-muted-foreground mb-4">
        Check the component source code and browser console for examples
      </p>
      
      <div className="space-y-2">
        <button onClick={fetchPosts} className="btn">Fetch Posts</button>
        <button onClick={() => createPost('Test post')} className="btn">Create Post</button>
        <button onClick={fetchFriends} className="btn">Fetch Friends</button>
        <button onClick={fetchNotifications} className="btn">Fetch Notifications</button>
      </div>
      
      <div className="mt-4">
        <p>Posts count: {posts.length}</p>
        <p>Friends count: {friends.length}</p>
        <p>Notifications count: {notifications.length}</p>
      </div>
    </div>
  );
};

export default ApiUsageExample;
