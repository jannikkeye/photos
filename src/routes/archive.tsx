import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/archive")({
  component: ArchivePage,
});

function ArchivePage() {
  return (
    <div>
      <h1 style={{ fontSize: "2rem", marginBottom: "var(--spacing-md)" }}>
        Archiv
      </h1>
      <p style={{ color: "var(--color-text-secondary)" }}>
        Archivierte Fotos werden hier implementiert.
      </p>
    </div>
  );
}
