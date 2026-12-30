import mongoose from 'mongoose';

const toolUsageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    anonymousSessionId: { type: String, default: null },
    toolId: { type: String, required: true, trim: true, index: true },
    eventId: { type: String, required: true, unique: true },
    processingMode: {
      type: String,
      enum: ['client', 'server', 'hybrid'],
      required: true,
    },
    status: {
      type: String,
      enum: ['started', 'completed', 'failed'],
      default: 'completed',
    },
    durationMs: { type: Number, min: 0, default: 0 },
    errorCode: { type: String, default: null },
  },
  { timestamps: true }
);

toolUsageSchema.index({ userId: 1, createdAt: -1 });
// Automatically expire usage logs after 90 days to preserve MongoDB Atlas M0 512 MB storage
toolUsageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

export const ToolUsage = mongoose.model('ToolUsage', toolUsageSchema);
