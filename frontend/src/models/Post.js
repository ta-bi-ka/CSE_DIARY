import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, trim: true },
    mediaUrls: { type: [String], default: [] },
    batch: { type: String, trim: true },
    visibility: { type: String, enum: ['public', 'friends', 'batch'], default: 'friends' },
    commentCount: { type: Number, default: 0 },
    reactionCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

postSchema.index({ batch: 1, createdAt: -1 });
postSchema.index({ author: 1, createdAt: -1 });

const Post = mongoose.model('Post', postSchema);

export default Post;
