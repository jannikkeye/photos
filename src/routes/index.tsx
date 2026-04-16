import { createFileRoute } from "@tanstack/react-router";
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
            <PlaceholderImage
              src={`/images/${photo.filename}_thumb.webp`}
              placeholder={photo.placeholderDataUrl}
              alt={`Foto ${photo.id}`}
            />
          </a>
        ))}
      </div>
    </div>
  );
}

function PlaceholderImage({
  src,
  placeholder,
  alt,
}: {
  src: string;
  placeholder: string | null;
  alt: string;
}) {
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
      {placeholder && !loaded && (
        <img
          src={placeholder}
          alt=""
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: loaded ? 1 : 0,
          transition: "opacity 0.3s ease",
        }}
      />
    </div>
  );
}
