import mongoose from 'mongoose';

const sessionRegistrationSchema = new mongoose.Schema(
  {
    session: { type: mongoose.Schema.Types.ObjectId, ref: 'AlumniSession', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

sessionRegistrationSchema.index({ session: 1, user: 1 }, { unique: true });

const SessionRegistration = mongoose.model('SessionRegistration', sessionRegistrationSchema);

export default SessionRegistration;
