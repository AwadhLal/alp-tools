import mongoose from 'mongoose';

const siteSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      enum: [
        'maintenanceMode',
        'announcementBanner',
        'announcement',
        'appVersion',
        'footerDescription',
        'supportEmail',
        'officialSocials',
        'founderSocials',
        'socialVisibility',
      ],
    },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

export const SiteSetting = mongoose.model('SiteSetting', siteSettingSchema);
