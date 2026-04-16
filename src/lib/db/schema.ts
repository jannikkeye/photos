import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
});

export const sessions = sqliteTable("sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  token: text("token").notNull().unique(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
});

export const magicLinkTokens = sqliteTable("magic_link_tokens", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull(),
  token: text("token").notNull().unique(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  used: integer("used", { mode: "boolean" }).notNull().default(false),
});

export const photos = sqliteTable("photos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  filename: text("filename").notNull(),
  photographer: text("photographer", { enum: ["j", "a", "-"] })
    .notNull()
    .default("-"),
  visibility: text("visibility", { enum: ["public", "private"] })
    .notNull()
    .default("public"),
  archived: integer("archived", { mode: "boolean" }).notNull().default(false),
  placeholderDataUrl: text("placeholder_data_url"),
  uploadDate: integer("upload_date", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  takenDate: integer("taken_date", { mode: "timestamp" }),
  exif: text("exif", { mode: "json" }),
});

export const tags = sqliteTable("tags", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
});

export const photoTags = sqliteTable("photo_tags", {
  photoId: integer("photo_id")
    .notNull()
    .references(() => photos.id, { onDelete: "cascade" }),
  tagId: integer("tag_id")
    .notNull()
    .references(() => tags.id, { onDelete: "cascade" }),
});
