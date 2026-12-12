import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import {
  FileConflictError,
  FileNotFoundError,
  FileValidationError,
  getFileUrl,
  listFiles,
  uploadFile,
} from "@/lib/storage/file-service";
import {
  fileListQuerySchema,
  fileUploadFieldsSchema,
} from "@/lib/validations/files";
import { formatZodError } from "@/lib/utils";
import { Project } from "@/models/Project";

const MAX_REQUEST_SIZE = 11 * 1024 * 1024;

function errorResponse(error: unknown) {
  if (error instanceof FileValidationError) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (error instanceof FileNotFoundError) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  if (error instanceof FileConflictError) {
    return NextResponse.json({ error: error.message }, { status: 409 });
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

export async function GET(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  if (!isDatabaseConfigured()) {
    return databaseUnavailable();
  }

  const parsed = fileListQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams)
  );

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", fieldErrors: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  try {
    const files = await listFiles({
      category: parsed.data.category,
      ownerType: parsed.data.ownerType,
      ownerId: parsed.data.ownerId,
      isCurrent:
        parsed.data.current === undefined
          ? undefined
          : parsed.data.current === "true",
    });

    return NextResponse.json({ files });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  if (!isDatabaseConfigured()) {
    return databaseUnavailable();
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");

  if (contentLength > MAX_REQUEST_SIZE) {
    return NextResponse.json(
      { error: "File exceeds the 10MB upload limit" },
      { status: 413 }
    );
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart form data" },
      { status: 400 }
    );
  }

  const rawCategory = formData.get("category");
  const rawOwnerType = formData.get("ownerType");
  const rawOwnerId = formData.get("ownerId");
  const rawFile = formData.get("file");
  const rawFileObj = rawFile instanceof File ? rawFile : undefined;

  console.log('[api/admin/files POST] raw form fields:', {
    category: rawCategory,
    ownerType: rawOwnerType,
    ownerId: rawOwnerId,
    hasFile: formData.has("file"),
    fileName: rawFileObj?.name,
    fileSize: rawFileObj?.size,
  });

  const parsed = fileUploadFieldsSchema.safeParse({
    category: rawCategory,
    ownerType: rawOwnerType,
    ownerId: rawOwnerId,
  });

  console.log('[api/admin/files POST] parsed category:', parsed.data?.category);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", fieldErrors: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }

  try {
    if (parsed.data.category === "portfolio-image") {
      await connectDB();

      const projectExists = await Project.exists({ _id: parsed.data.ownerId });

      if (!projectExists) {
        return NextResponse.json(
          { error: "Project not found" },
          { status: 404 }
        );
      }
    }

    const result = await uploadFile(
      file,
      parsed.data.category,
      parsed.data.ownerType,
      parsed.data.ownerId
    );
    const url = await getFileUrl(result.file.key);

    return NextResponse.json(
      {
        file: {
          ...result.file,
          url,
        },
        replacedFileId: result.replacedFileId,
      },
      { status: 201 }
    );
  } catch (error) {
    return errorResponse(error);
  }
}


