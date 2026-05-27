import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  scholarshipId: { type: mongoose.Schema.Types.ObjectId, ref: 'Scholarship', required: true },
  status: { type: String, enum: ['in_progress', 'pending_verification', 'pending', 'under_review', 'approved', 'rejected'], default: 'in_progress' },
  documents: [{ type: String }],
  appliedAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export const Application = mongoose.models.Application || mongoose.model('Application', applicationSchema);
