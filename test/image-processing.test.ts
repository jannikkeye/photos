import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { processImage } from "~/lib/image-processing.server";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TEST_IMAGE = fs.readFileSync(
  path.resolve(__dirname, "fixtures/test-image.jpeg"),
);

describe("processImage", () => {
  it("produces 3 WebP variants from a JPEG buffer", async () => {
    const result = await processImage(TEST_IMAGE);

    expect(result.thumbnail).toBeInstanceOf(Buffer);
    expect(result.thumbnail.length).toBeGreaterThan(0);
    expect(result.medium).toBeInstanceOf(Buffer);
    expect(result.medium.length).toBeGreaterThan(0);
    expect(result.large).toBeInstanceOf(Buffer);
    expect(result.large.length).toBeGreaterThan(0);

    expect(result.thumbnail.length).toBeLessThan(result.medium.length);
    expect(result.medium.length).toBeLessThan(result.large.length);
  });

  it("extracts EXIF data from a JPEG", async () => {
    const result = await processImage(TEST_IMAGE);

    expect(result.exif).not.toBeNull();
    expect(result.exif!.Make).toBe("Canon");
    expect(result.exif!.Model).toBe("Canon EOS R7");
    expect(result.exif!).toHaveProperty("ExposureTime");
    expect(result.exif!).toHaveProperty("ISO");
    expect(result.exif!).toHaveProperty("FNumber");
    expect(result.exif!).toHaveProperty("FocalLength");
    expect(result.exif!).toHaveProperty("DateTimeOriginal");
  });

  it("generates a placeholder data URL", async () => {
    const result = await processImage(TEST_IMAGE);

    expect(result.placeholderDataUrl).toBeDefined();
    expect(typeof result.placeholderDataUrl).toBe("string");
    expect(result.placeholderDataUrl).toMatch(/^data:image\/png;base64,/);
  });
});
