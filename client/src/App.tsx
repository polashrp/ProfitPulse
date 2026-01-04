import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/Navigation";
import { SupportButton } from "@/components/SupportButton";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

// Pages
import Dashboard from "@/pages/Dashboard";
import Habits from "@/pages/Habits";
import Mood from "@/pages/Mood";
import Onboarding from "@/pages/Onboarding";
import Login from "@/pages/Login";
import NotFound from "@/pages/not-found";

function PrivateRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    // Ideally redirect to login, but since Login is a page, we render it directly or redirect
    return <Login />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50/50">
      <Navigation />
      <SupportButton />
      <main className="flex-1 md:ml-64 p-6 md:p-12 mb-20 md:mb-0 max-w-7xl mx-auto w-full">
        <Component />
      </main>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/onboarding" component={() => <PrivateRoute component={Onboarding} />} />
      <Route path="/" component={() => <PrivateRoute component={Dashboard} />} />
      <Route path="/habits" component={() => <PrivateRoute component={Habits} />} />
      <Route path="/mood" component={() => <PrivateRoute component={Mood} />} />
      <Route component={NotFound} />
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
