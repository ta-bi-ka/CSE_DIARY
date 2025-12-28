// Dummy data for CSE Diary

export interface User {
  id: string;
  name: string;
  studentId: string;
  avatar: string;
  isOnline: boolean;
  batch: string;
}

export interface Post {
  id: string;
  author: User;
  content: string;
  timestamp: string;
  likes: number;
  loves: number;
  supports: number;
  comments: Comment[];
  userReaction?: 'like' | 'love' | 'support' | null;
}

export interface Comment {
  id: string;
  author: User;
  content: string;
  timestamp: string;
}

export interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: string;
}

export interface Community {
  id: string;
  name: string;
  batch: string;
  description: string;
  memberCount: number;
  members: User[];
  posts: Post[];
}

// Dummy Users
export const users: User[] = [
  { id: '1', name: 'MD Atikuzzaman', studentId: '2405096', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=atik', isOnline: true, batch: '2024' },
  { id: '2', name: 'Fatima Rahman', studentId: '2405023', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=fatima', isOnline: true, batch: '2024' },
  { id: '3', name: 'Ahmed Hassan', studentId: '2305045', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ahmed', isOnline: false, batch: '2023' },
  { id: '4', name: 'Nadia Islam', studentId: '2205078', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=nadia', isOnline: true, batch: '2022' },
  { id: '5', name: 'Karim Uddin', studentId: '2105034', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=karim', isOnline: false, batch: '2021' },
  { id: '6', name: 'Sara Ahmed', studentId: '2405089', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sara', isOnline: true, batch: '2024' },
  { id: '7', name: 'Imran Khan', studentId: '2305012', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=imran', isOnline: true, batch: '2023' },
  { id: '8', name: 'Rashida Begum', studentId: '2205056', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rashida', isOnline: false, batch: '2022' },
];

// Current logged in user
export const currentUser: User = users[0];

// Dummy Posts
export const posts: Post[] = [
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
      { id: 'c2', author: users[0], content: 'I can help you with that! DM me if you need assistance.', timestamp: '45 mins ago' },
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

// Dummy Messages for CSEChat
export const chatMessages: Record<string, Message[]> = {
  '2': [
    { id: 'm1', senderId: '2', content: 'Hey! Did you finish the assignment?', timestamp: '10:30 AM' },
    { id: 'm2', senderId: '1', content: 'Almost done! Just fixing some bugs.', timestamp: '10:32 AM' },
    { id: 'm3', senderId: '2', content: 'Nice! Can we discuss the algorithm part later?', timestamp: '10:33 AM' },
    { id: 'm4', senderId: '1', content: 'Sure! I\'ll be free after 3 PM', timestamp: '10:35 AM' },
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

// Dummy Communities
export const communities: Community[] = [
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
        likes: 45,
        loves: 20,
        supports: 15,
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
        likes: 67,
        loves: 12,
        supports: 34,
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
        likes: 34,
        loves: 8,
        supports: 22,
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
        likes: 78,
        loves: 25,
        supports: 40,
        userReaction: null,
        comments: [],
      },
    ],
  },
];
