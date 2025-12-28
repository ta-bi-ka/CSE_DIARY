import mongoose from 'mongoose';
import { REACTION_TYPES } from '../config/constants.js';

const reactionSchema = new mongoose.Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: REACTION_TYPES, default: 'like' },
  },
  { timestamps: true }
);

reactionSchema.index({ post: 1, user: 1 }, { unique: true });

const Reaction = mongoose.model('Reaction', reactionSchema);

export default Reaction;
