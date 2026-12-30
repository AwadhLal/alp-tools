import mongoose from 'mongoose';

const quotationItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true, maxlength: 200 },
    quantity: { type: Number, required: true, min: 0.01 },
    unitPrice: { type: Number, required: true, min: 0 },
    taxRate: { type: Number, min: 0, max: 100, default: 0 },
  },
  { _id: false }
);

const quotationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', default: null },
    quotationNumber: { type: String, required: true, trim: true, maxlength: 60 },
    customerSnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
    items: { type: [quotationItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    taxTotal: { type: Number, required: true, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR', maxlength: 10 },
    validUntil: { type: Date, default: null },
    status: {
      type: String,
      enum: ['DRAFT', 'SENT', 'ACCEPTED', 'DECLINED', 'CONVERTED'],
      default: 'DRAFT',
    },
    convertedInvoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', default: null },
  },
  { timestamps: true }
);

quotationSchema.index({ userId: 1, quotationNumber: 1 }, { unique: true });

export const Quotation = mongoose.model('Quotation', quotationSchema);
