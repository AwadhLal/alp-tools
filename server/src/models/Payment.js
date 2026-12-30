import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    providerOrderId: { type: String, required: true, unique: true },
    providerPaymentId: { type: String, default: null },
    providerSubscriptionId: { type: String, default: null },
    planId: { type: String, enum: ['PRO', 'BUSINESS'], required: true },
    amountMinor: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    status: {
      type: String,
      enum: ['CREATED', 'VERIFIED', 'FAILED', 'REFUNDED'],
      default: 'CREATED',
    },
    purpose: { type: String, default: 'SUBSCRIPTION' },
    verifiedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Payment = mongoose.model('Payment', paymentSchema);
