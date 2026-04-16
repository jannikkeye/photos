import { createServerFn } from "@tanstack/react-start";
import { getPublicNonArchivedPhotos } from "./gallery.server";

export const galleryPhotosFn = createServerFn({ method: "GET" }).handler(
  async () => {
    return getPublicNonArchivedPhotos();
  },
);

export type { GalleryPhoto } from "./gallery.server";
