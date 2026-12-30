import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: { type: String, default: null, select: false },
    avatarUrl: { type: String, default: null },
    googleId: { type: String, default: undefined },
    role: {
      type: String,
      enum: ['USER', 'ADMIN', 'SUPER_ADMIN'],
      default: 'USER',
    },
    plan: {
      type: String,
      enum: ['FREE', 'PRO', 'BUSINESS'],
      default: 'FREE',
    },
    emailVerified: { type: Boolean, default: false },
    accountStatus: {
      type: String,
      enum: ['ACTIVE', 'SUSPENDED', 'DELETED'],
      default: 'ACTIVE',
    },
    preferences: {
      theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
      language: { type: String, enum: ['en', 'hi'], default: 'en' },
      currency: { type: String, default: 'INR', maxlength: 10 },
    },
    termsAcceptedAt: { type: Date, required: true },
    termsVersion: { type: String, default: '1.0' },
    lastLoginAt: { type: Date, default: null },
    mfaEnabled: { type: Boolean, default: false },
    mfaSecretEncrypted: { type: String, default: null, select: false },
    mfaPendingSecretEncrypted: { type: String, default: null, select: false },
    mfaRecoveryCodeHashes: { type: [String], default: [], select: false },
    mfaLastUsedStep: { type: Number, default: -1 },
  },
  { timestamps: true }
);

userSchema.index({ googleId: 1 }, { unique: true, sparse: true });
userSchema.index({ role: 1, accountStatus: 1 });

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    avatarUrl: this.avatarUrl,
    role: this.role,
    plan: this.plan,
    emailVerified: this.emailVerified,
    accountStatus: this.accountStatus,
    preferences: this.preferences,
    mfaEnabled: Boolean(this.mfaEnabled),
    termsAcceptedAt: this.termsAcceptedAt,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);
