import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isDatabaseConfigured, serializeDoc } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { experienceSchema } from '@/lib/validations/portfolio';
import { formatZodError } from '@/lib/utils';
import { Experience } from '@/models/Experience';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ experiences: [], dbConfigured: false });
  }

  try {
    await connectDB();
    const docs = await Experience.find()
      .sort({ order: 1, createdAt: -1 })
      .lean<Record<string, unknown>[]>();

    return NextResponse.json({
      experiences: docs.map((doc) => serializeDoc(doc)),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch experiences' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const body = await request.json();
    const parsed = experienceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();
    const created = await Experience.create(parsed.data);

    return NextResponse.json(
      { experience: serializeDoc(created.toObject() as Record<string, unknown>) },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create experience' },
      { status: 500 }
    );
  }
}
