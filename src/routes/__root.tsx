import { createRootRoute, HeadContent, Link, Scripts } from "@tanstack/react-router";
import * as React from "react";
import appCss from "~/styles/app.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Fotos" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href:
          "https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@400;600&display=swap",
      },
    ],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" data-theme="light">
      <head>
        <HeadContent />
      </head>
      <body>
        <nav
          style={{
            borderBottom: "var(--border-width) solid var(--color-border)",
            padding: "var(--spacing-md) var(--spacing-lg)",
            display: "flex",
            gap: "var(--spacing-lg)",
            alignItems: "center",
          }}
        >
          <Link
            to="/"
            style={{
              textDecoration: "none",
              fontWeight: 700,
              fontSize: "1.25rem",
            }}
          >
            Fotos
          </Link>
          <Link
            to="/upload"
            activeProps={{
              style: { textDecoration: "underline" },
            }}
          >
            Hochladen
          </Link>
          <Link
            to="/tags"
            activeProps={{
              style: { textDecoration: "underline" },
            }}
          >
            Tags
          </Link>
          <Link
            to="/archive"
            activeProps={{
              style: { textDecoration: "underline" },
            }}
          >
            Archiv
          </Link>
          <div style={{ marginLeft: "auto" }}>
            <Link to="/login">Anmelden</Link>
          </div>
        </nav>
        <main style={{ padding: "var(--spacing-lg)" }}>{children}</main>
        <Scripts />
      </body>
    </html>
  );
}
