import { Schema, model, models } from 'mongoose';

const ProfileSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    headline: { type: String, required: true, trim: true },
    bio: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    availabilityStatus: { type: String, default: 'Available for opportunities', trim: true },
    avatarUrl: { type: String, default: '', trim: true }, // deprecated: use avatarKey
    resumeUrl: { type: String, default: '', trim: true }, // deprecated: use resumeKey
    avatarKey: { type: String, default: '', trim: true },
    resumeKey: { type: String, default: '', trim: true },
    socialLinks: {
      github: { type: String, default: '', trim: true },
      linkedin: { type: String, default: '', trim: true },
      twitter: { type: String, default: '', trim: true },
      website: { type: String, default: '', trim: true },
    },
  },
  { timestamps: true }
);

export const Profile = models.Profile || model('Profile', ProfileSchema);
