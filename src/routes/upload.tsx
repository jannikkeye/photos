import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { uploadPhoto } from "~/lib/api/upload";

export const Route = createFileRoute("/upload")({
  component: UploadPage,
});

type FileStatus =
  | { state: "pending" }
  | { state: "uploading" }
  | { state: "done"; id: number; filename: string }
  | { state: "error"; error: string };

interface TrackedFile {
  file: File;
  status: FileStatus;
}

function UploadPage() {
  const [files, setFiles] = React.useState<TrackedFile[]>([]);
  const [dragOver, setDragOver] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  function addFiles(fileList: FileList | File[]) {
    const newFiles: TrackedFile[] = Array.from(fileList).map((file) => ({
      file,
      status: { state: "pending" } as FileStatus,
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(true);
  }

  function handleDragLeave() {
    setDragOver(false);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(e.target.files);
      e.target.value = "";
    }
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleUploadAll() {
    const pending = files
      .map((f, i) => ({ f, i }))
      .filter(({ f }) => f.status.state === "pending");

    for (const { i } of pending) {
      setFiles((prev) => {
        const next = [...prev];
        next[i] = { ...next[i], status: { state: "uploading" } };
        return next;
      });

      try {
        const formData = new FormData();
        formData.append("file", files[i].file);
        const result = await uploadPhoto({ data: formData as unknown as undefined });
        setFiles((prev) => {
          const next = [...prev];
          next[i] = {
            ...next[i],
            status: { state: "done", id: result.id, filename: result.filename },
          };
          return next;
        });
      } catch (err) {
        setFiles((prev) => {
          const next = [...prev];
          next[i] = {
            ...next[i],
            status: {
              state: "error",
              error: err instanceof Error ? err.message : "Upload fehlgeschlagen",
            },
          };
          return next;
        });
      }
    }
  }

  const hasPending = files.some((f) => f.status.state === "pending");
  const hasUploading = files.some((f) => f.status.state === "uploading");
  const allDone = files.length > 0 && files.every((f) => f.status.state === "done");

  return (
    <div>
      <h1 style={{ fontSize: "2rem", marginBottom: "var(--spacing-md)" }}>
        Hochladen
      </h1>

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: `${dragOver ? "3px" : "var(--border-width)"} dashed var(--color-border)`,
          padding: "var(--spacing-xl)",
          textAlign: "center",
          cursor: "pointer",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "var(--spacing-sm)",
          background: dragOver ? "var(--color-bg-secondary)" : "transparent",
          transition: "background 0.2s",
          maxWidth: "600px",
        }}
      >
        <span style={{ fontSize: "1.25rem" }}>Bilder hierher ziehen oder klicken</span>
        <span style={{ color: "var(--color-text-secondary)", fontSize: "0.875rem" }}>
          Mehrere Dateien möglich (JPEG, PNG, WebP, TIFF)
        </span>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/tiff"
          multiple
          onChange={handleFileChange}
          style={{ display: "none" }}
        />
      </div>

      {files.length > 0 && (
        <div style={{ marginTop: "var(--spacing-md)", maxWidth: "600px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "var(--spacing-sm)",
            }}
          >
            <span>{files.length} Datei{files.length !== 1 ? "en" : ""} ausgewählt</span>
            <button
              onClick={handleUploadAll}
              disabled={!hasPending || hasUploading}
              style={{
                opacity: !hasPending || hasUploading ? 0.5 : 1,
                cursor: !hasPending || hasUploading ? "not-allowed" : "pointer",
              }}
            >
              {hasUploading ? "Wird hochgeladen…" : "Alle hochladen"}
            </button>
          </div>

          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: "var(--spacing-xs)",
            }}
          >
            {files.map((tracked, i) => (
              <li
                key={`${tracked.file.name}-${i}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "var(--spacing-xs) var(--spacing-sm)",
                  border: "var(--border-width) solid var(--color-border)",
                }}
              >
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
                  {tracked.file.name}
                </span>
                <span
                  style={{
                    flexShrink: 0,
                    marginLeft: "var(--spacing-sm)",
                    fontSize: "0.875rem",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  {(tracked.file.size / 1024 / 1024).toFixed(1)} MB
                </span>
                <StatusBadge status={tracked.status} />
                {tracked.status.state === "pending" && (
                  <button
                    onClick={() => removeFile(i)}
                    style={{ marginLeft: "var(--spacing-sm)", cursor: "pointer" }}
                  >
                    ✕
                  </button>
                )}
                {tracked.status.state === "done" && (
                  <a
                    href={`/photo/${tracked.status.id}`}
                    style={{ marginLeft: "var(--spacing-sm)" }}
                  >
                    Ansehen
                  </a>
                )}
              </li>
            ))}
          </ul>

          {allDone && (
            <p style={{ marginTop: "var(--spacing-md)", color: "green" }}>
              Alle Bilder erfolgreich hochgeladen!
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: FileStatus }) {
  switch (status.state) {
    case "pending":
      return <span style={{ marginLeft: "var(--spacing-sm)", fontSize: "0.875rem" }}>⏳</span>;
    case "uploading":
      return <span style={{ marginLeft: "var(--spacing-sm)", fontSize: "0.875rem" }}>⬆️</span>;
    case "done":
      return <span style={{ marginLeft: "var(--spacing-sm)", fontSize: "0.875rem", color: "green" }}>✓</span>;
    case "error":
      return (
        <span style={{ marginLeft: "var(--spacing-sm)", fontSize: "0.875rem", color: "red" }} title={status.error}>
          ✗
        </span>
      );
  }
}
