import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { requireAdmin } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

function getExtFromMime(mime: string): string {
  switch (mime) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/avif":
      return "avif";
    case "image/gif":
      return "gif";
    default:
      return "png";
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();

    const formData = await request.formData();
    const files = formData.getAll("files").filter((f): f is File => f instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "No image files were provided." },
        { status: 400 }
      );
    }

    const uploadedUrls: string[] = [];
    const uploadDir = path.resolve(process.cwd(), "public/uploads/products");

    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        return NextResponse.json(
          { error: `Unsupported file type: ${file.type}. Use JPG, PNG, WebP, or AVIF.` },
          { status: 400 }
        );
      }
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `File "${file.name}" exceeds the 5 MB size limit.` },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      try {
        await mkdir(uploadDir, { recursive: true });
        const ext = getExtFromMime(file.type);
        const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
        await writeFile(path.join(uploadDir, filename), buffer);
        uploadedUrls.push(`/uploads/products/${filename}`);
      } catch {
        // Fallback for read-only serverless filesystems
        const base64 = buffer.toString("base64");
        uploadedUrls.push(`data:${file.type};base64,${base64}`);
      }
    }

    return NextResponse.json({ urls: uploadedUrls }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
