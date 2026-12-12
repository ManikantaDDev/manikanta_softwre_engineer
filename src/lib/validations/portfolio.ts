import { z } from 'zod';

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === '' || /^https?:\/\/.+/i.test(val),
    'Must be a valid URL starting with http:// or https://'
  )
  .optional()
  .default('');

const optionalKeySchema = z
  .string()
  .trim()
  .min(1, 'File key must not be empty')
  .max(1024, 'File key is too long')
  .optional()
  .default('');

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  headline: z.string().trim().min(4, 'Headline must be at least 4 characters').max(160),
  bio: z.string().trim().min(10, 'Bio must be at least 10 characters').max(2000),
  email: z.string().trim().email('Enter a valid email address'),
  location: z.string().trim().min(2, 'Location is required').max(100),
  availabilityStatus: z
    .string()
    .trim()
    .min(2, 'Availability status is required')
    .max(80)
    .default('Available for opportunities'),
  avatarUrl: optionalUrlSchema,
  resumeUrl: optionalUrlSchema,
  avatarKey: optionalKeySchema,
  resumeKey: optionalKeySchema,
  socialLinks: z
    .object({
      github: optionalUrlSchema,
      linkedin: optionalUrlSchema,
      twitter: optionalUrlSchema,
      website: optionalUrlSchema,
    })
    .default({}),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(120),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]*$/, 'Slug may only contain lowercase letters, numbers, and hyphens')
    .max(140)
    .optional()
    .default(''),
  summary: z.string().trim().min(10, 'Summary must be at least 10 characters').max(300),
  description: z.string().trim().min(20, 'Description must be at least 20 characters').max(5000),
  techStack: z
    .array(z.string().trim().min(1))
    .min(1, 'Add at least one technology')
    .max(20),
  category: z.string().trim().min(2, 'Category is required').max(50),
  liveUrl: optionalUrlSchema,
  repoUrl: optionalUrlSchema,
  imageUrl: optionalUrlSchema,
  imageKey: optionalKeySchema,
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const projectUpdateSchema = projectSchema.partial();

export const skillCategoryEnum = z.enum([
  'Frontend',
  'Backend',
  'Database',
  'DevOps',
  'Tools',
  'Other',
]);

export const skillSchema = z.object({
  name: z.string().trim().min(1, 'Skill name is required').max(60),
  category: skillCategoryEnum.default('Frontend'),
  proficiency: z.coerce.number().int().min(1).max(100).default(80),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const skillUpdateSchema = skillSchema.partial();

export const experienceSchema = z.object({
  role: z.string().trim().min(2, 'Role or degree is required').max(120),
  company: z.string().trim().min(2, 'Company or institution is required').max(120),
  location: z.string().trim().max(100).optional().default(''),
  startDate: z.string().trim().min(2, 'Start date is required').max(40),
  endDate: z.string().trim().max(40).optional().default(''),
  current: z.boolean().default(false),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  highlights: z.array(z.string().trim().min(1)).max(15).default([]),
  type: z.enum(['work', 'education']).default('work'),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const experienceUpdateSchema = experienceSchema.partial();

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address'),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(150),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
});

export const adminLoginSchema = z.object({
  password: z.string().min(1, 'Admin password is required'),
});

export type ProfileInput = z.infer<typeof profileSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type SkillInput = z.infer<typeof skillSchema>;
export type ExperienceInput = z.infer<typeof experienceSchema>;
export type ContactMessageInput = z.infer<typeof contactMessageSchema>;
