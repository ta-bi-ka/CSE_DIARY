/*
 * Seed script to populate dummy data for CSE Diary backend
 */
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Load env
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Models
const User = require('../src/models/User');
const Post = require('../src/models/Post');
const Friendship = require('../src/models/Friendship');
const Reaction = require('../src/models/Reaction');
const Chat = require('../src/models/Chat');
const Message = require('../src/models/Message');
const AlumniSession = require('../src/models/AlumniSession');
const SessionRegistration = require('../src/models/SessionRegistration');
const Notification = require('../src/models/Notification');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cse_diary';

function getNextSaturday() {
  const d = new Date();
  const day = d.getDay(); // 0 Sun ... 6 Sat
  const daysUntilSat = (6 - day + 7) % 7 || 7; // next Saturday (at least one week ahead if today Sat)
  d.setDate(d.getDate() + daysUntilSat);
  d.setHours(10, 0, 0, 0);
  return d;
}

async function clearAll() {
  await Promise.all([
    User.deleteMany({}),
    Post.deleteMany({}),
    Friendship.deleteMany({}),
    Reaction.deleteMany({}),
    Chat.deleteMany({}),
    Message.deleteMany({}),
    AlumniSession.deleteMany({}),
    SessionRegistration.deleteMany({}),
    Notification.deleteMany({})
  ]);
}

async function createUsers() {
  const users = [];
  users.push(new User({
    name: 'Admin User',
    email: 'admin@cse.com',
    password: 'Admin@123',
    role: 'admin',
    status: 'approved',
    studentId: '2005001',
    idCardImage: 'uploads/idcards/admin.png',
    bio: 'System administrator',
  }));

  users.push(new User({
    name: 'Alumni Ashiq',
    email: 'ashiq.alumni@cse.com',
    password: 'Alumni@123',
    role: 'alumni',
    status: 'approved',
    studentId: '2105002',
    idCardImage: 'uploads/idcards/alumni.png',
    currentCompany: 'Tech Corp',
    jobTitle: 'Senior Engineer',
    graduationYear: '2025',
    location: 'Dhaka',
    interests: { ai: true, ml: true },
  }));

  users.push(new User({
    name: 'Student Shifa',
    email: 'shifa.student@cse.com',
    password: 'Student@123',
    role: 'student',
    status: 'approved',
    studentId: '2205003',
    idCardImage: 'uploads/idcards/student1.png',
    interests: { web: true },
  }));

  users.push(new User({
    name: 'Student Rafi',
    email: 'rafi.student@cse.com',
    password: 'Student@123',
    role: 'student',
    status: 'approved',
    studentId: '2205004',
    idCardImage: 'uploads/idcards/student2.png',
    interests: { cp: true },
  }));

  users.push(new User({
    name: 'Student Lima',
    email: 'lima.student@cse.com',
    password: 'Student@123',
    role: 'student',
    status: 'pending',
    studentId: '2205005',
    idCardImage: 'uploads/idcards/student3.png',
  }));

  const saved = await User.insertMany(users);
  return {
    admin: saved[0],
    alumni: saved[1],
    student1: saved[2],
    student2: saved[3],
    student3: saved[4],
  };
}

async function createFriendship(u1, u2) {
  const friendship = await Friendship.create({ user1: u1._id, user2: u2._id });
  // increment counters
  await User.findByIdAndUpdate(u1._id, { $inc: { friendsCount: 1 } });
  await User.findByIdAndUpdate(u2._id, { $inc: { friendsCount: 1 } });
  return friendship;
}

async function createPosts(users) {
  const posts = [];
  posts.push(new Post({
    author: users.alumni._id,
    content: 'Welcome to the CSE Diary! Alumni here to help.',
    visibility: 'public',
    images: [],
  }));
  posts.push(new Post({
    author: users.student1._id,
    content: 'Batch-only announcement: Hackathon this weekend!',
    visibility: 'batch',
  }));
  posts.push(new Post({
    author: users.student2._id,
    content: 'Friends-only note: Looking for project teammates.',
    visibility: 'friends',
  }));
  const saved = await Post.insertMany(posts);
  return saved;
}

async function addReaction(user, post) {
  // Like the post
  const ReactionModel = Reaction;
  let reaction = await ReactionModel.findOne({ user: user._id, post: post._id });
  if (!reaction) {
    reaction = await ReactionModel.create({ user: user._id, post: post._id, type: 'like' });
    await Post.findByIdAndUpdate(post._id, { $inc: { likesCount: 1 } });
  }
  return reaction;
}

async function createChatWithMessages(u1, u2) {
  const chat = await Chat.findOrCreate(u1._id, u2._id);
  const msgs = await Message.insertMany([
    { chat: chat._id, sender: u1._id, content: 'Hey! Ready for the hackathon?', messageType: 'text' },
    { chat: chat._id, sender: u2._id, content: 'Absolutely! Let\'s prepare our team.', messageType: 'text' },
  ]);
  await chat.updateLastMessage(msgs[msgs.length - 1]._id);
  return chat;
}

async function createAlumniSession(alumni, batch) {
  const sessionDate = getNextSaturday();
  const session = await AlumniSession.create({
    host: alumni._id,
    title: 'Career Guidance Session',
    description: 'Discussing career paths and interview prep.',
    topic: 'Career Guidance',
    sessionDate,
    startTime: '10:00',
    endTime: '12:00',
    duration: 120,
    mode: 'online',
    meetingLink: 'https://meet.example.com/cse-career',
    targetAudience: 'specific_batch',
    targetBatch: batch,
    maxParticipants: 100,
    tags: ['career', 'interview']
  });
  return session;
}

async function registerStudentsToSession(session, ...students) {
  const regs = [];
  for (const s of students) {
    try {
      const reg = await SessionRegistration.registerUser(session._id, s._id);
      regs.push(reg);
    } catch (e) {
      // ignore if registration closed or duplicate
    }
  }
  return regs;
}

async function main() {
  console.log('Connecting to MongoDB:', MONGO_URI);
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

  try {
    console.log('Clearing existing data...');
    await clearAll();

    console.log('Creating users...');
    const users = await createUsers();

    console.log('Creating friendship between students...');
    await createFriendship(users.student1, users.student2);

    console.log('Creating posts...');
    const posts = await createPosts(users);

    console.log('Adding reactions...');
    await addReaction(users.student1, posts[0]);
    await addReaction(users.student2, posts[0]);

    console.log('Creating chat and messages...');
    await createChatWithMessages(users.student1, users.student2);

    console.log('Creating alumni session...');
    const session = await createAlumniSession(users.alumni, users.student1.batch);

    console.log('Registering students to session...');
    await registerStudentsToSession(session, users.student1, users.student2);

    console.log('Seed data created successfully.');
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected.');
  }
}

if (require.main === module) {
  main();
}
