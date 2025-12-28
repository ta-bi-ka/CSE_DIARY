import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

const batchCommunitySchema = new mongoose.Schema(
  {
    batch: { type: String, required: true, unique: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    announcements: { type: [announcementSchema], default: [] },
  },
  { timestamps: true }
);

batchCommunitySchema.index({ batch: 1 });

const BatchCommunity = mongoose.model('BatchCommunity', batchCommunitySchema);

export default BatchCommunity;
