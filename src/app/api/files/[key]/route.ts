import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import {
  FileNotFoundError,
  FileValidationError,
  getFileAssetByKey,
  getFileUrl,
} from "@/lib/storage/file-service";

export const dynamic = "force-dynamic";

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 30;

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const rateLimitStore = new Map<string, RateLimitEntry>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }

  entry.count += 1;
  return false;
}

export async function GET(
  request: NextRequest,
  { params }: { params: { key: string } }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured yet." },
      { status: 503 }
    );
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  const key = params.key;

  try {
    const asset = await getFileAssetByKey(key);

    if (asset.category === "document") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!asset.isCurrent) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const download = request.nextUrl.searchParams.get("download") === "true";
    const url = await getFileUrl(asset.key, {
      download,
      fileName: asset.originalName,
    });

    const response = NextResponse.redirect(url, 302);

    response.headers.set("Cache-Control", "public, max-age=60");

    return response;
  } catch (error) {
    if (error instanceof FileNotFoundError) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    if (error instanceof FileValidationError) {
      return NextResponse.json({ error: "Invalid file key" }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Failed to access file" },
      { status: 500 }
    );
  }
}
