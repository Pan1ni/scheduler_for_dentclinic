import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Login } from "@/pages/login";
import { Schedule } from "@/pages/schedule";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { useLocation } from "wouter";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { name, role } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!name || !role) {
      setLocation("/login");
    }
  }, [name, role, setLocation]);

  if (!name || !role) return null;
  return <Component />;
}

function Router() {
  const { name, role } = useAuth();
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    if (window.location.pathname === '/' && name && role) {
      setLocation('/schedule');
    } else if (window.location.pathname === '/' && (!name || !role)) {
      setLocation('/login');
    }
  }, [name, role, setLocation]);

  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/schedule" component={() => <ProtectedRoute component={Schedule} />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL?.replace(/\/$/, "") || ""}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
