import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { db } from "~/lib/db/index.server";
import { photos } from "~/lib/db/schema";
import { type ExifData, processImage } from "~/lib/image-processing.server";

const PUBLIC_IMAGES_DIR = path.resolve(process.cwd(), "public/images");
const ORIGINALS_DIR = path.resolve(process.cwd(), "data/originals");

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function generateFilename(originalName: string): string {
  const ext = path.extname(originalName) || ".jpg";
  const hash = crypto.randomBytes(16).toString("hex");
  return `${hash}${ext}`;
}

export interface UploadResult {
  id: number;
  filename: string;
  photographer: string;
  visibility: string;
  archived: boolean;
  placeholderDataUrl: string | null;
  uploadDate: string;
  takenDate: string | null;
  exif: Record<string, string | number | null> | null;
}

function toSerializableExif(exif: ExifData | null): Record<string, string | number | null> | null {
  if (!exif) return null;
  const result: Record<string, string | number | null> = {};
  for (const [key, value] of Object.entries(exif)) {
    if (typeof value === "string" || typeof value === "number") {
      result[key] = value;
    } else if (value instanceof Date) {
      result[key] = value.toISOString();
    } else if (value === null || value === undefined) {
      result[key] = null;
    } else {
      result[key] = String(value);
    }
  }
  return result;
}

export async function handleMultiUpload(formData: FormData): Promise<UploadResult[]> {
  const files = formData.getAll("files").filter((v): v is File => v instanceof File);

  if (files.length === 0) return [];

  const results: UploadResult[] = [];
  for (const file of files) {
    const singleForm = new FormData();
    singleForm.append("file", file);
    const result = await handleUpload(singleForm);
    results.push(result);
  }
  return results;
}

export async function handleUpload(formData: FormData): Promise<UploadResult> {
  const file = formData.get("file") as File | null;

  if (!file) {
    throw new Error("No file provided");
  }

  ensureDir(PUBLIC_IMAGES_DIR);
  ensureDir(ORIGINALS_DIR);

  const filename = generateFilename(file.name);
  const baseName = path.basename(filename, path.extname(filename));

  const fileBuffer = Buffer.from(await file.arrayBuffer());

  const processed = await processImage(fileBuffer);

  const thumbPath = path.join(PUBLIC_IMAGES_DIR, `${baseName}_thumb.webp`);
  const mediumPath = path.join(PUBLIC_IMAGES_DIR, `${baseName}_medium.webp`);
  const fullPath = path.join(PUBLIC_IMAGES_DIR, `${baseName}_full.webp`);
  const originalPath = path.join(ORIGINALS_DIR, filename);

  await Promise.all([
    fs.promises.writeFile(thumbPath, processed.thumbnail),
    fs.promises.writeFile(mediumPath, processed.medium),
    fs.promises.writeFile(fullPath, processed.large),
    fs.promises.writeFile(originalPath, fileBuffer),
  ]);

  const takenDate = processed.exif?.DateTimeOriginal
    ? new Date(processed.exif.DateTimeOriginal)
    : null;

  const [photo] = await db
    .insert(photos)
    .values({
      filename: baseName,
      photographer: "-",
      visibility: "public",
      archived: false,
      placeholderDataUrl: processed.placeholderDataUrl,
      uploadDate: new Date(),
      takenDate,
      exif: processed.exif as unknown as Record<string, unknown>,
    })
    .returning();

  const result: UploadResult = {
    id: photo!.id,
    filename: photo!.filename,
    photographer: photo!.photographer,
    visibility: photo!.visibility,
    archived: photo!.archived,
    placeholderDataUrl: photo!.placeholderDataUrl,
    uploadDate: photo!.uploadDate.toISOString(),
    takenDate: photo!.takenDate?.toISOString() ?? null,
    exif: toSerializableExif(processed.exif),
  };

  return result;
}
