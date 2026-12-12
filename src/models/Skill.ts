import { Schema, model, models } from 'mongoose';

const SkillSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Frontend', 'Backend', 'Database', 'DevOps', 'Tools', 'Other'],
      default: 'Frontend',
      index: true,
    },
    proficiency: { type: Number, min: 1, max: 100, default: 80 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Skill = models.Skill || model('Skill', SkillSchema);
