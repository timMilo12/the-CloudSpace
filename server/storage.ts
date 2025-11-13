import { drizzle } from "drizzle-orm/neon-serverless";
import { neonConfig, Pool } from "@neondatabase/serverless";
import ws from "ws";
import * as schema from "@shared/schema";
import { eq, and } from "drizzle-orm";
import bcrypt from "bcrypt";
import type {
  Workspace,
  InsertWorkspace,
  Folder,
  InsertFolder,
  File,
  InsertFile,
  TextRecord,
  InsertTextRecord,
} from "@shared/schema";

neonConfig.webSocketConstructor = ws;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

export interface IStorage {
  // Workspaces
  createWorkspace(data: InsertWorkspace): Promise<Workspace>;
  getWorkspaceByName(name: string): Promise<Workspace | undefined>;
  verifyWorkspacePassword(name: string, password: string): Promise<Workspace | null>;

  // Folders
  createFolder(data: InsertFolder): Promise<Folder>;
  getFoldersByWorkspace(workspaceId: string): Promise<Folder[]>;
  deleteFolder(id: string): Promise<void>;

  // Files
  createFile(data: InsertFile): Promise<File>;
  getFilesByWorkspace(workspaceId: string): Promise<File[]>;
  getFileById(id: string): Promise<File | undefined>;
  deleteFile(id: string): Promise<void>;

  // Text Records
  createTextRecord(data: InsertTextRecord & { name: string }): Promise<TextRecord>;
  getTextRecordsByWorkspace(workspaceId: string): Promise<TextRecord[]>;
  deleteTextRecord(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Workspaces
  async createWorkspace(data: InsertWorkspace): Promise<Workspace> {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const [workspace] = await db
      .insert(schema.workspaces)
      .values({ ...data, password: hashedPassword })
      .returning();
    return workspace;
  }

  async getWorkspaceByName(name: string): Promise<Workspace | undefined> {
    const [workspace] = await db
      .select({
        id: schema.workspaces.id,
        name: schema.workspaces.name,
        createdAt: schema.workspaces.createdAt,
      })
      .from(schema.workspaces)
      .where(eq(schema.workspaces.name, name))
      .limit(1);
    return workspace as any; // Type will be partial but safe
  }

  async verifyWorkspacePassword(name: string, password: string): Promise<Workspace | null> {
    const [workspace] = await db
      .select()
      .from(schema.workspaces)
      .where(eq(schema.workspaces.name, name))
      .limit(1);
    
    if (!workspace) return null;

    const isValid = await bcrypt.compare(password, workspace.password);
    if (!isValid) return null;

    // Return workspace without password
    return {
      id: workspace.id,
      name: workspace.name,
      createdAt: workspace.createdAt,
    } as Workspace;
  }

  // Folders
  async createFolder(data: InsertFolder): Promise<Folder> {
    const [folder] = await db
      .insert(schema.folders)
      .values(data)
      .returning();
    return folder;
  }

  async getFoldersByWorkspace(workspaceId: string): Promise<Folder[]> {
    return await db
      .select()
      .from(schema.folders)
      .where(eq(schema.folders.workspaceId, workspaceId));
  }

  async deleteFolder(id: string): Promise<void> {
    await db.delete(schema.folders).where(eq(schema.folders.id, id));
  }

  // Files
  async createFile(data: InsertFile): Promise<File> {
    const [file] = await db
      .insert(schema.files)
      .values(data)
      .returning();
    return file;
  }

  async getFilesByWorkspace(workspaceId: string): Promise<File[]> {
    return await db
      .select()
      .from(schema.files)
      .where(eq(schema.files.workspaceId, workspaceId));
  }

  async getFileById(id: string): Promise<File | undefined> {
    const [file] = await db
      .select()
      .from(schema.files)
      .where(eq(schema.files.id, id))
      .limit(1);
    return file;
  }

  async deleteFile(id: string): Promise<void> {
    await db.delete(schema.files).where(eq(schema.files.id, id));
  }

  // Text Records
  async createTextRecord(data: InsertTextRecord & { name: string }): Promise<TextRecord> {
    const [record] = await db
      .insert(schema.textRecords)
      .values(data)
      .returning();
    return record;
  }

  async getTextRecordsByWorkspace(workspaceId: string): Promise<TextRecord[]> {
    return await db
      .select()
      .from(schema.textRecords)
      .where(eq(schema.textRecords.workspaceId, workspaceId));
  }

  async deleteTextRecord(id: string): Promise<void> {
    await db.delete(schema.textRecords).where(eq(schema.textRecords.id, id));
  }
}

export const storage = new DatabaseStorage();
