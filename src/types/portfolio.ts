import type { FileAssetCategory, FileAssetOwnerType } from '@/models/FileAsset';

export interface SocialLinks {
  github?: string;
  linkedin?: string;
  twitter?: string;
  website?: string;
}

export interface FileAssetDTO {
  id: string;
  key: string;
  originalName: string;
  contentType: string;
  size: number;
  category: FileAssetCategory;
  isCurrent: boolean;
  ownerType: FileAssetOwnerType;
  ownerId: string;
  url: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileDTO {
  id: string;
  name: string;
  headline: string;
  bio: string;
  email: string;
  location: string;
  availabilityStatus: string;
  avatarUrl?: string;
  resumeUrl?: string;
  avatarKey?: string;
  resumeKey?: string;
  avatarId?: string;
  resumeId?: string;
  socialLinks: SocialLinks;
  updatedAt?: string;
}

export interface ProjectDTO {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  techStack: string[];
  category: string;
  liveUrl?: string;
  repoUrl?: string;
  imageUrl?: string;
  imageKey?: string;
  imageId?: string;
  featured: boolean;
  published: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export type SkillCategory =
  | 'Languages'
  | 'Frontend'
  | 'Backend'
  | 'Database'
  | 'DevOps'
  | 'Tools'
  | 'Other';

export interface SkillDTO {
  id: string;
  name: string;
  category: SkillCategory;
  /** Project/role where this skill was used, e.g. "Vishnu Sai Finance Corporation – Fintech Platform". */
  usedIn?: string;
  order: number;
}

export type ExperienceType = 'work' | 'education';

export interface ExperienceDTO {
  id: string;
  role: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
  highlights: string[];
  type: ExperienceType;
  order: number;
}

export interface MessageDTO {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface PortfolioPayload {
  dbConfigured: boolean;
  dbConnected: boolean;
  profile: ProfileDTO | null;
  projects: ProjectDTO[];
  skills: SkillDTO[];
  experiences: ExperienceDTO[];
}
