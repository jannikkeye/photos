import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/login/")({
  component: LoginPage,
});

function LoginPage() {
  return (
    <div>
      <h1 style={{ fontSize: "2rem", marginBottom: "var(--spacing-md)" }}>
        Anmelden
      </h1>
      <p style={{ color: "var(--color-text-secondary)" }}>
        Magic Link Login wird hier implementiert.
      </p>
    </div>
  );
}
