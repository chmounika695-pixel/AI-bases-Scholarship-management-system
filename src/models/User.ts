import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  profileCompleted: { type: Boolean, default: false },
  
  // Profile Data
  profile: {
    personal: {
      phone: String,
      state: String,
      district: String,
      gender: String,
    },
    academic: {
      course: String,
      branch: String,
      collegeName: String,
      year: String,
      cgpa: Number,
      marks10th: Number,
      marks12th: Number,
    },
    eligibility: {
      caste: String,
      annualIncome: Number,
      isMinority: Boolean,
      hasDisability: Boolean,
      isHosteller: Boolean,
    },
    documents: {
      incomeCert: String,
      casteCert: String,
      marksCard: String,
      aadhaar: String,
    }
  },

  createdAt: { type: Date, default: Date.now },
});

userSchema.pre('save', async function (this: any) {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function (this: any, candidatePassword: string) {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.models.User || mongoose.model('User', userSchema);
