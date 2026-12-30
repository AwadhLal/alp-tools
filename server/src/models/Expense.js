import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['INCOME', 'EXPENSE'], required: true },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    amount: { type: Number, required: true, min: 0.01 },
    currency: { type: String, default: 'INR', maxlength: 10 },
    description: { type: String, trim: true, maxlength: 400, default: '' },
    transactionDate: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const Expense = mongoose.model('Expense', expenseSchema);
