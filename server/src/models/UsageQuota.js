import mongoose from 'mongoose';

const usageQuotaSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    toolId: { type: String, required: true, trim: true },
    periodStart: { type: Date, required: true },
    periodEnd: { type: Date, required: true },
    usageCount: { type: Number, default: 0, min: 0 },
    tokenUsage: { type: Number, default: 0, min: 0 },
    estimatedCostUsd: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

usageQuotaSchema.index({ userId: 1, toolId: 1, periodStart: 1 }, { unique: true });

export const UsageQuota = mongoose.model('UsageQuota', usageQuotaSchema);
