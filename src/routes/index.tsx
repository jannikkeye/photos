import { createFileRoute } from "@tanstack/react-router";
import { decode } from "blurhash";
import * as React from "react";
import { galleryPhotosFn } from "~/lib/api/gallery";

export const Route = createFileRoute("/")({
  component: HomePage,
  loader: async () => {
    const photos = await galleryPhotosFn();
    return { photos };
  },
});

function HomePage() {
  const { photos } = Route.useLoaderData();

  if (photos.length === 0) {
    return (
      <div>
        <h1 style={{ fontSize: "2rem", marginBottom: "var(--spacing-md)" }}>
          Fotos
        </h1>
        <p style={{ color: "var(--color-text-secondary)" }}>
          Noch keine Fotos vorhanden. Lade welche hoch!
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ fontSize: "2rem", marginBottom: "var(--spacing-md)" }}>
        Fotos
      </h1>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
          gap: "var(--spacing-md)",
        }}
      >
        {photos.map((photo) => (
          <a
            key={photo.id}
            href={`/photo/${photo.id}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <BlurHashImage
              src={`/images/${photo.filename}_thumb.webp`}
              blurHash={photo.blurHash}
              alt={`Foto ${photo.id}`}
            />
          </a>
        ))}
      </div>
    </div>
  );
}

function BlurHashImage({
  src,
  blurHash,
  alt,
}: {
  src: string;
  blurHash: string | null;
  alt: string;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    if (!blurHash || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const width = 200;
    const height = 150;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const pixels = decode(blurHash, width, height);
    const imageData = new ImageData(
      new Uint8ClampedArray(pixels.buffer as ArrayBuffer),
      width,
      height,
    );
    ctx.putImageData(imageData, 0, 0);
  }, [blurHash]);

  const [loaded, setLoaded] = React.useState(false);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "4/3",
        overflow: "hidden",
        border: "var(--border-width) solid var(--color-border)",
        background: "var(--color-bg-secondary)",
      }}
    >
      {blurHash && !loaded && (
        <canvas
          ref={canvasRef}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          opacity: loaded ? 1 : 0,
          transition: "opacity 0.3s ease",
          position: loaded ? "static" : "absolute",
          top: 0,
          left: 0,
        }}
      />
    </div>
  );
}
