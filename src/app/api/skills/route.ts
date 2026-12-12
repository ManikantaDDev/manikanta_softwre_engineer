import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isDatabaseConfigured, serializeDoc } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { skillSchema } from '@/lib/validations/portfolio';
import { formatZodError } from '@/lib/utils';
import { Skill } from '@/models/Skill';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ skills: [], dbConfigured: false });
  }

  try {
    await connectDB();
    const docs = await Skill.find()
      .sort({ order: 1, proficiency: -1 })
      .lean<Record<string, unknown>[]>();

    return NextResponse.json({
      skills: docs.map((doc) => serializeDoc(doc)),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch skills' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const body = await request.json();
    const parsed = skillSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();
    const created = await Skill.create(parsed.data);

    return NextResponse.json(
      { skill: serializeDoc(created.toObject() as Record<string, unknown>) },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create skill' },
      { status: 500 }
    );
  }
}
