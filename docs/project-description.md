# Photos — Projektbeschreibung

## Überblick

Private Foto-Galerie-Webanwendung für Jannik und seine Frau. Bilder werden organisiert, mit Metadaten angereichert und durchsuchbar gemacht — mit Unterscheidung zwischen öffentlichen und privaten Fotos.

## Tech Stack

- **Framework**: React + TanStack Start, pnpm, TypeScript
- **ORM**: Drizzle ORM mit SQLite (lokal)
- **Styling**: Tailwind CSS, brutalistischer Stil
- **Theming**: CSS Custom Properties (Light + Dark, erweiterbar)
- **Bildoptimierung**: @napi-rs/image (WebP, 3 Größen)
- **EXIF**: exifr
- **Blur-Hash**: Generierung beim Upload, gespeichert in DB
- **LLM**: Ollama mit llava Vision-Modell, konfigurierbare URL
- **Auth**: Magic Link per Resend, Cookie-basierte Session
- **E-Mail**: Resend

## Architektur

### Bildspeicher

- Public-Bilder: `public/images/` (statisch ausgeliefert)
- Private-Bilder: `data/images/` (über API-Route mit Session-Check)
- Original-Bilder werden behalten (in `data/originals/`)

### Bildoptimierung

Beim Upload werden generiert:

- **Thumbnail**: ~300px WebP
- **Medium**: ~1200px WebP
- **Full**: ~2400px WebP
- **Original**: Unverändert behalten

### EXIF-Daten

Beim Upload extrahiert und in DB gespeichert:

- Kamera, Objektiv, Blende, Verschlusszeit, ISO, Brennweite, Datum/Uhrzeit
- Keine GPS-Anzeige

### Fotograf-Zuordnung

Hardcodiert pro Bild: `j` (Jannik), `a` (Frau), `-` (unbekannt)

### Tags

- Viele-Tags-pro-Bild (Many-to-Many)
- LLM (Ollama/llava) schlägt Tags vor → User bestätigt/ändert
- Konfigurierbare Ollama-URL

### Auth

- Magic Link per E-Mail (Resend)
- Cookie-basierte Session
- Rate-Limiting auf Login-Route
- 2 feste Nutzer (keine Registrierung)

### UI

- **Sprache**: Nur Deutsch
- **Stil**: Brutalistisch, minimal
- **Galerie**: Uniformes Raster, Infinite Scroll
- **Detail**: Eigene Seite mit Pfeil-Navigation + EXIF-Panel
- **Upload**: Drag & Drop Multi-Upload + Nach-Upload-Metadaten-Formular
- **Filter**: Fotograf, Tags, Sichtbarkeit, Datum
- **Sortierung**: Upload-Datum, Aufnahme-Datum (EXIF)
- **Responsive**: Desktop-first
- **Prefetching**: Viewport + 2 Zeilen
- **Archivierung**: Soft Delete (kein echtes Löschen)

### Module

1. **Image Processing Pipeline** — Rohes Bild → optimierte Varianten + EXIF + BlurHash
2. **Image Storage** — public vs. private Pfade, store/retrieve Interface
3. **Database Layer** — Drizzle ORM Schema + Migrationen + CRUD
4. **Auth Module** — Magic Link Flow, Session-Management, Rate-Limiting
5. **LLM Tagging Module** — Bild → Tag-Vorschläge über Ollama/llava
6. **API Layer** — TanStack Start Server Functions
7. **UI Components** — Gallery Grid, Detail Page, Upload Form, Tag Filter, Theme Switcher

### Datenbank-Schema

- `users` — id, email, name
- `sessions` — id, userId, token, expiresAt
- `photos` — id, filename, photographer (j/a/-), visibility (public/private), archived, blurHash, uploadDate, takenDate, exif (JSON)
- `tags` — id, name
- `photo_tags` — photoId, tagId
- `magic_link_tokens` — id, email, token, expiresAt, used

## Out of Scope

- Bildbearbeitung (Crop, Rotate, Filter)
- Favoriten-Funktion
- Original-Bild-Download
- GPS-Daten-Anzeige
- Offene Registrierung / User-Verwaltung
- Volltextsuche
- Echtes Löschen von Bildern
- Optimistic Updates
- OAuth-Login
- Mobile-first / Touch-Gesten
- Video-Unterstützung
- Kommentar- oder Rating-System
- Social-Sharing

## Hosting

Noch offen. Architektur (lokale SQLite + lokaler Dateispeicher) erfordert Single-Server-Ansatz (VPS).

## Abhängigkeiten

- Ollama muss separat installiert und konfiguriert werden
- Resend benötigt eine verifizierte Domain für E-Mail-Versand
