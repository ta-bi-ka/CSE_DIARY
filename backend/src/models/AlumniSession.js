const mongoose = require('mongoose');

/**
 * AlumniSession Model
 * Represents weekend sessions hosted by alumni
 */
const alumniSessionSchema = new mongoose.Schema({
  // ==================== BASIC INFORMATION ====================
  host: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Host is required']
  },
  
  title: {
    type: String,
    required: [true, 'Session title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  
  description: {
    type: String,
    required: [true, 'Session description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  
  // ==================== SESSION DETAILS ====================
  topic: {
    type: String,
    required: [true, 'Topic is required'],
    trim: true
  },
  
  sessionDate: {
    type: Date,
    required: [true, 'Session date is required']
  },
  
  startTime: {
    type: String, // Format: "HH:MM" (24-hour format)
    required: [true, 'Start time is required']
  },
  
  endTime: {
    type: String, // Format: "HH:MM"
    required: [true, 'End time is required']
  },
  
  duration: {
    type: Number, // Duration in minutes
    required: [true, 'Duration is required']
  },
  
  // ==================== CAPACITY ====================
  maxParticipants: {
    type: Number,
    default: 50,
    min: [1, 'Must allow at least 1 participant']
  },
  
  registeredCount: {
    type: Number,
    default: 0
  },
  
  // ==================== LOCATION/PLATFORM ====================
  mode: {
    type: String,
    enum: {
      values: ['online', 'offline', 'hybrid'],
      message: 'Mode must be online, offline, or hybrid'
    },
    default: 'online'
  },
  
  venue: {
    type: String, // Physical location for offline/hybrid
    trim: true
  },
  
  meetingLink: {
    type: String, // Zoom/Meet link for online sessions
    trim: true
  },
  
  // ==================== TARGETING ====================
  targetAudience: {
    type: String,
    enum: {
      values: ['all', 'students', 'specific_batch'],
      message: 'Target audience must be all, students, or specific_batch'
    },
    default: 'all'
  },
  
  targetBatch: {
    type: String, // Only if targetAudience is 'specific_batch'
    trim: true
  },
  
  // ==================== STATUS ====================
  status: {
    type: String,
    enum: {
      values: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      message: 'Status must be upcoming, ongoing, completed, or cancelled'
    },
    default: 'upcoming'
  },
  
  cancellationReason: {
    type: String,
    trim: true
  },
  
  // ==================== ADDITIONAL INFO ====================
  prerequisites: [{
    type: String
  }],
  
  resources: [{
    title: String,
    url: String
  }],
  
  tags: [{
    type: String,
    trim: true
  }]
  
}, {
  timestamps: true
});

// ==================== INDEXES ====================
alumniSessionSchema.index({ host: 1, sessionDate: -1 });
alumniSessionSchema.index({ sessionDate: 1, status: 1 });
alumniSessionSchema.index({ status: 1, sessionDate: 1 });
alumniSessionSchema.index({ topic: 'text', title: 'text' });

// ==================== VALIDATION ====================

/**
 * Validate that session is on weekend (Saturday or Sunday)
 */
alumniSessionSchema.pre('save', function(next) {
  if (this.sessionDate) {
    const dayOfWeek = new Date(this.sessionDate).getDay();
    // 0 = Sunday, 6 = Saturday
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      return next(new Error('Alumni sessions must be scheduled on weekends (Saturday or Sunday)'));
    }
  }
  next();
});

/**
 * Validate that host is alumni
 */
alumniSessionSchema.pre('save', async function(next) {
  if (this.isNew && this.host) {
    try {
      const User = mongoose.model('User');
      const host = await User.findById(this.host);
      
      if (!host) {
        return next(new Error('Host not found'));
      }
      
      if (host.role !== 'alumni') {
        return next(new Error('Only alumni can host sessions'));
      }
      
      if (host.status !== 'approved') {
        return next(new Error('Only approved alumni can host sessions'));
      }
    } catch (error) {
      return next(error);
    }
  }
  next();
});

// ==================== INSTANCE METHODS ====================

/**
 * Check if session is full
 * @returns {Boolean}
 */
alumniSessionSchema.methods.isFull = function() {
  return this.registeredCount >= this.maxParticipants;
};

/**
 * Check if registration is open
 * @returns {Boolean}
 */
alumniSessionSchema.methods.isRegistrationOpen = function() {
  const now = new Date();
  return this.status === 'upcoming' && 
         this.sessionDate > now && 
         !this.isFull();
};

/**
 * Cancel session
 * @param {String} reason
 */
alumniSessionSchema.methods.cancel = async function(reason) {
  this.status = 'cancelled';
  this.cancellationReason = reason;
  return await this.save();
};

/**
 * Mark session as completed
 */
alumniSessionSchema.methods.markCompleted = async function() {
  this.status = 'completed';
  return await this.save();
};

// ==================== STATIC METHODS ====================

/**
 * Get upcoming sessions
 * @param {Number} page
 * @param {Number} limit
 * @returns {Query}
 */
alumniSessionSchema.statics.getUpcomingSessions = function(page = 1, limit = 10) {
  const skip = (page - 1) * limit;
  
  return this.find({ 
    status: 'upcoming',
    sessionDate: { $gte: new Date() }
  })
    .sort({ sessionDate: 1 })
    .skip(skip)
    .limit(limit)
    .populate('host', 'name profilePicture studentId batch currentCompany jobTitle');
};

/**
 * Get sessions by host
 * @param {ObjectId} hostId
 * @returns {Query}
 */
alumniSessionSchema.statics.getSessionsByHost = function(hostId) {
  return this.find({ host: hostId })
    .sort({ sessionDate: -1 })
    .populate('host', 'name profilePicture studentId batch currentCompany jobTitle');
};

/**
 * Get sessions for specific batch
 * @param {String} batch
 * @returns {Query}
 */
alumniSessionSchema.statics.getSessionsForBatch = function(batch) {
  return this.find({
    status: 'upcoming',
    sessionDate: { $gte: new Date() },
    $or: [
      { targetAudience: 'all' },
      { targetAudience: 'students' },
      { targetAudience: 'specific_batch', targetBatch: batch }
    ]
  })
    .sort({ sessionDate: 1 })
    .populate('host', 'name profilePicture studentId batch currentCompany jobTitle');
};

const AlumniSession = mongoose.model('AlumniSession', alumniSessionSchema);

module.exports = AlumniSession;
