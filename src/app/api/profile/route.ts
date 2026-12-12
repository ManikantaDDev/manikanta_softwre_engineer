import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isDatabaseConfigured, serializeDoc } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { profileSchema } from '@/lib/validations/portfolio';
import { formatZodError } from '@/lib/utils';
import { Profile } from '@/models/Profile';
import { assertCurrentFileAsset, resolveFileUrl } from '@/lib/storage/file-service';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ profile: null, dbConfigured: false });
  }

  try {
    await connectDB();
    const doc = await Profile.findOne().lean<Record<string, unknown>>();
    const profile = doc ? serializeDoc(doc) : null;

    if (profile) {
      profile.avatarUrl = await resolveFileUrl(
        profile.avatarKey as string | undefined,
        profile.avatarUrl as string | undefined,
        'profile-image'
      );
      profile.resumeUrl = await resolveFileUrl(
        profile.resumeKey as string | undefined,
        profile.resumeUrl as string | undefined,
        'resume'
      );
    }

    return NextResponse.json({
      profile,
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

    console.log('[api/profile PUT] received body keys:', Object.keys(body));
    console.log('[api/profile PUT] avatarKey:', body.avatarKey);
    console.log('[api/profile PUT] resumeKey:', body.resumeKey);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();

    if (parsed.data.avatarKey) {
      console.log('[api/profile PUT] validating avatarKey:', parsed.data.avatarKey);
      await assertCurrentFileAsset(parsed.data.avatarKey, 'profile-image');
    }

    if (parsed.data.resumeKey) {
      console.log('[api/profile PUT] validating resumeKey:', parsed.data.resumeKey);
      await assertCurrentFileAsset(parsed.data.resumeKey, 'resume');
    }

    const existing = await Profile.findOne();
    console.log('[api/profile PUT] existing profile:', existing ? { id: existing._id, avatarKey: existing.avatarKey, resumeKey: existing.resumeKey } : null);

    const updateData = { ...parsed.data } as Record<string, unknown>;
    delete updateData.avatarUrl;
    delete updateData.resumeUrl;

    if (parsed.data.avatarKey) {
      updateData.avatarUrl = '';
    }

    if (parsed.data.resumeKey) {
      updateData.resumeUrl = '';
    }

    console.log('[api/profile PUT] updateData:', updateData);

    const updated = existing
      ? await Profile.findByIdAndUpdate(existing._id, { $set: updateData }, { new: true }).lean<Record<string, unknown>>()
      : (await Profile.create(updateData)).toObject();

    const profile = serializeDoc(updated as Record<string, unknown>);
    profile.avatarUrl = await resolveFileUrl(
      profile.avatarKey as string | undefined,
      profile.avatarUrl as string | undefined,
      'profile-image'
    );
    profile.resumeUrl = await resolveFileUrl(
      profile.resumeKey as string | undefined,
      profile.resumeUrl as string | undefined,
      'resume'
    );

    return NextResponse.json({
      profile,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to save profile' },
      { status: 500 }
    );
  }
}
