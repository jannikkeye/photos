import { eq } from "drizzle-orm";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { handleMultiUpload } from "~/lib/api/upload.server";
import { db } from "~/lib/db/index.server";
import { photos } from "~/lib/db/schema";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TEST_IMAGE = fs.readFileSync(
  path.resolve(__dirname, "fixtures/test-image.jpeg"),
);

function createFormDataWithMultipleFiles(): FormData {
  const formData = new FormData();
  const files = [
    new File([TEST_IMAGE], "photo1.jpeg", { type: "image/jpeg" }),
    new File([TEST_IMAGE], "photo2.jpeg", { type: "image/jpeg" }),
  ];
  for (const file of files) {
    formData.append("files", file);
  }
  return formData;
}

describe("handleMultiUpload", () => {
  const insertedIds: number[] = [];

  afterAll(async () => {
    for (const id of insertedIds) {
      await db.delete(photos).where(eq(photos.id, id));
    }
    const publicDir = path.resolve(process.cwd(), "public/images");
    const originalsDir = path.resolve(process.cwd(), "data/originals");
    for (const id of insertedIds) {
      const [photo] = await db
        .select()
        .from(photos)
        .where(eq(photos.id, id))
        .limit(1);
      if (!photo) continue;
      const fn = photo.filename;
      const variants = [
        `${fn}_thumb.webp`,
        `${fn}_medium.webp`,
        `${fn}_full.webp`,
      ];
      for (const v of variants) {
        const p = path.join(publicDir, v);
        if (fs.existsSync(p)) fs.unlinkSync(p);
      }
      const origPath = path.join(originalsDir, `${fn}.jpeg`);
      if (fs.existsSync(origPath)) fs.unlinkSync(origPath);
    }
  });

  it("processes multiple files through the same pipeline and creates individual photo records", async () => {
    const formData = createFormDataWithMultipleFiles();
    const results = await handleMultiUpload(formData);

    expect(results).toHaveLength(2);

    for (const result of results) {
      expect(result.id).toBeDefined();
      expect(typeof result.id).toBe("number");
      expect(result.filename).toBeDefined();
      expect(result.photographer).toBe("-");
      expect(result.visibility).toBe("public");
      expect(result.archived).toBe(false);
      expect(result.placeholderDataUrl).toBeTruthy();
      expect(result.placeholderDataUrl).toMatch(/^data:image\/png;base64,/);
      expect(result.exif).not.toBeNull();
      insertedIds.push(result.id);
    }

    const publicDir = path.resolve(process.cwd(), "public/images");
    for (const result of results) {
      const fn = result.filename;
      expect(
        fs.existsSync(path.join(publicDir, `${fn}_thumb.webp`)),
      ).toBe(true);
      expect(
        fs.existsSync(path.join(publicDir, `${fn}_medium.webp`)),
      ).toBe(true);
      expect(
        fs.existsSync(path.join(publicDir, `${fn}_full.webp`)),
      ).toBe(true);
    }
  });

  it("returns empty array when no files provided", async () => {
    const formData = new FormData();
    const results = await handleMultiUpload(formData);
    expect(results).toHaveLength(0);
  });
});
