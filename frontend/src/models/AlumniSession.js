import mongoose from 'mongoose';

const alumniSessionSchema = new mongoose.Schema(
  {
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, default: 60 },
    meetingLink: { type: String },
    capacity: { type: Number, default: 200 },
  },
  { timestamps: true }
);

alumniSessionSchema.index({ scheduledAt: 1 });

const AlumniSession = mongoose.model('AlumniSession', alumniSessionSchema);

export default AlumniSession;
