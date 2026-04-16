import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/login/verify")({
  component: LoginVerifyPage,
});

function LoginVerifyPage() {
  return (
    <div>
      <h1 style={{ fontSize: "2rem", marginBottom: "var(--spacing-md)" }}>
        Verifizierung
      </h1>
      <p style={{ color: "var(--color-text-secondary)" }}>
        Token-Verifizierung wird hier implementiert.
      </p>
    </div>
  );
}
