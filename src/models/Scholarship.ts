import mongoose from 'mongoose';

const scholarshipSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  provider: { type: String, required: true },
  amount: { type: Number, required: true },
  deadline: { type: Date, required: true },
  category: { type: String, required: true },
  eligibilityCriteria: {
    minCgpa: { type: Number, default: 0 },
    maxIncome: { type: Number, default: 10000000 },
    applicableCastes: [{ type: String }],
    applicableGenders: [{ type: String }],
    applicableCourses: [{ type: String }],
    minorityOnly: { type: Boolean, default: false },
    disabilityOnly: { type: Boolean, default: false },
  },
  applyLink: { type: String },
  hasOfflineCenter: { type: Boolean, default: true },
  isPublished: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

export const Scholarship = mongoose.models.Scholarship || mongoose.model('Scholarship', scholarshipSchema);
