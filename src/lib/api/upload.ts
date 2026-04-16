import { createServerFn } from "@tanstack/react-start";
import { handleMultiUpload, handleUpload } from "./upload.server";

export type { UploadResult } from "./upload.server";

export const uploadPhoto = createServerFn({ method: "POST" })
  .handler(async (ctx) => {
    const formData = ctx.data as unknown as FormData;
    return handleUpload(formData);
  });

export const uploadMultiplePhotos = createServerFn({ method: "POST" })
  .handler(async (ctx) => {
    const formData = ctx.data as unknown as FormData;
    return handleMultiUpload(formData);
  });
