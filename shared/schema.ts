import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Workspaces table - password-protected shared spaces
export const workspaces = pgTable("workspaces", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  password: text("password").notNull(), // bcrypt hashed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Folders table - organize files and text records
export const folders = pgTable("folders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workspaceId: varchar("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  parentId: varchar("parent_id"), // null for root folders
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Files table - uploaded files with Supabase storage URLs
export const files = pgTable("files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workspaceId: varchar("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  folderId: varchar("folder_id").references(() => folders.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  storageUrl: text("storage_url").notNull(), // Supabase storage URL
  size: integer("size").notNull(), // bytes
  mimeType: text("mime_type").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Text records table - snippets with AI-generated names
export const textRecords = pgTable("text_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workspaceId: varchar("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  folderId: varchar("folder_id").references(() => folders.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // AI-generated
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Recently accessed workspaces - stored in browser localStorage
// This schema is for type safety only, not a database table
export const recentWorkspaceSchema = z.object({
  name: z.string(),
  accessedAt: z.number(), // timestamp
  retentionDays: z.number().default(7), // customizable
});

// Insert schemas
export const insertWorkspaceSchema = createInsertSchema(workspaces).pick({
  name: true,
  password: true,
});

export const insertFolderSchema = createInsertSchema(folders).pick({
  workspaceId: true,
  parentId: true,
  name: true,
});

export const insertFileSchema = createInsertSchema(files).pick({
  workspaceId: true,
  folderId: true,
  name: true,
  storageUrl: true,
  size: true,
  mimeType: true,
});

export const insertTextRecordSchema = createInsertSchema(textRecords).pick({
  workspaceId: true,
  folderId: true,
  content: true,
}).extend({
  name: z.string().optional(), // AI-generated if not provided
});

// Types
export type Workspace = typeof workspaces.$inferSelect;
export type InsertWorkspace = z.infer<typeof insertWorkspaceSchema>;

export type Folder = typeof folders.$inferSelect;
export type InsertFolder = z.infer<typeof insertFolderSchema>;

export type File = typeof files.$inferSelect;
export type InsertFile = z.infer<typeof insertFileSchema>;

export type TextRecord = typeof textRecords.$inferSelect;
export type InsertTextRecord = z.infer<typeof insertTextRecordSchema>;

export type RecentWorkspace = z.infer<typeof recentWorkspaceSchema>;
