import { Transformer } from "@napi-rs/image";
import exifr from "exifr";

export interface ExifData {
  Make?: string;
  Model?: string;
  LensModel?: string;
  ExposureTime?: number;
  FNumber?: number;
  ISO?: number;
  FocalLength?: number;
  DateTimeOriginal?: Date;
  [key: string]: unknown;
}

export interface ProcessedImage {
  thumbnail: Buffer;
  medium: Buffer;
  large: Buffer;
  exif: ExifData | null;
  placeholderDataUrl: string;
}

const THUMB_SIZE = 300;
const MEDIUM_SIZE = 1200;
const LARGE_SIZE = 2400;
const PLACEHOLDER_SIZE = 8;

function generatePlaceholderDataUrl(buffer: Buffer): string {
  const png = new Transformer(buffer).resize(PLACEHOLDER_SIZE).pngSync();
  return `data:image/png;base64,${png.toString("base64")}`;
}

export async function processImage(buffer: Buffer): Promise<ProcessedImage> {
  const [thumbnail, medium, large, exif] = await Promise.all([
    new Transformer(buffer).resize(THUMB_SIZE).webp(),
    new Transformer(buffer).resize(MEDIUM_SIZE).webp(),
    new Transformer(buffer).resize(LARGE_SIZE).webp(),
    exifr.parse(buffer).catch(() => null),
  ]);

  const placeholderDataUrl = generatePlaceholderDataUrl(buffer);

  return { thumbnail, medium, large, exif, placeholderDataUrl };
}
