import { RecentWorkspace } from "@shared/schema";

const RECENT_WORKSPACES_KEY = "cloudspace_recent_workspaces";

export function getRecentWorkspaces(): RecentWorkspace[] {
  const stored = localStorage.getItem(RECENT_WORKSPACES_KEY);
  if (!stored) return [];
  
  try {
    const workspaces: RecentWorkspace[] = JSON.parse(stored);
    const now = Date.now();
    
    // Filter out expired workspaces
    return workspaces.filter(workspace => {
      const daysSinceAccess = (now - workspace.accessedAt) / (1000 * 60 * 60 * 24);
      return daysSinceAccess < workspace.retentionDays;
    });
  } catch {
    return [];
  }
}

export function addRecentWorkspace(name: string, retentionDays: number = 7) {
  const workspaces = getRecentWorkspaces();
  
  // Remove existing entry if present
  const filtered = workspaces.filter(w => w.name !== name);
  
  // Add new entry at the beginning
  const updated: RecentWorkspace[] = [
    { name, accessedAt: Date.now(), retentionDays },
    ...filtered
  ].slice(0, 10); // Keep max 10 recent workspaces
  
  localStorage.setItem(RECENT_WORKSPACES_KEY, JSON.stringify(updated));
}

export function removeRecentWorkspace(name: string) {
  const workspaces = getRecentWorkspaces();
  const filtered = workspaces.filter(w => w.name !== name);
  localStorage.setItem(RECENT_WORKSPACES_KEY, JSON.stringify(filtered));
}

export function updateRetentionDays(name: string, retentionDays: number) {
  const workspaces = getRecentWorkspaces();
  const updated = workspaces.map(w => 
    w.name === name ? { ...w, retentionDays } : w
  );
  localStorage.setItem(RECENT_WORKSPACES_KEY, JSON.stringify(updated));
}
