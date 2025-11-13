import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { getRecentWorkspaces, addRecentWorkspace, removeRecentWorkspace } from "@/lib/workspace";
import { Lock, Trash2, Clock } from "lucide-react";
import logoUrl from "@assets/Unbenannt_1763051630043.png";

const accessSchema = z.object({
  name: z.string().min(1, "Workspace name is required"),
  password: z.string().min(1, "Password is required"),
  retentionDays: z.number().min(1).max(365).default(7),
});

const createSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  retentionDays: z.number().min(1).max(365).default(7),
});

type AccessForm = z.infer<typeof accessSchema>;
type CreateForm = z.infer<typeof createSchema>;

export default function WorkspaceAccess() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [mode, setMode] = useState<"access" | "create">("access");
  const [recentWorkspaces, setRecentWorkspaces] = useState(getRecentWorkspaces());

  const accessForm = useForm<AccessForm>({
    resolver: zodResolver(accessSchema),
    defaultValues: { name: "", password: "", retentionDays: 7 },
  });

  const createForm = useForm<CreateForm>({
    resolver: zodResolver(createSchema),
    defaultValues: { name: "", password: "", retentionDays: 7 },
  });

  const accessMutation = useMutation({
    mutationFn: async (data: AccessForm) => {
      return await apiRequest("POST", "/api/workspaces/access", data);
    },
    onSuccess: (_, variables) => {
      addRecentWorkspace(variables.name, variables.retentionDays);
      setLocation(`/workspace/${variables.name}`);
    },
    onError: () => {
      toast({
        title: "Access denied",
        description: "Invalid workspace name or password",
        variant: "destructive",
      });
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: CreateForm) => {
      return await apiRequest("POST", "/api/workspaces", data);
    },
    onSuccess: (_, variables) => {
      addRecentWorkspace(variables.name, variables.retentionDays);
      toast({
        title: "Workspace created",
        description: `"${variables.name}" is ready to use`,
      });
      setLocation(`/workspace/${variables.name}`);
    },
    onError: (error: any) => {
      toast({
        title: "Creation failed",
        description: error.message || "Workspace name may already exist",
        variant: "destructive",
      });
    },
  });

  const handleAccessSubmit = (data: AccessForm) => {
    accessMutation.mutate(data);
  };

  const handleCreateSubmit = (data: CreateForm) => {
    createMutation.mutate(data);
  };

  const handleRecentAccess = (name: string) => {
    accessForm.setValue("name", name);
  };

  const handleRemoveRecent = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeRecentWorkspace(name);
    setRecentWorkspaces(getRecentWorkspaces());
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 overflow-auto">
      <div className="w-full max-w-6xl space-y-8 animate-fade-in">
        {/* Logo and Title */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <img 
              src={logoUrl} 
              alt="the-CloudSpace Logo" 
              className="h-24 w-auto"
              data-testid="img-logo"
            />
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            the-CloudSpace
          </h1>
          <p className="text-muted-foreground text-lg">
            Secure file & text sharing with password-protected workspaces
          </p>
        </div>

        {/* Main Access Card */}
        <Card className="glass-strong rounded-xl p-8 max-w-md mx-auto">
          <div className="flex gap-2 mb-6">
            <Button
              variant={mode === "access" ? "default" : "outline"}
              onClick={() => setMode("access")}
              className="flex-1"
              data-testid="button-access-mode"
            >
              Access Workspace
            </Button>
            <Button
              variant={mode === "create" ? "default" : "outline"}
              onClick={() => setMode("create")}
              className="flex-1"
              data-testid="button-create-mode"
            >
              Create New
            </Button>
          </div>

          {mode === "access" ? (
            <form onSubmit={accessForm.handleSubmit(handleAccessSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="access-name">Workspace Name</Label>
                <Input
                  id="access-name"
                  placeholder="Enter workspace name"
                  {...accessForm.register("name")}
                  data-testid="input-workspace-name"
                  className="glass-subtle"
                />
                {accessForm.formState.errors.name && (
                  <p className="text-sm text-destructive">{accessForm.formState.errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="access-password">Password</Label>
                <Input
                  id="access-password"
                  type="password"
                  placeholder="Enter password"
                  {...accessForm.register("password")}
                  data-testid="input-password"
                  className="glass-subtle"
                />
                {accessForm.formState.errors.password && (
                  <p className="text-sm text-destructive">{accessForm.formState.errors.password.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="access-retention">Remember for (days)</Label>
                <Input
                  id="access-retention"
                  type="number"
                  min="1"
                  max="365"
                  {...accessForm.register("retentionDays", { valueAsNumber: true })}
                  data-testid="input-retention-days"
                  className="glass-subtle"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={accessMutation.isPending}
                data-testid="button-access-workspace"
              >
                <Lock className="w-4 h-4 mr-2" />
                {accessMutation.isPending ? "Accessing..." : "Access Workspace"}
              </Button>
            </form>
          ) : (
            <form onSubmit={createForm.handleSubmit(handleCreateSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="create-name">Workspace Name</Label>
                <Input
                  id="create-name"
                  placeholder="Choose a unique name"
                  {...createForm.register("name")}
                  data-testid="input-new-workspace-name"
                  className="glass-subtle"
                />
                {createForm.formState.errors.name && (
                  <p className="text-sm text-destructive">{createForm.formState.errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="create-password">Password</Label>
                <Input
                  id="create-password"
                  type="password"
                  placeholder="Create a secure password"
                  {...createForm.register("password")}
                  data-testid="input-new-password"
                  className="glass-subtle"
                />
                {createForm.formState.errors.password && (
                  <p className="text-sm text-destructive">{createForm.formState.errors.password.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="create-retention">Remember for (days)</Label>
                <Input
                  id="create-retention"
                  type="number"
                  min="1"
                  max="365"
                  {...createForm.register("retentionDays", { valueAsNumber: true })}
                  data-testid="input-new-retention-days"
                  className="glass-subtle"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={createMutation.isPending}
                data-testid="button-create-workspace"
              >
                {createMutation.isPending ? "Creating..." : "Create Workspace"}
              </Button>
            </form>
          )}
        </Card>

        {/* Recently Accessed Workspaces */}
        {recentWorkspaces.length > 0 && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-6 h-6 text-accent" />
              Recently Accessed
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentWorkspaces.map((workspace) => {
                const daysLeft = Math.ceil(
                  workspace.retentionDays - 
                  (Date.now() - workspace.accessedAt) / (1000 * 60 * 60 * 24)
                );
                
                return (
                  <Card
                    key={workspace.name}
                    className="glass glass-hover rounded-lg p-4 cursor-pointer group"
                    onClick={() => handleRecentAccess(workspace.name)}
                    data-testid={`card-recent-${workspace.name}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate" data-testid={`text-workspace-name-${workspace.name}`}>
                          {workspace.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Expires in {daysLeft} day{daysLeft !== 1 ? 's' : ''}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => handleRemoveRecent(workspace.name, e)}
                        data-testid={`button-remove-${workspace.name}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
