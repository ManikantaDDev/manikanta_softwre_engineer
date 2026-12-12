import "server-only";

import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { tigrisClient, TIGRIS_BUCKET } from "@/lib/storage/tigris";

import { randomUUID } from "crypto";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_PDF_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "application/pdf": ".pdf",
};

type UploadCategory = "images" | "resumes";

export async function uploadFile(file: File, category: UploadCategory) {
  const extension = ALLOWED_TYPES[file.type];

  if (!extension) {
    throw new Error("Unsupported file type");
  }

  const isPdf = file.type === "application/pdf";

  if (isPdf && category !== "resumes") {
    throw new Error("PDF files are only allowed for resumes");
  }

  if (!isPdf && category !== "images") {
    throw new Error("Only PDFs are allowed for resumes");
  }

  const maxSize = isPdf ? MAX_PDF_SIZE : MAX_IMAGE_SIZE;

  if (file.size === 0 || file.size > maxSize) {
    throw new Error("Invalid file size");
  }

  const key = `portfolio/${category}/${randomUUID()}${extension}`;

  const buffer = Buffer.from(await file.arrayBuffer());

  await tigrisClient.send(
    new PutObjectCommand({
      Bucket: TIGRIS_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: file.type,
      ContentLength: buffer.length,
    }),
  );

  return {
    key,
    originalName: file.name,
    contentType: file.type,
    size: file.size,
  };
}

export async function getFileUrl(key: string) {
  const command = new GetObjectCommand({
    Bucket: TIGRIS_BUCKET,
    Key: key,
  });

  return getSignedUrl(tigrisClient, command, {
    expiresIn: 300,
  });
}

export async function deleteFile(key: string) {
  if (!key.startsWith("portfolio/") || key.includes("..")) {
    throw new Error("Invalid file key");
  }

  await tigrisClient.send(
    new DeleteObjectCommand({
      Bucket: TIGRIS_BUCKET,
      Key: key,
    }),
  );

  return { success: true };
}
