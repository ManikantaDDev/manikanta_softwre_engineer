import { Schema, model, models } from 'mongoose';

const ProjectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    summary: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    techStack: { type: [String], default: [] },
    category: { type: String, required: true, trim: true, index: true },
    liveUrl: { type: String, default: '', trim: true },
    repoUrl: { type: String, default: '', trim: true },
    imageUrl: { type: String, default: '', trim: true }, // deprecated: use imageKey
    imageKey: { type: String, default: '', trim: true },
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Project = models.Project || model('Project', ProjectSchema);
