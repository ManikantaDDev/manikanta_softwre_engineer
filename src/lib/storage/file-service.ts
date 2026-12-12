import "server-only";

import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { fileTypeFromBuffer } from "file-type";
import { randomUUID } from "crypto";

import { connectDB } from "@/lib/db";
import {
  FileAsset,
  type FileAssetCategory,
  type FileAssetOwnerType,
} from "@/models/FileAsset";
import { tigrisClient, TIGRIS_BUCKET } from "@/lib/storage/tigris";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_PDF_SIZE = 10 * 1024 * 1024;
const SIGNED_URL_EXPIRY = 600;

const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

const CATEGORY_ALLOWED_TYPES: Record<FileAssetCategory, readonly string[]> = {
  resume: ["application/pdf"],
  "profile-image": IMAGE_MIME_TYPES,
  "portfolio-image": IMAGE_MIME_TYPES,
  document: ["application/pdf"],
};

const CATEGORY_MAX_SIZE: Record<FileAssetCategory, number> = {
  resume: MAX_PDF_SIZE,
  "profile-image": MAX_IMAGE_SIZE,
  "portfolio-image": MAX_IMAGE_SIZE,
  document: MAX_PDF_SIZE,
};

const SINGLETON_CATEGORIES = new Set<FileAssetCategory>([
  "resume",
  "profile-image",
  "portfolio-image",
]);

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

export class FileValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FileValidationError";
  }
}

export class FileNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FileNotFoundError";
  }
}

export class FileConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FileConflictError";
  }
}

export interface FileAssetFilters {
  category?: FileAssetCategory;
  ownerType?: FileAssetOwnerType;
  ownerId?: string;
  isCurrent?: boolean;
}

type FileAssetRecord = {
  _id: unknown;
  key: string;
  originalName: string;
  contentType: string;
  size: number;
  category: FileAssetCategory;
  isCurrent: boolean;
  ownerType: FileAssetOwnerType;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
};

function serializeFile(asset: FileAssetRecord) {
  return {
    id: String(asset._id),
    key: asset.key,
    originalName: asset.originalName,
    contentType: asset.contentType,
    size: asset.size,
    category: asset.category,
    isCurrent: asset.isCurrent,
    ownerType: asset.ownerType,
    ownerId: asset.ownerId,
    createdAt: asset.createdAt.toISOString(),
    updatedAt: asset.updatedAt.toISOString(),
  };
}

async function validateFile(file: File, category: FileAssetCategory) {
  console.log('[file-service validateFile] category:', category, 'file.size:', file.size, 'file.name:', file.name, 'file.type:', file.type);

  const maxSize = CATEGORY_MAX_SIZE[category];

  console.log('[file-service validateFile] resolved maxSize:', maxSize, 'maxSizeMB:', maxSize ? Math.round(maxSize / (1024 * 1024)) : 'undefined');

  if (!maxSize) {
    throw new FileValidationError("Unsupported file category");
  }

  if (file.size === 0) {
    throw new FileValidationError("File is empty");
  }

  if (file.size > maxSize) {
    throw new FileValidationError(
      `File exceeds the ${Math.round(maxSize / (1024 * 1024))}MB limit`
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  console.log('[file-service validateFile] buffer.length:', buffer.length);

  if (buffer.length === 0) {
    throw new FileValidationError("File is empty");
  }

  if (buffer.length > maxSize) {
    throw new FileValidationError(
      `File exceeds the ${Math.round(maxSize / (1024 * 1024))}MB limit`
    );
  }

  let detectedType;

  try {
    detectedType = await fileTypeFromBuffer(buffer);
  } catch {
    throw new FileValidationError("Unable to detect file type");
  }

  console.log('[file-service validateFile] detectedType:', detectedType);

  if (!detectedType) {
    throw new FileValidationError("Unable to detect file type");
  }

  const allowedTypes = CATEGORY_ALLOWED_TYPES[category];

  if (!allowedTypes.includes(detectedType.mime)) {
    throw new FileValidationError(
      `File type ${detectedType.mime} is not allowed for ${category}`
    );
  }

  return { buffer, detectedType };
}

function generateKey(category: FileAssetCategory, extension: string): string {
  const safeExtension = extension.replace(/[^a-z0-9]/gi, "").toLowerCase();

  if (!safeExtension) {
    throw new FileValidationError("Invalid file extension");
  }

  return `portfolio/${category}/${randomUUID()}.${safeExtension}`;
}

function sanitizeOriginalName(name: string): string {
  const baseName = name.split(/[/\\]/).pop() ?? "file";
  const cleaned = baseName.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  return (cleaned || "file").slice(0, 255);
}

function assertOwner(
  category: FileAssetCategory,
  ownerType: FileAssetOwnerType,
  ownerId: string
) {
  if (!ownerId.trim() || ownerId.length > 100) {
    throw new FileValidationError("Owner ID is required");
  }

  if (category === "resume" || category === "profile-image") {
    if (ownerType !== "profile" || ownerId !== "profile") {
      throw new FileValidationError(
        "Resume and profile image files must belong to the profile owner"
      );
    }

    return;
  }

  if (category === "portfolio-image") {
    if (ownerType !== "project") {
      throw new FileValidationError("Portfolio images must belong to a project");
    }

    if (!OBJECT_ID_PATTERN.test(ownerId)) {
      throw new FileValidationError(
        "Portfolio image owner ID must be a valid project ID"
      );
    }
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

function isValidationError(error: unknown): boolean {
  return error instanceof Error && error.name === "ValidationError";
}

function buildContentDisposition(fileName: string): string {
  const fallback =
    fileName
      .replace(/[^\x20-\x7e]/g, "_")
      .replace(/["\\]/g, "_")
      .slice(0, 200) || "download";

  let encoded = fallback;

  try {
    encoded = encodeURIComponent(fileName);
  } catch {
    encoded = fallback;
  }

  return `attachment; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}

export async function uploadFile(
  file: File,
  category: FileAssetCategory,
  ownerType: FileAssetOwnerType,
  ownerId: string
) {
  console.log('[file-service uploadFile] category:', category, 'ownerType:', ownerType, 'ownerId:', ownerId, 'file.size:', file.size, 'file.name:', file.name, 'file.type:', file.type);
  await connectDB();
  assertOwner(category, ownerType, ownerId);

  const { buffer, detectedType } = await validateFile(file, category);
  const key = generateKey(category, detectedType.ext);
  const originalName = sanitizeOriginalName(file.name);
  const shouldReplace = SINGLETON_CATEGORIES.has(category);

  const existing = shouldReplace
    ? await FileAsset.findOne({ category, ownerType, ownerId, isCurrent: true })
    : null;

  await tigrisClient.send(
    new PutObjectCommand({
      Bucket: TIGRIS_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: detectedType.mime,
      ContentLength: buffer.length,
    })
  );

  let markedExistingNotCurrent = false;

  try {
    if (existing) {
      existing.isCurrent = false;
      await existing.save();
      markedExistingNotCurrent = true;
    }

    const asset = await FileAsset.create({
      key,
      originalName,
      contentType: detectedType.mime,
      size: buffer.length,
      category,
      isCurrent: true,
      ownerType,
      ownerId,
    });

    if (existing) {
      await tigrisClient
        .send(
          new DeleteObjectCommand({
            Bucket: TIGRIS_BUCKET,
            Key: existing.key,
          })
        )
        .catch(() => undefined);

      await existing.deleteOne().catch(() => undefined);
    }

    return {
      file: serializeFile(asset),
      replacedFileId: existing ? String(existing._id) : null,
    };
  } catch (error) {
    if (existing && markedExistingNotCurrent) {
      await FileAsset.updateOne(
        { _id: existing._id },
        { $set: { isCurrent: true } }
      ).catch(() => undefined);
    }

    await tigrisClient
      .send(
        new DeleteObjectCommand({
          Bucket: TIGRIS_BUCKET,
          Key: key,
        })
      )
      .catch(() => undefined);

    if (isDuplicateKeyError(error)) {
      throw new FileConflictError(
        "A current file already exists for this owner and category"
      );
    }

    if (isValidationError(error)) {
      throw new FileValidationError(
        error instanceof Error ? error.message : "File metadata is invalid"
      );
    }

    throw error;
  }
}

export async function getFileAssetById(id: string) {
  if (!OBJECT_ID_PATTERN.test(id)) {
    throw new FileNotFoundError("File not found");
  }

  await connectDB();

  const asset = await FileAsset.findById(id);

  if (!asset) {
    throw new FileNotFoundError("File not found");
  }

  return serializeFile(asset);
}

export async function getFileAssetByKey(key: string) {
  if (!key.startsWith("portfolio/") || key.includes("..")) {
    throw new FileValidationError("Invalid file key");
  }

  await connectDB();

  const asset = await FileAsset.findOne({ key });

  if (!asset) {
    throw new FileNotFoundError("File not found");
  }

  return serializeFile(asset);
}

export async function listFiles(filters: FileAssetFilters = {}) {
  await connectDB();

  const query: Record<string, unknown> = {};

  if (filters.category) query.category = filters.category;
  if (filters.ownerType) query.ownerType = filters.ownerType;
  if (filters.ownerId) query.ownerId = filters.ownerId;
  if (typeof filters.isCurrent === "boolean") {
    query.isCurrent = filters.isCurrent;
  }

  const assets = await FileAsset.find(query).sort({ createdAt: -1 });

  return Promise.all(
    assets.map(async (asset) => ({
      ...serializeFile(asset),
      url: await getFileUrl(asset.key),
    }))
  );
}

export async function getFileUrl(
  key: string,
  options: { download?: boolean; fileName?: string } = {}
) {
  if (!key.startsWith("portfolio/") || key.includes("..")) {
    throw new FileValidationError("Invalid file key");
  }

  const command = new GetObjectCommand({
    Bucket: TIGRIS_BUCKET,
    Key: key,
    ResponseContentDisposition: options.download
      ? buildContentDisposition(
          options.fileName ?? key.split("/").pop() ?? "download"
        )
      : undefined,
  });

  return getSignedUrl(tigrisClient, command, {
    expiresIn: SIGNED_URL_EXPIRY,
  });
}

export async function assertCurrentFileAsset(
  key: string,
  expectedCategory?: FileAssetCategory
) {
  if (!key.startsWith("portfolio/") || key.includes("..")) {
    throw new FileValidationError("Invalid file key");
  }

  await connectDB();

  const asset = await FileAsset.findOne({ key });

  if (!asset) {
    throw new FileNotFoundError("File not found");
  }

  if (!asset.isCurrent) {
    throw new FileNotFoundError("File is not current");
  }

  if (expectedCategory && asset.category !== expectedCategory) {
    throw new FileValidationError("File category does not match");
  }

  return serializeFile(asset);
}

export async function resolveFileUrl(
  key?: string,
  fallbackUrl?: string,
  expectedCategory?: FileAssetCategory
) {
  if (!key) {
    return fallbackUrl ?? "";
  }

  await connectDB();

  const asset = await FileAsset.findOne({ key, isCurrent: true });

  if (!asset) {
    return fallbackUrl ?? "";
  }

  if (expectedCategory && asset.category !== expectedCategory) {
    return fallbackUrl ?? "";
  }

  try {
    return await getFileUrl(asset.key);
  } catch {
    return fallbackUrl ?? "";
  }
}

export async function deleteFile(
  key: string,
  options: { ownerType?: FileAssetOwnerType; ownerId?: string } = {}
) {
  if (!key.startsWith("portfolio/") || key.includes("..")) {
    throw new FileValidationError("Invalid file key");
  }

  await connectDB();

  const file = await FileAsset.findOne({ key });

  if (!file) {
    throw new FileNotFoundError("File not found");
  }

  if (options.ownerType && file.ownerType !== options.ownerType) {
    throw new FileValidationError(
      "File does not belong to the specified owner"
    );
  }

  if (options.ownerId && file.ownerId !== options.ownerId) {
    throw new FileValidationError(
      "File does not belong to the specified owner"
    );
  }

  await tigrisClient.send(
    new DeleteObjectCommand({
      Bucket: TIGRIS_BUCKET,
      Key: key,
    })
  );

  await file.deleteOne();

  return {
    success: true,
    id: String(file._id),
    key: file.key,
  };
}
