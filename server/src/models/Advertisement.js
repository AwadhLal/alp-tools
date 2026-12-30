import mongoose from 'mongoose';

const advertisementSchema = new mongoose.Schema(
  {
    placementKey: {
      type: String,
      required: true,
      unique: true,
      enum: ['HOME_BANNER', 'TOOL_SIDEBAR', 'BLOG_FOOTER'],
    },
    provider: { type: String, enum: ['ADSENSE'], default: 'ADSENSE' },
    slotId: { type: String, trim: true, maxlength: 64, default: '' },
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Advertisement = mongoose.model('Advertisement', advertisementSchema);
