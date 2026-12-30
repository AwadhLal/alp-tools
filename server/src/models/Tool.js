import mongoose from 'mongoose';

const toolSchema = new mongoose.Schema(
  {
    toolKey: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    description: { type: String, required: true, trim: true },
    processingMode: {
      type: String,
      enum: ['client', 'server', 'hybrid'],
      required: true,
    },
    accessLevel: {
      type: String,
      enum: ['free', 'pro', 'business'],
      default: 'free',
    },
    status: {
      type: String,
      enum: ['active', 'disabled', 'maintenance'],
      default: 'disabled',
    },
    featured: { type: Boolean, default: false },
    seoTitle: { type: String, required: true, trim: true },
    seoDescription: { type: String, required: true, trim: true },
    keywords: [{ type: String, trim: true }],
    configuration: { type: mongoose.Schema.Types.Mixed, default: {} },
    version: { type: String, default: '1.0.0' },
  },
  { timestamps: true }
);

toolSchema.index({ categoryId: 1, slug: 1 }, { unique: true });
toolSchema.index({ status: 1, featured: 1 });

export const Tool = mongoose.model('Tool', toolSchema);
