import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/tags")({
  component: TagsPage,
});

function TagsPage() {
  return (
    <div>
      <h1 style={{ fontSize: "2rem", marginBottom: "var(--spacing-md)" }}>
        Tags
      </h1>
      <p style={{ color: "var(--color-text-secondary)" }}>
        Tag-Übersicht wird hier implementiert.
      </p>
    </div>
  );
}
