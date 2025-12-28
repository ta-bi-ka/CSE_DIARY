import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { INTERESTS, ROLES, USER_STATUS } from '../config/constants.js';
import { deriveBatchFromStudentId, validateStudentId } from '../utils/validators.js';

const linkSchema = new mongoose.Schema(
  {
    website: String,
    linkedin: String,
    github: String,
    facebook: String,
    twitter: String,
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.STUDENT },
    status: { type: String, enum: Object.values(USER_STATUS), default: USER_STATUS.PENDING },
    studentId: {
      type: String,
      trim: true,
      validate: {
        validator: (v) => (!v ? true : validateStudentId(v)),
        message: 'Student ID must follow XX05XXX with serial 001-180',
      },
    },
    batch: { type: String, trim: true },
    about: { type: String, default: '' },
    headline: { type: String, default: '' },
    interests: { type: [String], enum: INTERESTS, default: [] },
    skills: { type: [String], default: [] },
    avatarUrl: { type: String },
    idCardUrl: { type: String },
    phone: { type: String },
    location: { type: String },
    links: { type: linkSchema, default: () => ({}) },
    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    blocked: { type: Boolean, default: false },
    refreshTokens: { type: [String], default: [] },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.pre('save', async function save(next) {
  if (this.studentId && !this.batch) {
    this.batch = deriveBatchFromStudentId(this.studentId) || undefined;
  }
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

userSchema.methods.matchPassword = async function matchPassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject({ versionKey: false });
  delete obj.password;
  delete obj.refreshTokens;
  return obj;
};

const User = mongoose.model('User', userSchema);

export default User;
