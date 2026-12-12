import { NextResponse } from 'next/server';
import { connectDB, isDatabaseConfigured, serializeDoc } from '@/lib/db';
import { Profile } from '@/models/Profile';
import { Project } from '@/models/Project';
import { Skill } from '@/models/Skill';
import { Experience } from '@/models/Experience';

export const dynamic = 'force-dynamic';

export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  if (!dbConfigured) {
    return NextResponse.json({
      dbConfigured: false,
      dbConnected: false,
      profile: null,
      projects: [],
      skills: [],
      experiences: [],
    });
  }

  try {
    await connectDB();

    const [profileDoc, projectDocs, skillDocs, experienceDocs] = await Promise.all([
      Profile.findOne().lean<Record<string, unknown>>(),
      Project.find({ published: true }).sort({ featured: -1, order: 1, createdAt: -1 }).lean<Record<string, unknown>[]>(),
      Skill.find().sort({ order: 1, proficiency: -1 }).lean<Record<string, unknown>[]>(),
      Experience.find().sort({ order: 1, createdAt: -1 }).lean<Record<string, unknown>[]>(),
    ]);

    return NextResponse.json({
      dbConfigured: true,
      dbConnected: true,
      profile: profileDoc ? serializeDoc(profileDoc) : null,
      projects: projectDocs.map((doc) => serializeDoc(doc)),
      skills: skillDocs.map((doc) => serializeDoc(doc)),
      experiences: experienceDocs.map((doc) => serializeDoc(doc)),
    });
  } catch (error) {
    return NextResponse.json(
      {
        dbConfigured: true,
        dbConnected: false,
        error: error instanceof Error ? error.message : 'Failed to load portfolio data',
        profile: null,
        projects: [],
        skills: [],
        experiences: [],
      },
      { status: 500 }
    );
  }
}
