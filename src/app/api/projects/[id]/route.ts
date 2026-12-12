import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB, serializeDoc } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { projectUpdateSchema } from '@/lib/validations/portfolio';
import { formatZodError, slugify } from '@/lib/utils';
import { Project } from '@/models/Project';
import { assertCurrentFileAsset, resolveFileUrl } from '@/lib/storage/file-service';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const query = mongoose.Types.ObjectId.isValid(params.id)
      ? { _id: params.id }
      : { slug: params.id };

    const doc = await Project.findOne(query).lean<Record<string, unknown>>();
    if (!doc) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const project = serializeDoc(doc);
    project.imageUrl = await resolveFileUrl(
      project.imageKey as string | undefined,
      project.imageUrl as string | undefined,
      'portfolio-image'
    );

    return NextResponse.json({ project });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch project' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  if (!mongoose.Types.ObjectId.isValid(params.id)) {
    return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = projectUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();

    if (parsed.data.imageKey) {
      await assertCurrentFileAsset(parsed.data.imageKey, 'portfolio-image');
    }

    const updateData = { ...parsed.data } as Record<string, unknown>;
    delete updateData.imageUrl;

    if (parsed.data.imageKey) {
      updateData.imageUrl = '';
    }

    if (updateData.slug) {
      updateData.slug = slugify(updateData.slug as string);
    }

    const updated = await Project.findByIdAndUpdate(params.id, updateData, {
      new: true,
    }).lean<Record<string, unknown>>();

    if (!updated) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const project = serializeDoc(updated);
    project.imageUrl = await resolveFileUrl(
      project.imageKey as string | undefined,
      project.imageUrl as string | undefined,
      'portfolio-image'
    );

    return NextResponse.json({ project });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update project' },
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
    return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 });
  }

  try {
    await connectDB();
    const deleted = await Project.findByIdAndDelete(params.id);
    if (!deleted) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id: params.id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete project' },
      { status: 500 }
    );
  }
}
