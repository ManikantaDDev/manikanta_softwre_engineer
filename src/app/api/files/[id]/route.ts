import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import {
  FileNotFoundError,
  getFileAssetById,
  getFileUrl,
} from "@/lib/storage/file-service";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured yet." },
      { status: 503 }
    );
  }

  try {
    const asset = await getFileAssetById(params.id);

    if (asset.category !== "document" && !asset.isCurrent) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    if (asset.category === "document") {
      const isAdmin = await getAdminSession();

      if (!isAdmin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const download = request.nextUrl.searchParams.get("download") === "true";
    const url = await getFileUrl(asset.key, {
      download,
      fileName: asset.originalName,
    });
    const response = NextResponse.redirect(url, 302);

    response.headers.set(
      "Cache-Control",
      asset.category === "document"
        ? "private, no-store"
        : "public, max-age=60"
    );

    return response;
  } catch (error) {
    if (error instanceof FileNotFoundError) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    return NextResponse.json(
      { error: "Failed to access file" },
      { status: 500 }
    );
  }
}
