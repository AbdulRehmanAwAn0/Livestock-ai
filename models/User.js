import mongoose from "mongoose";

// User schema: farmer ke account ki basic details
const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 80,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  passwordHash: {
    type: String,
    required: true,
  },
  // Email OTP verification. Naye users false se shuru hote hain; purane
  // users ke paas ye field hi nahi hai = grandfathered verified
  // (lib/otp.js isEmailVerified, getCurrentUser migration-on-read).
  emailVerified: {
    type: Boolean,
    default: false,
  },
  // OTP sirf hash mein save hota hai, plain code kabhi nahi
  otpHash: { type: String, default: null },
  otpExpiresAt: { type: Date, default: null },
  otpAttempts: { type: Number, default: 0 },
  otpLastSentAt: { type: Date, default: null },
  otpSendCount: { type: Number, default: 0 },
  otpSendWindowStartedAt: { type: Date, default: null },
  // Pricing plan: trial (3 din free) -> basic / farmer / farm (paid, 30 din)
  plan: {
    type: String,
    enum: ["trial", "basic", "farmer", "farm"],
    default: "trial",
  },
  trialEndsAt: {
    type: Date,
    default: null,
  },
  planExpiresAt: {
    type: Date,
    default: null,
  },
  preferredLanguage: {
    type: String,
    enum: ["en", "ur"],
    default: "en",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Next.js hot-reload mein model dubara compile hone se bachane ke liye
export default mongoose.models.User || mongoose.model("User", UserSchema);
