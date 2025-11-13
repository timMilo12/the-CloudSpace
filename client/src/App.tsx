import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import WorkspaceAccess from "@/pages/workspace-access";
import Workspace from "@/pages/workspace";

function Router() {
  return (
    <Switch>
      <Route path="/" component={WorkspaceAccess} />
      <Route path="/workspace/:workspaceName" component={Workspace} />
      <Route component={WorkspaceAccess} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
