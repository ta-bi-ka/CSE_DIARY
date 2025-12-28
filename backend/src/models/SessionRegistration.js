const mongoose = require('mongoose');

/**
 * SessionRegistration Model
 * Represents user registrations for alumni sessions
 */
const sessionRegistrationSchema = new mongoose.Schema({
  // ==================== BASIC INFORMATION ====================
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AlumniSession',
    required: [true, 'Session reference is required']
  },
  
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required']
  },
  
  // ==================== REGISTRATION STATUS ====================
  status: {
    type: String,
    enum: {
      values: ['registered', 'attended', 'absent', 'cancelled'],
      message: 'Status must be registered, attended, absent, or cancelled'
    },
    default: 'registered'
  },
  
  // ==================== ATTENDANCE ====================
  attended: {
    type: Boolean,
    default: false
  },
  
  attendanceMarkedAt: {
    type: Date
  },
  
  // ==================== CANCELLATION ====================
  cancelledAt: {
    type: Date
  },
  
  cancellationReason: {
    type: String,
    trim: true
  },
  
  // ==================== NOTES ====================
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  
  questions: [{
    question: String,
    askedAt: {
      type: Date,
      default: Date.now
    }
  }]
  
}, {
  timestamps: true
});

// ==================== INDEXES ====================
// One user can only register once per session
sessionRegistrationSchema.index({ session: 1, user: 1 }, { unique: true });
sessionRegistrationSchema.index({ session: 1, status: 1 });
sessionRegistrationSchema.index({ user: 1, status: 1 });

// ==================== INSTANCE METHODS ====================

/**
 * Cancel registration
 * @param {String} reason
 */
sessionRegistrationSchema.methods.cancelRegistration = async function(reason) {
  this.status = 'cancelled';
  this.cancelledAt = new Date();
  this.cancellationReason = reason;
  await this.save();
  
  // Decrement registered count in session
  const AlumniSession = mongoose.model('AlumniSession');
  await AlumniSession.findByIdAndUpdate(
    this.session,
    { $inc: { registeredCount: -1 } }
  );
  
  return this;
};

/**
 * Mark attendance
 * @param {Boolean} attended
 */
sessionRegistrationSchema.methods.markAttendance = async function(attended = true) {
  this.attended = attended;
  this.status = attended ? 'attended' : 'absent';
  this.attendanceMarkedAt = new Date();
  return await this.save();
};

// ==================== STATIC METHODS ====================

/**
 * Register user for session
 * @param {ObjectId} sessionId
 * @param {ObjectId} userId
 * @returns {SessionRegistration}
 */
sessionRegistrationSchema.statics.registerUser = async function(sessionId, userId) {
  // Check if session exists and is open
  const AlumniSession = mongoose.model('AlumniSession');
  const session = await AlumniSession.findById(sessionId);
  
  if (!session) {
    throw new Error('Session not found');
  }
  
  if (!session.isRegistrationOpen()) {
    throw new Error('Registration is closed for this session');
  }
  
  // Check if already registered
  const existingRegistration = await this.findOne({
    session: sessionId,
    user: userId,
    status: { $ne: 'cancelled' }
  });
  
  if (existingRegistration) {
    throw new Error('Already registered for this session');
  }
  
  // Create registration
  const registration = await this.create({
    session: sessionId,
    user: userId
  });
  
  // Increment registered count
  await AlumniSession.findByIdAndUpdate(
    sessionId,
    { $inc: { registeredCount: 1 } }
  );
  
  // Create notification for host
  const Notification = mongoose.model('Notification');
  await Notification.create({
    recipient: session.host,
    sender: userId,
    type: 'session_registration',
    message: 'registered for your session',
    relatedModel: 'AlumniSession',
    relatedId: sessionId
  });
  
  return registration;
};

/**
 * Get registrations for a session
 * @param {ObjectId} sessionId
 * @returns {Query}
 */
sessionRegistrationSchema.statics.getSessionRegistrations = function(sessionId) {
  return this.find({ 
    session: sessionId,
    status: { $ne: 'cancelled' }
  })
    .populate('user', 'name profilePicture studentId batch role')
    .sort({ createdAt: 1 });
};

/**
 * Get user's registered sessions
 * @param {ObjectId} userId
 * @returns {Query}
 */
sessionRegistrationSchema.statics.getUserRegistrations = function(userId) {
  return this.find({ 
    user: userId,
    status: { $ne: 'cancelled' }
  })
    .populate('session')
    .sort({ createdAt: -1 });
};

/**
 * Check if user is registered for session
 * @param {ObjectId} sessionId
 * @param {ObjectId} userId
 * @returns {Boolean}
 */
sessionRegistrationSchema.statics.isUserRegistered = async function(sessionId, userId) {
  const registration = await this.findOne({
    session: sessionId,
    user: userId,
    status: { $ne: 'cancelled' }
  });
  
  return !!registration;
};

const SessionRegistration = mongoose.model('SessionRegistration', sessionRegistrationSchema);

module.exports = SessionRegistration;
