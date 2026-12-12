import { Schema, model, models } from 'mongoose';

const ExperienceSchema = new Schema(
  {
    role: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, default: '', trim: true },
    startDate: { type: String, required: true, trim: true },
    endDate: { type: String, default: '', trim: true },
    current: { type: Boolean, default: false },
    description: { type: String, required: true, trim: true },
    highlights: { type: [String], default: [] },
    type: {
      type: String,
      enum: ['work', 'education'],
      default: 'work',
      index: true,
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Experience = models.Experience || model('Experience', ExperienceSchema);
