import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isDatabaseConfigured, serializeDoc } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { profileSchema } from '@/lib/validations/portfolio';
import { formatZodError } from '@/lib/utils';
import { Profile } from '@/models/Profile';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ profile: null, dbConfigured: false });
  }

  try {
    await connectDB();
    const doc = await Profile.findOne().lean<Record<string, unknown>>();
    return NextResponse.json({
      profile: doc ? serializeDoc(doc) : null,
      dbConfigured: true,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch profile' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await Profile.findOne();

    const updated = existing
      ? await Profile.findByIdAndUpdate(existing._id, parsed.data, { new: true }).lean<Record<string, unknown>>()
      : (await Profile.create(parsed.data)).toObject();

    return NextResponse.json({
      profile: serializeDoc(updated as Record<string, unknown>),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to save profile' },
      { status: 500 }
    );
  }
}
