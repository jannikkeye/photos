import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/photo/$id")({
  component: PhotoDetailPage,
});

function PhotoDetailPage() {
  const { id } = Route.useParams();
  return (
    <div>
      <h1 style={{ fontSize: "2rem", marginBottom: "var(--spacing-md)" }}>
        Foto {id}
      </h1>
      <p style={{ color: "var(--color-text-secondary)" }}>
        Detailansicht wird hier implementiert.
      </p>
    </div>
  );
}
