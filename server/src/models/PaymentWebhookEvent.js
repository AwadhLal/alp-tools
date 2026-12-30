import mongoose from 'mongoose';

const paymentWebhookEventSchema = new mongoose.Schema(
  {
    provider: { type: String, required: true, default: 'RAZORPAY' },
    eventId: { type: String, required: true },
    eventType: { type: String, required: true },
    processingStatus: {
      type: String,
      enum: ['PROCESSED', 'IGNORED', 'FAILED'],
      default: 'PROCESSED',
    },
    processedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

paymentWebhookEventSchema.index({ provider: 1, eventId: 1 }, { unique: true });

export const PaymentWebhookEvent = mongoose.model(
  'PaymentWebhookEvent',
  paymentWebhookEventSchema
);
