# Plan: Private Foto-Galerie

> Source PRD: [GitHub Issue #1](https://github.com/jannikkeye/photos/issues/1)

## Architectural decisions

Durable decisions that apply across all phases:

- **Routes**: `/` (Gallery), `/photo/:id` (Detail), `/login` (Magic Link Request), `/login/verify` (Magic Link Verification), `/upload` (Upload), `/tags` (Tag Overview), `/archive` (Archived Photos)
- **Schema**: `users` (id, email, name), `sessions` (id, userId, token, expiresAt), `photos` (id, filename, photographer, visibility, archived, blurHash, uploadDate, takenDate, exif JSON), `tags` (id, name), `photo_tags` (photoId, tagId), `magic_link_tokens` (id, email, token, expiresAt, used)
- **Key models**: Photo, Tag, User, Session
- **Storage**: `public/images/` for public images (static), `data/images/` for private images (API-Route), `data/originals/` for originals
- **Auth**: Magic Link via Resend, HTTP-only cookie session, rate-limited login route
- **Image pipeline**: @napi-rs/image → WebP in 3 sizes (thumb ~300px, medium ~1200px, full ~2400px) + original preserved
- **EXIF**: exifr extraction at upload, stored as JSON in photos table, no GPS display
- **LLM**: Ollama with llava, configurable URL, tag suggestions with user confirmation
- **Theming**: CSS Custom Properties, Light + Dark initial, extensible
- **Language**: German UI only
- **Styling**: Tailwind CSS, brutalist aesthetic

---

## Phase 1: Projekt-Scaffold

**User stories**: (infrastructure — enables all subsequent stories)

### What to build

Set up the TanStack Start project with pnpm and TypeScript. Configure Drizzle ORM with a local SQLite database and run initial migrations for all tables (`users`, `sessions`, `photos`, `tags`, `photo_tags`, `magic_link_tokens`). Set up Tailwind CSS with a brutalist baseline style and CSS Custom Properties for theming. Create the route structure (`/`, `/photo/:id`, `/login`, `/login/verify`, `/upload`, `/tags`, `/archive`). Verify the app starts and renders a placeholder page on each route.

### Acceptance criteria

- [ ] TanStack Start app boots and renders on all defined routes
- [ ] Drizzle ORM connected to SQLite with all 6 tables migrated
- [ ] Tailwind CSS applied with brutalist baseline
- [ ] CSS Custom Properties defined for theming foundation
- [ ] pnpm project with TypeScript strict mode

---

## Phase 2: Image Upload + Verarbeitung

**User stories**: 1, 5

### What to build

Build a single-image upload form at `/upload`. On submit, the image is processed through the pipeline: @napi-rs/image generates WebP in 3 sizes (thumbnail, medium, full), exifr extracts EXIF data, a blurHash is generated. All processed images are stored in `public/images/` (public by default). Original is preserved in `data/originals/`. A photo record is created in the database with filename, blurHash, EXIF JSON, upload date, and taken date (from EXIF). Visibility defaults to public, photographer defaults to `-`.

### Acceptance criteria

- [ ] Single image upload form works at `/upload`
- [ ] 3 WebP sizes generated (thumb ~300px, medium ~1200px, full ~2400px)
- [ ] EXIF data extracted and stored in DB
- [ ] BlurHash generated and stored in DB
- [ ] Original preserved in `data/originals/`
- [ ] Photo record created in `photos` table
- [ ] Visibility defaults to public

---

## Phase 3: Gallery Gitter

**User stories**: 8

### What to build

Build the main gallery page at `/`. Photos are displayed in a uniform grid. Each photo card shows the thumbnail with blurHash placeholder while loading. Clicking a thumbnail navigates to `/photo/:id`. Photos are initially sorted by upload date (newest first). Only non-archived, public photos are shown to unauthenticated visitors.

### Acceptance criteria

- [ ] Gallery displays photos in uniform grid at `/`
- [ ] BlurHash placeholder shown while thumbnail loads
- [ ] Click on thumbnail navigates to `/photo/:id`
- [ ] Sorted by upload date (newest first)
- [ ] Only non-archived, public photos shown

---

## Phase 4: Multi-Upload

**User stories**: 2

### What to build

Extend the upload form at `/upload` to support drag & drop of multiple files. Each file goes through the same processing pipeline as Phase 2. A progress indicator shows the status of each file. After all files are processed, a metadata form appears for each uploaded image (photographer, tags, visibility — covered in Phase 6).

### Acceptance criteria

- [ ] Drag & drop zone accepts multiple files
- [ ] File picker also supports multi-select
- [ ] Progress indicator per file during upload/processing
- [ ] All files processed through same pipeline (WebP, EXIF, blurHash)
- [ ] Individual photo records created in DB for each file

---

## Phase 5: Detailansicht + EXIF

**User stories**: 10, 11

### What to build

Build the photo detail page at `/photo/:id`. The page shows the full-size image and an EXIF panel with standard photography metadata (camera, lens, aperture, shutter speed, ISO, focal length, date/time). Left/right arrow buttons or keyboard arrows navigate to the previous/next photo within the current gallery context (filtered/sorted state preserved).

### Acceptance criteria

- [ ] Detail page shows full-size WebP image
- [ ] EXIF panel displays camera, lens, aperture, shutter speed, ISO, focal length, date/time
- [ ] No GPS data displayed
- [ ] Arrow navigation (UI buttons + keyboard) to previous/next photo
- [ ] Navigation preserves gallery context (filter/sort state)

---

## Phase 6: Metadaten

**User stories**: 3, 4, 5

### What to build

Add metadata editing to uploaded photos. Photographer can be set to j/a/- per photo. Tags can be created, assigned, and removed (many-to-many). Visibility (public/private) can be toggled per photo — toggling to private moves processed images from `public/images/` to `data/images/`. Metadata can be set during the post-upload form and edited on the detail page.

### Acceptance criteria

- [ ] Photographer selectable per photo (j/a/-)
- [ ] Tags can be created, assigned to, and removed from photos
- [ ] Visibility toggle per photo (public/private)
- [ ] Toggling to private moves images to `data/images/`
- [ ] Toggling to public moves images back to `public/images/`
- [ ] Metadata editable on detail page and post-upload form

---

## Phase 7: Authentifizierung

**User stories**: 17

### What to build

Implement Magic Link authentication. At `/login`, the user enters their email. A token is generated, stored in `magic_link_tokens`, and sent via Resend. At `/login/verify?token=...`, the token is validated and a cookie-based session is created. Sessions are stored in the `sessions` table. Rate limiting is applied to the magic link request route. Only pre-registered email addresses (in `users` table) can request magic links.

### Acceptance criteria

- [ ] Magic Link request form at `/login`
- [ ] Email sent via Resend with verification link
- [ ] Token validation at `/login/verify?token=...`
- [ ] Cookie-based session created on successful verification
- [ ] Rate limiting on magic link request route
- [ ] Only pre-registered emails accepted
- [ ] Expired or used tokens rejected

---

## Phase 8: Private-Bilder-Schutz

**User stories**: 9

### What to build

Protect private images so they are only accessible to authenticated users. Private images stored in `data/images/` are served via an API route that checks the session cookie. The gallery at `/` shows public photos to everyone and adds private photos for authenticated users. The detail page at `/photo/:id` returns 404 for private photos accessed by unauthenticated visitors.

### Acceptance criteria

- [ ] Private images served via authenticated API route only
- [ ] Unauthenticated users cannot access private image files directly
- [ ] Gallery shows public + private photos to logged-in users
- [ ] Gallery shows only public photos to visitors
- [ ] Detail page returns 404 for private photos without auth

---

## Phase 9: Filter & Sortierung

**User stories**: 12, 13, 14, 15, 16

### What to build

Add filter and sort controls to the gallery. Users can filter by photographer (j/a/-), by tag (select one or multiple), by visibility (public/private), and by date range (upload date or taken date). Sort options: upload date ascending/descending, taken date ascending/descending. Filter state is reflected in the URL as query parameters for shareable/bookmarkable filter views.

### Acceptance criteria

- [ ] Filter by photographer (j/a/-)
- [ ] Filter by one or multiple tags
- [ ] Filter by visibility (public/private/all)
- [ ] Filter by date range (upload or taken date)
- [ ] Sort by upload date asc/desc
- [ ] Sort by taken date asc/desc
- [ ] Filter/sort state reflected in URL query parameters

---

## Phase 10: LLM-Tagging

**User stories**: 6, 25

### What to build

Integrate Ollama with the llava vision model for tag suggestions. After uploading images, the LLM analyzes each image and suggests tags. Suggested tags are presented to the user for confirmation — they can accept, reject, or modify suggestions. The Ollama URL is configurable (environment variable). If Ollama is unavailable, tagging falls back to manual-only with a graceful message.

### Acceptance criteria

- [ ] Ollama URL configurable via environment variable
- [ ] After upload, LLM analyzes image and suggests tags
- [ ] User can accept or reject each suggested tag
- [ ] User can modify suggested tags before confirming
- [ ] Graceful fallback when Ollama is unavailable
- [ ] llava vision model used for analysis

---

## Phase 11: Bulk-Operationen

**User stories**: 21

### What to build

Add multi-select to the gallery. Users can select multiple photos via checkboxes or shift-click. Selected photos can have their photographer, tags, and visibility changed in a single bulk action. A floating action bar appears when photos are selected showing available bulk operations.

### Acceptance criteria

- [ ] Multi-select via checkboxes in gallery grid
- [ ] Bulk edit photographer for selected photos
- [ ] Bulk add/remove tags for selected photos
- [ ] Bulk toggle visibility for selected photos
- [ ] Floating action bar appears when photos selected
- [ ] Selection cleared after bulk operation completes

---

## Phase 12: Archivierung

**User stories**: 7, 24

### What to build

Add archive functionality. Photos can be archived (soft delete) from the gallery or detail page. Archived photos are hidden from the main gallery but visible at `/archive`. Archived photos can be restored (unarchived) to reappear in the main gallery. The archive page shows all archived photos with a restore button.

### Acceptance criteria

- [ ] Archive button on detail page and gallery bulk actions
- [ ] Archived photos hidden from main gallery
- [ ] Archive page at `/archive` shows all archived photos
- [ ] Restore button on archive page unarchives photos
- [ ] Archived photos retain all metadata (EXIF, tags, photographer)

---

## Phase 13: Theming

**User stories**: 20, 26

### What to build

Build the theming system using CSS Custom Properties. Define Light and Dark themes. A theme switcher in the UI toggles between themes. Theme preference is persisted in localStorage. The architecture allows adding new themes by simply defining a new set of CSS Custom Properties. The brutalist aesthetic is maintained across all themes.

### Acceptance criteria

- [ ] Light theme defined with CSS Custom Properties
- [ ] Dark theme defined with CSS Custom Properties
- [ ] Theme switcher toggles between themes
- [ ] Theme preference persisted in localStorage
- [ ] Architecture supports adding new themes without code changes
- [ ] Brutalist aesthetic consistent across themes

---

## Phase 14: Tag-Übersicht

**User stories**: 22

### What to build

Build a tag overview page at `/tags`. It lists all tags with their photo count. Clicking a tag navigates to the gallery filtered by that tag. Tags are sorted by photo count (most used first). The page gives a quick overview of all categories in the gallery.

### Acceptance criteria

- [ ] Tag overview page at `/tags`
- [ ] Each tag shows photo count
- [ ] Sorted by photo count (descending)
- [ ] Click on tag navigates to gallery filtered by that tag
- [ ] Consistent brutalist styling

---

## Phase 15: Performance & Polish

**User stories**: 18, 23

### What to build

Implement infinite scroll in the gallery — as the user scrolls near the bottom, the next batch of photos loads automatically. Add prefetching for images in the viewport plus 2 additional rows. Refine responsive behavior for tablets and mobile devices. Ensure the desktop-first design adapts cleanly to smaller screens.

### Acceptance criteria

- [ ] Infinite scroll loads next batch when nearing bottom
- [ ] Prefetching for viewport images + 2 additional rows
- [ ] Responsive layout works on tablets and mobile
- [ ] No layout shifts during image loading
- [ ] Gallery remains performant with 1000+ photos
