import { createServerFn } from "@tanstack/react-start";
import { and, desc, eq } from "drizzle-orm";
import { db } from "~/lib/db";
import { photos } from "~/lib/db/schema";

export interface GalleryPhoto {
  id: number;
  filename: string;
  blurHash: string | null;
  uploadDate: string;
}

export async function getPublicNonArchivedPhotos(): Promise<GalleryPhoto[]> {
  const result = await db
    .select()
    .from(photos)
    .where(and(eq(photos.visibility, "public"), eq(photos.archived, false)))
    .orderBy(desc(photos.uploadDate));

  return result.map((photo) => ({
    id: photo.id,
    filename: photo.filename,
    blurHash: photo.blurHash,
    uploadDate: photo.uploadDate.toISOString(),
  }));
}

export const galleryPhotosFn = createServerFn({ method: "GET" }).handler(
  async () => {
    return getPublicNonArchivedPhotos();
  },
);
