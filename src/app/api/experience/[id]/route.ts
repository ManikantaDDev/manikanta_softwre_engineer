import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB, serializeDoc } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { experienceUpdateSchema } from '@/lib/validations/portfolio';
import { formatZodError } from '@/lib/utils';
import { Experience } from '@/models/Experience';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  if (!mongoose.Types.ObjectId.isValid(params.id)) {
    return NextResponse.json({ error: 'Invalid experience ID' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = experienceUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();
    const updated = await Experience.findByIdAndUpdate(params.id, parsed.data, {
      new: true,
    }).lean<Record<string, unknown>>();

    if (!updated) {
      return NextResponse.json({ error: 'Experience not found' }, { status: 404 });
    }

    return NextResponse.json({ experience: serializeDoc(updated) });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update experience' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  if (!mongoose.Types.ObjectId.isValid(params.id)) {
    return NextResponse.json({ error: 'Invalid experience ID' }, { status: 400 });
  }

  try {
    await connectDB();
    const deleted = await Experience.findByIdAndDelete(params.id);
    if (!deleted) {
      return NextResponse.json({ error: 'Experience not found' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id: params.id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete experience' },
      { status: 500 }
    );
  }
}
