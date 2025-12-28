/**
 * ============================================================
 * CSE DIARY - MAIN JAVASCRIPT FILE
 * ============================================================
 * A Facebook-like social networking platform for CSE students
 * 
 * This file contains:
 * 1. Dummy Data (users, posts, messages, communities)
 * 2. Utility Functions
 * 3. Component Renderers
 * 4. Event Handlers
 * 5. Page Initializers
 * ============================================================
 */

// ============================================================
// 1. DUMMY DATA
// ============================================================

/**
 * Array of dummy users representing CSE students
 * Each user has: id, name, studentId, avatar, isOnline status, and batch year
 */
const users = [
  { id: '1', name: 'MD Atikuzzaman', studentId: '2405096', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=atik', isOnline: true, batch: '2024' },
  { id: '2', name: 'Fatima Rahman', studentId: '2405023', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=fatima', isOnline: true, batch: '2024' },
  { id: '3', name: 'Ahmed Hassan', studentId: '2305045', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ahmed', isOnline: false, batch: '2023' },
  { id: '4', name: 'Nadia Islam', studentId: '2205078', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=nadia', isOnline: true, batch: '2022' },
  { id: '5', name: 'Karim Uddin', studentId: '2105034', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=karim', isOnline: false, batch: '2021' },
  { id: '6', name: 'Sara Ahmed', studentId: '2405089', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sara', isOnline: true, batch: '2024' },
  { id: '7', name: 'Imran Khan', studentId: '2305012', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=imran', isOnline: true, batch: '2023' },
  { id: '8', name: 'Rashida Begum', studentId: '2205056', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rashida', isOnline: false, batch: '2022' },
];

// Current logged-in user (first user in the array)
const currentUser = users[0];

/**
 * Array of dummy posts for the feed
 * Each post has: id, author, content, timestamp, reaction counts, and comments
 */
const posts = [
  {
    id: '1',
    author: users[1],
    content: "Just finished the Data Structures assignment! 🎉 Who else is struggling with the binary tree implementation? Let's discuss in the comments!",
    timestamp: '2 hours ago',
    likes: 24,
    loves: 8,
    supports: 12,
    userReaction: null,
    comments: [
      { id: 'c1', author: users[2], content: 'Same here! The AVL rotation was tricky 😅', timestamp: '1 hour ago' },
      { id: 'c2', author: users[0], content: "I can help you with that! DM me if you need assistance.", timestamp: '45 mins ago' },
    ],
  },
  {
    id: '2',
    author: users[3],
    content: "Excited to announce that our CSE project 'Smart Campus' won the Best Innovation Award at the Inter-University Tech Fest! 🏆 Thanks to my amazing team!",
    timestamp: '5 hours ago',
    likes: 156,
    loves: 45,
    supports: 67,
    userReaction: 'love',
    comments: [
      { id: 'c3', author: users[4], content: 'Congratulations! Well deserved! 👏', timestamp: '4 hours ago' },
      { id: 'c4', author: users[5], content: 'This is amazing! So proud of our department!', timestamp: '3 hours ago' },
    ],
  },
  {
    id: '3',
    author: users[6],
    content: "Anyone else attending the AI/ML workshop next week? Looking for study partners to prepare for the hands-on session. #MachineLearning #CSE",
    timestamp: '8 hours ago',
    likes: 34,
    loves: 5,
    supports: 28,
    userReaction: null,
    comments: [
      { id: 'c5', author: users[7], content: "Count me in! Let's form a study group.", timestamp: '7 hours ago' },
    ],
  },
  {
    id: '4',
    author: users[4],
    content: "Pro tip for juniors: Start learning Git early! It's not just about version control, it's about collaboration. Here's a great resource I found helpful when I was in your shoes. 💻",
    timestamp: '1 day ago',
    likes: 89,
    loves: 12,
    supports: 45,
    userReaction: 'support',
    comments: [
      { id: 'c6', author: users[0], content: 'Thanks senior! This is really helpful.', timestamp: '23 hours ago' },
      { id: 'c7', author: users[1], content: 'Git has been a lifesaver for our group projects!', timestamp: '20 hours ago' },
    ],
  },
];

/**
 * Chat messages organized by friend's user ID
 * Each message has: id, senderId, content, and timestamp
 */
const chatMessages = {
  '2': [
    { id: 'm1', senderId: '2', content: 'Hey! Did you finish the assignment?', timestamp: '10:30 AM' },
    { id: 'm2', senderId: '1', content: 'Almost done! Just fixing some bugs.', timestamp: '10:32 AM' },
    { id: 'm3', senderId: '2', content: 'Nice! Can we discuss the algorithm part later?', timestamp: '10:33 AM' },
    { id: 'm4', senderId: '1', content: "Sure! I'll be free after 3 PM", timestamp: '10:35 AM' },
  ],
  '3': [
    { id: 'm5', senderId: '3', content: 'The lab session was intense today!', timestamp: '2:00 PM' },
    { id: 'm6', senderId: '1', content: 'Tell me about it! The networking practical was tough', timestamp: '2:05 PM' },
  ],
  '6': [
    { id: 'm7', senderId: '6', content: 'Are you joining the hackathon next month?', timestamp: '9:00 AM' },
    { id: 'm8', senderId: '1', content: 'Definitely! Looking for team members', timestamp: '9:15 AM' },
    { id: 'm9', senderId: '6', content: 'Count me in! 🚀', timestamp: '9:16 AM' },
  ],
};

/**
 * Array of communities (batch-based groups)
 * Each community has: id, name, batch, description, memberCount, members, and posts
 */
const communities = [
  {
    id: 'cse2024',
    name: 'CSE 2024',
    batch: '2024',
    description: 'Welcome freshers! This is the official community for CSE Batch 2024. Share resources, ask questions, and connect with your batchmates.',
    memberCount: 120,
    members: users.filter(u => u.batch === '2024'),
    posts: [
      {
        id: 'cp1',
        author: users[0],
        content: 'Welcome to all new members! Feel free to introduce yourselves. 👋',
        timestamp: '3 days ago',
        likes: 45, loves: 20, supports: 15,
        userReaction: null,
        comments: [],
      },
    ],
  },
  {
    id: 'cse2023',
    name: 'CSE 2023',
    batch: '2023',
    description: 'Batch 2023 community - Sharing knowledge, experiences, and opportunities.',
    memberCount: 115,
    members: users.filter(u => u.batch === '2023'),
    posts: [
      {
        id: 'cp2',
        author: users[6],
        content: 'Internship applications are open at XYZ Tech! Check the notice board.',
        timestamp: '1 day ago',
        likes: 67, loves: 12, supports: 34,
        userReaction: null,
        comments: [],
      },
    ],
  },
  {
    id: 'cse2022',
    name: 'CSE 2022',
    batch: '2022',
    description: 'Senior batch community - Mentoring juniors and sharing industry insights.',
    memberCount: 108,
    members: users.filter(u => u.batch === '2022'),
    posts: [
      {
        id: 'cp3',
        author: users[3],
        content: 'Resume review session this Friday at 4 PM. DM me if interested!',
        timestamp: '6 hours ago',
        likes: 34, loves: 8, supports: 22,
        userReaction: null,
        comments: [],
      },
    ],
  },
  {
    id: 'cse2021',
    name: 'CSE 2021',
    batch: '2021',
    description: 'Final year batch - Job hunting tips, thesis discussions, and farewell planning.',
    memberCount: 95,
    members: users.filter(u => u.batch === '2021'),
    posts: [
      {
        id: 'cp4',
        author: users[4],
        content: 'Alumni meetup scheduled for next month. Stay tuned for details!',
        timestamp: '2 days ago',
        likes: 78, loves: 25, supports: 40,
        userReaction: null,
        comments: [],
      },
    ],
  },
];

// ============================================================
// 2. UTILITY FUNCTIONS
// ============================================================

/**
 * Gets the current time formatted as HH:MM AM/PM
 * @returns {string} Formatted time string
 */
function getCurrentTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Gets a user by their ID
 * @param {string} userId - The user's ID
 * @returns {Object|undefined} The user object or undefined
 */
function getUserById(userId) {
  return users.find(u => u.id === userId);
}

/**
 * Gets a community by its ID
 * @param {string} communityId - The community's ID
 * @returns {Object|undefined} The community object or undefined
 */
function getCommunityById(communityId) {
  return communities.find(c => c.id === communityId);
}

/**
 * Gets URL parameters
 * @param {string} param - Parameter name
 * @returns {string|null} Parameter value or null
 */
function getUrlParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

// ============================================================
// 3. SVG ICONS (as strings for easy insertion)
// ============================================================

const icons = {
  home: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  chat: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  users: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  user: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  search: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  bell: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  send: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>',
  thumbsUp: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z"/></svg>',
  heart: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  star: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  messageCircle: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
  share: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>',
  moreHorizontal: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>',
  image: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
  video: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>',
  smile: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/></svg>',
  chevronDown: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  arrowLeft: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
  arrowRight: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  phone: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  videoCamera: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>',
  info: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
  camera: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>',
  edit: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>',
  mail: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
  graduationCap: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
  calendar: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>',
  mapPin: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
  link: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  settings: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
  plus: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
  logOut: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>',
  code: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  bookOpen: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
};

// ============================================================
// 4. POST REACTION HANDLERS
// ============================================================

/**
 * Handles reaction button clicks on posts
 * @param {string} postId - The post ID
 * @param {string} reactionType - Type of reaction (like, love, support)
 */
function handleReaction(postId, reactionType) {
  const post = posts.find(p => p.id === postId);
  if (!post) return;

  const btn = document.querySelector(`[data-post="${postId}"][data-reaction="${reactionType}"]`);
  const countEl = document.getElementById(`${reactionType}-count-${postId}`);

  // If already this reaction, remove it
  if (post.userReaction === reactionType) {
    post.userReaction = null;
    post[reactionType + 's']--;
    btn.classList.remove('active', reactionType);
  } else {
    // Remove old reaction if exists
    if (post.userReaction) {
      const oldBtn = document.querySelector(`[data-post="${postId}"][data-reaction="${post.userReaction}"]`);
      oldBtn.classList.remove('active', post.userReaction);
      post[post.userReaction + 's']--;
    }
    // Add new reaction
    post.userReaction = reactionType;
    post[reactionType + 's']++;
    btn.classList.add('active', reactionType);
  }

  // Update reaction count display
  updateReactionDisplay(postId);
}

/**
 * Updates the reaction count display for a post
 * @param {string} postId - The post ID
 */
function updateReactionDisplay(postId) {
  const post = posts.find(p => p.id === postId);
  if (!post) return;

  const total = post.likes + post.loves + post.supports;
  const countEl = document.getElementById(`reaction-count-${postId}`);
  if (countEl) {
    countEl.textContent = total;
  }
}

/**
 * Toggles comment section visibility
 * @param {string} postId - The post ID
 */
function toggleComments(postId) {
  const commentsSection = document.getElementById(`comments-${postId}`);
  if (commentsSection) {
    commentsSection.classList.toggle('hidden');
  }
}

// ============================================================
// 5. CHAT FUNCTIONS
// ============================================================

// Store for chat state
let currentChatFriend = null;
let localMessages = { ...chatMessages };

/**
 * Selects a friend to chat with
 * @param {string} friendId - The friend's user ID
 */
function selectChatFriend(friendId) {
  currentChatFriend = getUserById(friendId);
  
  // Update UI
  document.querySelectorAll('.conversation-item').forEach(item => {
    item.classList.remove('active');
  });
  document.querySelector(`[data-friend-id="${friendId}"]`)?.classList.add('active');

  // Show chat window on mobile
  const chatContainer = document.querySelector('.chat-container');
  if (chatContainer) {
    chatContainer.classList.remove('show-list');
    chatContainer.classList.add('show-window');
  }

  renderChatWindow();
}

/**
 * Renders the chat window for the selected friend
 */
function renderChatWindow() {
  if (!currentChatFriend) return;

  const headerEl = document.getElementById('chat-header');
  const messagesEl = document.getElementById('chat-messages');

  if (headerEl) {
    headerEl.innerHTML = `
      <div class="chat-user-info">
        <button class="back-btn" onclick="showChatList()">${icons.arrowLeft}</button>
        <div class="chat-user-avatar">
          <img src="${currentChatFriend.avatar}" alt="${currentChatFriend.name}">
          ${currentChatFriend.isOnline ? '<span class="online-indicator"></span>' : ''}
        </div>
        <div class="chat-user-details">
          <h3>${currentChatFriend.name}</h3>
          <p>${currentChatFriend.isOnline ? 'Active now' : 'Offline'}</p>
        </div>
      </div>
      <div class="chat-window-actions">
        <button>${icons.phone}</button>
        <button>${icons.videoCamera}</button>
        <button>${icons.info}</button>
      </div>
    `;
  }

  if (messagesEl) {
    const messages = localMessages[currentChatFriend.id] || [];
    
    if (messages.length === 0) {
      messagesEl.innerHTML = `
        <div class="chat-empty-state">
          <img src="${currentChatFriend.avatar}" alt="${currentChatFriend.name}">
          <h3>${currentChatFriend.name}</h3>
          <p>Start a conversation!</p>
        </div>
      `;
    } else {
      messagesEl.innerHTML = messages.map(msg => {
        const isSent = msg.senderId === currentUser.id;
        return `
          <div class="message ${isSent ? 'sent' : 'received'}">
            ${!isSent ? `<img src="${currentChatFriend.avatar}" alt="" class="message-avatar">` : ''}
            <div class="message-content">
              <div class="message-bubble">${msg.content}</div>
              <span class="message-time">${msg.timestamp}</span>
            </div>
          </div>
        `;
      }).join('');
      
      // Scroll to bottom
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  }
}

/**
 * Sends a new message
 */
function sendMessage() {
  const input = document.getElementById('message-input');
  if (!input || !input.value.trim() || !currentChatFriend) return;

  const newMessage = {
    id: `msg-${Date.now()}`,
    senderId: currentUser.id,
    content: input.value.trim(),
    timestamp: getCurrentTime(),
  };

  if (!localMessages[currentChatFriend.id]) {
    localMessages[currentChatFriend.id] = [];
  }
  localMessages[currentChatFriend.id].push(newMessage);

  input.value = '';
  renderChatWindow();
}

/**
 * Shows the chat list (mobile view)
 */
function showChatList() {
  const chatContainer = document.querySelector('.chat-container');
  if (chatContainer) {
    chatContainer.classList.remove('show-window');
    chatContainer.classList.add('show-list');
  }
}

// ============================================================
// 6. LOGIN HANDLER
// ============================================================

/**
 * Handles login form submission
 * @param {Event} e - Form submit event
 */
function handleLogin(e) {
  e.preventDefault();
  // No validation - directly redirect to home
  window.location.href = 'home.html';
}

// ============================================================
// 7. PAGE INITIALIZATION
// ============================================================

/**
 * Initialize page-specific functionality when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', function() {
  // Login page
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  // Chat page - select first friend by default
  const chatPage = document.querySelector('.chat-container');
  if (chatPage) {
    const friends = users.filter(u => u.id !== currentUser.id);
    if (friends.length > 0) {
      selectChatFriend(friends[0].id);
    }

    // Message input enter key handler
    const messageInput = document.getElementById('message-input');
    if (messageInput) {
      messageInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
          sendMessage();
        }
      });
    }
  }

  // Add reaction button event listeners
  document.querySelectorAll('.reaction-btn[data-post]').forEach(btn => {
    btn.addEventListener('click', function() {
      const postId = this.dataset.post;
      const reactionType = this.dataset.reaction;
      if (postId && reactionType) {
        handleReaction(postId, reactionType);
      }
    });
  });

  // Add comment toggle listeners
  document.querySelectorAll('.comment-toggle').forEach(btn => {
    btn.addEventListener('click', function() {
      const postId = this.dataset.post;
      if (postId) {
        toggleComments(postId);
      }
    });
  });
});

// Export for use in HTML if needed
window.CSEDiary = {
  users,
  currentUser,
  posts,
  chatMessages: localMessages,
  communities,
  icons,
  handleReaction,
  toggleComments,
  selectChatFriend,
  sendMessage,
  showChatList,
};
