import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getPublicNonArchivedPhotos } from "~/lib/api/gallery.server";
import { db } from "~/lib/db/index.server";
import { photos } from "~/lib/db/schema";

describe("gallery API", () => {
  let insertedIds: number[] = [];

  beforeAll(async () => {
    const now = new Date();
    const testPhotos = [
      {
        filename: "test_oldest",
        photographer: "-" as const,
        visibility: "public" as const,
        archived: false,
        placeholderDataUrl: "data:image/png;base64,iVBORw0KGgo=",
        uploadDate: new Date(now.getTime() - 2000),
        exif: null,
      },
      {
        filename: "test_middle",
        photographer: "j" as const,
        visibility: "public" as const,
        archived: false,
        placeholderDataUrl: "data:image/png;base64,iVBORw0KGgo=",
        uploadDate: new Date(now.getTime() - 1000),
        exif: null,
      },
      {
        filename: "test_private",
        photographer: "a" as const,
        visibility: "private" as const,
        archived: false,
        placeholderDataUrl: "data:image/png;base64,iVBORw0KGgo=",
        uploadDate: now,
        exif: null,
      },
      {
        filename: "test_archived",
        photographer: "-" as const,
        visibility: "public" as const,
        archived: true,
        placeholderDataUrl: "data:image/png;base64,iVBORw0KGgo=",
        uploadDate: now,
        exif: null,
      },
      {
        filename: "test_newest",
        photographer: "j" as const,
        visibility: "public" as const,
        archived: false,
        placeholderDataUrl: "data:image/png;base64,iVBORw0KGgo=",
        uploadDate: now,
        exif: null,
      },
    ];

    const inserted = await db.insert(photos).values(testPhotos).returning();
    insertedIds = inserted.map((p) => p.id);
  });

  afterAll(async () => {
    for (const id of insertedIds) {
      await db.delete(photos).where(eq(photos.id, id));
    }
  });

  it("fetches only public, non-archived photos sorted by upload date newest first", async () => {
    const result = await getPublicNonArchivedPhotos();

    const resultFilenames = result.map((p: { filename: string }) => p.filename);

    expect(resultFilenames).not.toContain("test_private");
    expect(resultFilenames).not.toContain("test_archived");

    const newestIdx = resultFilenames.indexOf("test_newest");
    const oldestIdx = resultFilenames.indexOf("test_oldest");
    const middleIdx = resultFilenames.indexOf("test_middle");

    expect(newestIdx).toBeLessThan(oldestIdx);
    expect(middleIdx).toBeLessThan(oldestIdx);
  });
});
