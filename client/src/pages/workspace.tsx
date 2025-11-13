import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  FolderPlus, 
  FilePlus, 
  FileText, 
  LogOut, 
  Upload,
  Folder,
  File as FileIcon,
  Trash2,
  Copy,
  ChevronRight,
  Home
} from "lucide-react";
import type { Folder as FolderType, File, TextRecord } from "@shared/schema";
import logoUrl from "@assets/Unbenannt_1763051630043.png";
import { CreateFolderDialog } from "@/components/create-folder-dialog";
import { CreateTextRecordDialog } from "@/components/create-text-record-dialog";
import { UploadFileDialog } from "@/components/upload-file-dialog";
import { TextRecordViewer } from "@/components/text-record-viewer";
import { DeleteConfirmDialog } from "@/components/delete-confirm-dialog";

export default function Workspace() {
  const { workspaceName } = useParams<{ workspaceName: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [selectedTextRecord, setSelectedTextRecord] = useState<TextRecord | null>(null);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showCreateText, setShowCreateText] = useState(false);
  const [showUploadFile, setShowUploadFile] = useState(false);
  const [deleteItem, setDeleteItem] = useState<{ type: 'file' | 'folder' | 'text', id: string, name: string } | null>(null);

  // Fetch workspace data
  const { data: workspace } = useQuery({
    queryKey: ["/api/workspaces", workspaceName],
    enabled: !!workspaceName,
  });

  // Fetch folders
  const { data: folders = [] } = useQuery<FolderType[]>({
    queryKey: ["/api/folders", workspace?.id],
    enabled: !!workspace?.id,
  });

  // Fetch files
  const { data: files = [] } = useQuery<File[]>({
    queryKey: ["/api/files", workspace?.id],
    enabled: !!workspace?.id,
  });

  // Fetch text records
  const { data: textRecords = [] } = useQuery<TextRecord[]>({
    queryKey: ["/api/text-records", workspace?.id],
    enabled: !!workspace?.id,
  });

  const currentFolders = folders.filter(f => f.parentId === currentFolderId);
  const currentFiles = files.filter(f => f.folderId === currentFolderId);
  const currentTextRecords = textRecords.filter(t => t.folderId === currentFolderId);

  // Build breadcrumb path
  const getBreadcrumbs = () => {
    if (!currentFolderId) return [];
    const path: FolderType[] = [];
    let folder = folders.find(f => f.id === currentFolderId);
    
    while (folder) {
      path.unshift(folder);
      folder = folders.find(f => f.id === folder!.parentId);
    }
    
    return path;
  };

  const breadcrumbs = getBreadcrumbs();

  // Delete mutations
  const deleteFolderMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/folders/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/folders"] });
      toast({ title: "Folder deleted" });
    },
  });

  const deleteFileMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/files/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      toast({ title: "File deleted" });
    },
  });

  const deleteTextMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/text-records/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/text-records"] });
      toast({ title: "Text record deleted" });
    },
  });

  const handleDelete = () => {
    if (!deleteItem) return;
    
    if (deleteItem.type === 'folder') {
      deleteFolderMutation.mutate(deleteItem.id);
    } else if (deleteItem.type === 'file') {
      deleteFileMutation.mutate(deleteItem.id);
    } else {
      deleteTextMutation.mutate(deleteItem.id);
    }
    
    setDeleteItem(null);
  };

  const handleDownloadFile = async (file: File) => {
    try {
      const response = await fetch(file.storageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Could not download file",
        variant: "destructive",
      });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <header className="glass-strong border-b border-white/10 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={logoUrl} alt="Logo" className="h-10 w-auto" data-testid="img-workspace-logo" />
            <div>
              <h1 className="text-2xl font-bold" data-testid="text-workspace-name">{workspaceName}</h1>
              <p className="text-sm text-muted-foreground">the-CloudSpace</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => setLocation("/")}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Exit Workspace
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-sm">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentFolderId(null)}
              className="hover:bg-white/10"
              data-testid="button-home"
            >
              <Home className="w-4 h-4" />
            </Button>
            {breadcrumbs.map((folder, index) => (
              <div key={folder.id} className="flex items-center gap-2">
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentFolderId(folder.id)}
                  className="hover:bg-white/10"
                  data-testid={`button-breadcrumb-${folder.id}`}
                >
                  {folder.name}
                </Button>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4">
            <Button
              onClick={() => setShowCreateFolder(true)}
              data-testid="button-create-folder"
            >
              <FolderPlus className="w-4 h-4 mr-2" />
              New Folder
            </Button>
            <Button
              onClick={() => setShowUploadFile(true)}
              data-testid="button-upload-file"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload File
            </Button>
            <Button
              onClick={() => setShowCreateText(true)}
              data-testid="button-create-text"
            >
              <FilePlus className="w-4 h-4 mr-2" />
              New Text Record
            </Button>
          </div>

          {/* Items Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {/* Folders */}
            {currentFolders.map((folder) => (
              <Card
                key={folder.id}
                className="glass glass-hover rounded-lg p-4 cursor-pointer group"
                onClick={() => setCurrentFolderId(folder.id)}
                data-testid={`card-folder-${folder.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Folder className="w-8 h-8 text-primary shrink-0" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold truncate" data-testid={`text-folder-name-${folder.id}`}>
                        {folder.name}
                      </h3>
                      <p className="text-xs text-muted-foreground">Folder</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteItem({ type: 'folder', id: folder.id, name: folder.name });
                    }}
                    data-testid={`button-delete-folder-${folder.id}`}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </Card>
            ))}

            {/* Files */}
            {currentFiles.map((file) => (
              <Card
                key={file.id}
                className="glass glass-hover rounded-lg p-4 cursor-pointer group"
                onClick={() => handleDownloadFile(file)}
                data-testid={`card-file-${file.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <FileIcon className="w-8 h-8 text-accent shrink-0" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold truncate" data-testid={`text-file-name-${file.id}`}>
                        {file.name}
                      </h3>
                      <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteItem({ type: 'file', id: file.id, name: file.name });
                    }}
                    data-testid={`button-delete-file-${file.id}`}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </Card>
            ))}

            {/* Text Records */}
            {currentTextRecords.map((record) => (
              <Card
                key={record.id}
                className="glass glass-hover rounded-lg p-4 cursor-pointer group"
                onClick={() => setSelectedTextRecord(record)}
                data-testid={`card-text-${record.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <FileText className="w-8 h-8 text-chart-2 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold truncate" data-testid={`text-record-name-${record.id}`}>
                        {record.name}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">{record.content}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteItem({ type: 'text', id: record.id, name: record.name });
                    }}
                    data-testid={`button-delete-text-${record.id}`}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* Empty State */}
          {currentFolders.length === 0 && currentFiles.length === 0 && currentTextRecords.length === 0 && (
            <Card className="glass-strong rounded-xl p-12 text-center">
              <div className="max-w-md mx-auto space-y-4">
                <div className="text-6xl">📁</div>
                <h2 className="text-2xl font-semibold">This folder is empty</h2>
                <p className="text-muted-foreground">
                  Create a folder, upload files, or add text records to get started
                </p>
              </div>
            </Card>
          )}
        </div>
      </main>

      {/* Dialogs */}
      {workspace && (
        <>
          <CreateFolderDialog
            open={showCreateFolder}
            onOpenChange={setShowCreateFolder}
            workspaceId={workspace.id}
            parentId={currentFolderId}
          />
          <CreateTextRecordDialog
            open={showCreateText}
            onOpenChange={setShowCreateText}
            workspaceId={workspace.id}
            folderId={currentFolderId}
          />
          <UploadFileDialog
            open={showUploadFile}
            onOpenChange={setShowUploadFile}
            workspaceId={workspace.id}
            folderId={currentFolderId}
          />
        </>
      )}

      {selectedTextRecord && (
        <TextRecordViewer
          record={selectedTextRecord}
          onClose={() => setSelectedTextRecord(null)}
        />
      )}

      <DeleteConfirmDialog
        open={!!deleteItem}
        onOpenChange={(open) => !open && setDeleteItem(null)}
        itemName={deleteItem?.name || ""}
        itemType={deleteItem?.type || "file"}
        onConfirm={handleDelete}
      />
    </div>
  );
}
