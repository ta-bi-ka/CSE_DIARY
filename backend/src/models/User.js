const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Model
 * Represents students, alumni, and admins in the CSE Diary system
 */
const userSchema = new mongoose.Schema({
  // ==================== BASIC INFORMATION ====================
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't include password in queries by default
  },
  
  // ==================== ROLE & STATUS ====================
  role: {
    type: String,
    enum: {
      values: ['student', 'alumni', 'admin'],
      message: 'Role must be student, alumni, or admin'
    },
    default: 'student'
  },
  
  status: {
    type: String,
    enum: {
      values: ['pending', 'approved', 'rejected'],
      message: 'Status must be pending, approved, or rejected'
    },
    default: 'pending'
  },
  
  rejectionReason: {
    type: String,
    trim: true
  },
  
  // ==================== PROFILE INFORMATION ====================
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot exceed 500 characters'],
    default: ''
  },
  
  profilePicture: {
    type: String,
    default: 'default-avatar.png'
  },
  
  studentId: {
    type: String,
    required: [true, 'Student ID is required'],
    unique: true,
    trim: true,
    uppercase: true,
    match: [/^\d{2}05\d{3}$/, 'Student ID must follow format XX05XXX']
  },
  
  batch: {
    type: String // Will be auto-extracted from studentId (e.g., "2020")
  },
  
  idCardImage: {
    type: String, // Path to uploaded BUET ID card image (optional)
    default: ''
  },
  
  // ==================== CONTACT INFORMATION ====================
  phoneNumber: {
    type: String,
    trim: true
  },
  
  linkedinUrl: {
    type: String,
    trim: true
  },
  
  githubUrl: {
    type: String,
    trim: true
  },
  
  // ==================== INTERESTS (CHECKBOXES) ====================
  interests: {
    cp: { 
      type: Boolean, 
      default: false 
    }, // Competitive Programming
    
    web: { 
      type: Boolean, 
      default: false 
    }, // Web Development
    
    ai: { 
      type: Boolean, 
      default: false 
    }, // Artificial Intelligence
    
    ml: { 
      type: Boolean, 
      default: false 
    }, // Machine Learning
    
    appDev: { 
      type: Boolean, 
      default: false 
    }, // App Development
    
    gameDev: { 
      type: Boolean, 
      default: false 
    } // Game Development
  },
  
  // ==================== ALUMNI-SPECIFIC FIELDS ====================
  currentCompany: {
    type: String,
    trim: true
  },
  
  jobTitle: {
    type: String,
    trim: true
  },
  
  graduationYear: {
    type: String,
    trim: true
  },
  
  location: {
    type: String,
    trim: true
  },
  
  // ==================== SESSION MANAGEMENT ====================
  refreshToken: {
    type: String,
    select: false
  },
  
  // ==================== STATISTICS ====================
  friendsCount: {
    type: Number,
    default: 0
  },
  
  postsCount: {
    type: Number,
    default: 0
  },
  
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

// ==================== INDEXES FOR PERFORMANCE ====================
userSchema.index({ email: 1 });
userSchema.index({ studentId: 1 });
userSchema.index({ batch: 1 });
userSchema.index({ role: 1, status: 1 });
userSchema.index({ name: 'text' }); // Text search on name

// ==================== MIDDLEWARE ====================

/**
 * Pre-save middleware: Hash password before saving to database
 */
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Pre-save middleware: Auto-extract batch from studentId
 */
userSchema.pre('save', function(next) {
  if (this.studentId && !this.batch) {
    // Extract batch from studentId format: XX05XXX
    // First two digits represent the admission year (e.g., 20 for 2020)
    const yearPrefix = this.studentId.substring(0, 2);
    this.batch = `20${yearPrefix}`; // Converts "20" to "2020"
  }
  next();
});

// ==================== INSTANCE METHODS ====================

/**
 * Compare entered password with hashed password in database
 * @param {String} candidatePassword - Password entered by user
 * @returns {Boolean} - True if passwords match
 */
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

/**
 * Get public profile (exclude sensitive fields)
 * @returns {Object} - Public user profile
 */
userSchema.methods.getPublicProfile = function() {
  const user = this.toObject();
  delete user.password;
  delete user.refreshToken;
  delete user.__v;
  return user;
};

/**
 * Check if user is approved
 * @returns {Boolean}
 */
userSchema.methods.isApproved = function() {
  return this.status === 'approved';
};

/**
 * Check if user is admin
 * @returns {Boolean}
 */
userSchema.methods.isAdmin = function() {
  return this.role === 'admin';
};

/**
 * Check if user is alumni
 * @returns {Boolean}
 */
userSchema.methods.isAlumni = function() {
  return this.role === 'alumni';
};

// ==================== STATIC METHODS ====================

/**
 * Find approved users only
 * @returns {Query}
 */
userSchema.statics.findApproved = function() {
  return this.find({ status: 'approved' });
};

/**
 * Find pending users
 * @returns {Query}
 */
userSchema.statics.findPending = function() {
  return this.find({ status: 'pending' });
};

/**
 * Search users by name
 * @param {String} searchTerm
 * @returns {Query}
 */
userSchema.statics.searchByName = function(searchTerm) {
  return this.find({
    $text: { $search: searchTerm },
    status: 'approved'
  });
};

const User = mongoose.model('User', userSchema);

module.exports = User;
