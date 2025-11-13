import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { generateTextRecordName } from "./lib/openai";
import { 
  insertWorkspaceSchema, 
  insertFolderSchema, 
  insertTextRecordSchema 
} from "@shared/schema";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Workspace routes
  app.post("/api/workspaces", async (req, res) => {
    try {
      const data = insertWorkspaceSchema.parse(req.body);
      
      // Check if workspace already exists
      const existing = await storage.getWorkspaceByName(data.name);
      if (existing) {
        return res.status(400).json({ message: "Workspace name already exists" });
      }

      const workspace = await storage.createWorkspace(data);
      res.json({ id: workspace.id, name: workspace.name });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create workspace" });
    }
  });

  app.post("/api/workspaces/access", async (req, res) => {
    try {
      const { name, password } = req.body;
      
      const workspace = await storage.verifyWorkspacePassword(name, password);
      if (!workspace) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      res.json({ id: workspace.id, name: workspace.name });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Access failed" });
    }
  });

  app.get("/api/workspaces/:name", async (req, res) => {
    try {
      const workspace = await storage.getWorkspaceByName(req.params.name);
      if (!workspace) {
        return res.status(404).json({ message: "Workspace not found" });
      }
      res.json({ id: workspace.id, name: workspace.name });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Folder routes
  app.post("/api/folders", async (req, res) => {
    try {
      const data = insertFolderSchema.parse(req.body);
      const folder = await storage.createFolder(data);
      res.json(folder);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create folder" });
    }
  });

  app.get("/api/folders/:workspaceId", async (req, res) => {
    try {
      const folders = await storage.getFoldersByWorkspace(req.params.workspaceId);
      res.json(folders);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/folders/:id", async (req, res) => {
    try {
      await storage.deleteFolder(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to delete folder" });
    }
  });

  // File routes
  app.post("/api/files/upload", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Validate and parse request body
      const { workspaceId, folderId } = req.body;
      
      if (!workspaceId) {
        return res.status(400).json({ message: "Workspace ID is required" });
      }

      // Verify workspace exists
      const workspace = await storage.getWorkspaceByName(workspaceId);
      if (!workspace) {
        return res.status(404).json({ message: "Workspace not found" });
      }
      
      // Convert file to base64 for storage
      const base64Data = req.file.buffer.toString('base64');
      const dataUrl = `data:${req.file.mimetype};base64,${base64Data}`;

      const file = await storage.createFile({
        workspaceId: workspace.id,
        folderId: folderId || null,
        name: req.file.originalname,
        storageUrl: dataUrl,
        size: req.file.size,
        mimeType: req.file.mimetype,
      });

      res.json(file);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Upload failed" });
    }
  });

  app.get("/api/files/:workspaceId", async (req, res) => {
    try {
      const files = await storage.getFilesByWorkspace(req.params.workspaceId);
      res.json(files);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/files/:id", async (req, res) => {
    try {
      await storage.deleteFile(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to delete file" });
    }
  });

  // Text record routes
  app.post("/api/text-records", async (req, res) => {
    try {
      const data = insertTextRecordSchema.parse(req.body);
      
      // Generate AI name if not provided
      const name = data.name || await generateTextRecordName(data.content);

      const record = await storage.createTextRecord({
        workspaceId: data.workspaceId,
        folderId: data.folderId || null,
        content: data.content,
        name,
      });

      res.json(record);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create text record" });
    }
  });

  app.get("/api/text-records/:workspaceId", async (req, res) => {
    try {
      const records = await storage.getTextRecordsByWorkspace(req.params.workspaceId);
      res.json(records);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/text-records/:id", async (req, res) => {
    try {
      await storage.deleteTextRecord(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to delete text record" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
