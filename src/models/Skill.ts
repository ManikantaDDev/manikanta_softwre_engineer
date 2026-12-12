import { Schema, model, models } from 'mongoose';

const SkillSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Languages', 'Frontend', 'Backend', 'Database', 'DevOps', 'Tools', 'Other'],
      default: 'Frontend',
      index: true,
    },
    // Where this skill was used in practice (project / role), e.g.
    // "Vishnu Sai Finance Corporation – Fintech Platform".
    usedIn: { type: String, default: '', trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Skill = models.Skill || model('Skill', SkillSchema);
