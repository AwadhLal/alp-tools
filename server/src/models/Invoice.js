import mongoose from 'mongoose';

const lineItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true, maxlength: 200 },
    quantity: { type: Number, required: true, min: 0.01 },
    unitPrice: { type: Number, required: true, min: 0 },
    taxRate: { type: Number, min: 0, max: 100, default: 0 },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', default: null },
    invoiceNumber: { type: String, required: true, trim: true, maxlength: 60 },
    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date, default: null },
    currency: { type: String, default: 'INR', maxlength: 10 },
    sellerSnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
    customerSnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
    items: { type: [lineItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    taxTotal: { type: Number, required: true, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    amountPaid: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['DRAFT', 'ISSUED', 'PAID', 'OVERDUE', 'CANCELLED'],
      default: 'DRAFT',
    },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    terms: { type: String, trim: true, maxlength: 1000, default: '' },
  },
  { timestamps: true }
);

invoiceSchema.index({ userId: 1, invoiceNumber: 1 }, { unique: true });

export const Invoice = mongoose.model('Invoice', invoiceSchema);
