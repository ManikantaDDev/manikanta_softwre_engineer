import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB, serializeDoc } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { skillUpdateSchema } from '@/lib/validations/portfolio';
import { formatZodError } from '@/lib/utils';
import { Skill } from '@/models/Skill';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  if (!mongoose.Types.ObjectId.isValid(params.id)) {
    return NextResponse.json({ error: 'Invalid skill ID' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = skillUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();
    const updated = await Skill.findByIdAndUpdate(params.id, parsed.data, {
      new: true,
    }).lean<Record<string, unknown>>();

    if (!updated) {
      return NextResponse.json({ error: 'Skill not found' }, { status: 404 });
    }

    return NextResponse.json({ skill: serializeDoc(updated) });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update skill' },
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
    return NextResponse.json({ error: 'Invalid skill ID' }, { status: 400 });
  }

  try {
    await connectDB();
    const deleted = await Skill.findByIdAndDelete(params.id);
    if (!deleted) {
      return NextResponse.json({ error: 'Skill not found' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id: params.id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete skill' },
      { status: 500 }
    );
  }
}
