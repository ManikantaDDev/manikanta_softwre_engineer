import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import {
  FileNotFoundError,
  FileValidationError,
  deleteFile,
  getFileAssetById,
  getFileAssetByKey,
} from "@/lib/storage/file-service";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";

function errorResponse(error: unknown) {
  if (error instanceof FileValidationError) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (error instanceof FileNotFoundError) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json({ error: "File operation failed" }, { status: 500 });
}

function databaseUnavailable() {
  return NextResponse.json(
    {
      error:
        "Database is not configured yet. Please add MONGODB_URI to .env.local.",
    },
    { status: 503 }
  );
}

async function clearOwnerReference(
  category: string,
  ownerType: string,
  ownerId: string
): Promise<void> {
  await connectDB();

  if (category === "resume" && ownerType === "profile" && ownerId === "profile") {
    await Profile.findOneAndUpdate({}, { $set: { resumeKey: "" } });
    return;
  }

  if (category === "profile-image" && ownerType === "profile" && ownerId === "profile") {
    await Profile.findOneAndUpdate({}, { $set: { avatarKey: "" } });
    return;
  }

  if (category === "portfolio-image" && ownerType === "project") {
    await Project.findByIdAndUpdate(ownerId, { $set: { imageKey: "" } });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  if (!isDatabaseConfigured()) {
    return databaseUnavailable();
  }

  const ownerType = request.nextUrl.searchParams.get("ownerType") || undefined;
  const ownerId = request.nextUrl.searchParams.get("ownerId") || undefined;
  const key = request.nextUrl.searchParams.get("key") || undefined;

  const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

  console.log('[api/admin/files/[id] DELETE] params.id:', params.id, 'key:', key, 'ownerType:', ownerType, 'ownerId:', ownerId);

  try {
    let asset;

    if (key) {
      asset = await getFileAssetByKey(key);
    } else if (OBJECT_ID_PATTERN.test(params.id)) {
      asset = await getFileAssetById(params.id);
    } else {
      throw new FileNotFoundError("File not found");
    }

    console.log('[api/admin/files/[id] DELETE] found asset:', asset ? { id: asset.id, key: asset.key, category: asset.category, ownerType: asset.ownerType, ownerId: asset.ownerId, isCurrent: asset.isCurrent } : null);

    if (ownerType && asset.ownerType !== ownerType) {
      throw new FileValidationError("File does not belong to the specified owner");
    }

    if (ownerId && asset.ownerId !== ownerId) {
      throw new FileValidationError("File does not belong to the specified owner");
    }

    const wasCurrent = asset.isCurrent;

    await deleteFile(asset.key, {
      ownerType: asset.ownerType,
      ownerId: asset.ownerId,
    });

    if (wasCurrent) {
      await clearOwnerReference(
        asset.category,
        asset.ownerType,
        asset.ownerId
      );
    }

    console.log('[api/admin/files/[id] DELETE] deleted asset id:', asset.id);
    return NextResponse.json({ deleted: true, id: asset.id });
  } catch (error) {
    console.log('[api/admin/files/[id] DELETE] error:', error instanceof Error ? error.message : error);
    return errorResponse(error);
  }
}
