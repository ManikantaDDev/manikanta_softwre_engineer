import { connectDB, isDatabaseConfigured, serializeDoc } from '@/lib/db';
import { Profile } from '@/models/Profile';
import { Project } from '@/models/Project';
import { Skill } from '@/models/Skill';
import { Experience } from '@/models/Experience';
import { PortfolioView } from '@/components/portfolio/PortfolioView';
import type {
  ExperienceDTO,
  PortfolioPayload,
  ProfileDTO,
  ProjectDTO,
  SkillDTO,
} from '@/types/portfolio';

export const dynamic = 'force-dynamic';

async function getInitialPortfolio(): Promise<PortfolioPayload> {
  const dbConfigured = isDatabaseConfigured();
  if (!dbConfigured) {
    return {
      dbConfigured: false,
      dbConnected: false,
      profile: null,
      projects: [],
      skills: [],
      experiences: [],
    };
  }

  try {
    await connectDB();

    const [profileDoc, projectDocs, skillDocs, experienceDocs] = await Promise.all([
      Profile.findOne().lean<Record<string, unknown>>(),
      Project.find({ published: true })
        .sort({ featured: -1, order: 1, createdAt: -1 })
        .lean<Record<string, unknown>[]>(),
      Skill.find().sort({ order: 1, proficiency: -1 }).lean<Record<string, unknown>[]>(),
      Experience.find().sort({ order: 1, createdAt: -1 }).lean<Record<string, unknown>[]>(),
    ]);

    return {
      dbConfigured: true,
      dbConnected: true,
      profile: profileDoc ? (serializeDoc(profileDoc) as unknown as ProfileDTO) : null,
      projects: projectDocs.map((d) => serializeDoc(d) as unknown as ProjectDTO),
      skills: skillDocs.map((d) => serializeDoc(d) as unknown as SkillDTO),
      experiences: experienceDocs.map((d) => serializeDoc(d) as unknown as ExperienceDTO),
    };
  } catch {
    return {
      dbConfigured: true,
      dbConnected: false,
      profile: null,
      projects: [],
      skills: [],
      experiences: [],
    };
  }
}

export default async function HomePage() {
  const initialData = await getInitialPortfolio();
  return <PortfolioView initialData={initialData} />;
}
