import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isDatabaseConfigured, serializeDoc } from '@/lib/db';
import { getAdminSession, requireAdmin } from '@/lib/auth';
import { projectSchema } from '@/lib/validations/portfolio';
import { formatZodError, slugify } from '@/lib/utils';
import { Project } from '@/models/Project';
import { assertCurrentFileAsset, resolveFileUrl } from '@/lib/storage/file-service';

export async function GET(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ projects: [], dbConfigured: false });
  }

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get('all') === 'true';
    const featured = searchParams.get('featured');
    const category = searchParams.get('category');

    const isAdmin = includeAll ? await getAdminSession() : false;
    const filter: Record<string, unknown> = {};

    if (!isAdmin) {
      filter.published = true;
    }
    if (featured === 'true') {
      filter.featured = true;
    }
    if (category && category !== 'All') {
      filter.category = category;
    }

    const docs = await Project.find(filter)
      .sort({ featured: -1, order: 1, createdAt: -1 })
      .lean<Record<string, unknown>[]>();

    const projects = await Promise.all(
      docs.map(async (doc) => {
        const project = serializeDoc(doc);
        project.imageUrl = await resolveFileUrl(
          project.imageKey as string | undefined,
          project.imageUrl as string | undefined,
          'portfolio-image'
        );
        return project;
      })
    );

    return NextResponse.json({
      projects,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const body = await request.json();
    const parsed = projectSchema.safeParse(body);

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

    const baseSlug = parsed.data.slug ? slugify(parsed.data.slug) : slugify(parsed.data.title);
    let uniqueSlug = baseSlug || `project-${Date.now()}`;
    const existingSlug = await Project.findOne({ slug: uniqueSlug }).lean();
    if (existingSlug) {
      uniqueSlug = `${uniqueSlug}-${Date.now().toString().slice(-4)}`;
    }

    const updateData = { ...parsed.data } as Record<string, unknown>;
    delete updateData.imageUrl;

    const created = await Project.create({
      ...updateData,
      slug: uniqueSlug,
    });

    const project = serializeDoc(created.toObject() as Record<string, unknown>);
    project.imageUrl = await resolveFileUrl(
      project.imageKey as string | undefined,
      project.imageUrl as string | undefined,
      'portfolio-image'
    );

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create project' },
      { status: 500 }
    );
  }
}
