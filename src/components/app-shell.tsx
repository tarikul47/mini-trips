import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useNavigate, useRouteContext } from "@tanstack/react-router";
import { Compass, LoaderCircle, LogOut, Plus, Ticket, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { canPublishTrips } from "@/lib/trips-query";

const tabs = [
  { to: "/trips", label: "Trips", Icon: Compass },
  { to: "/publish", label: "Publish", Icon: Plus },
  { to: "/my-bookings", label: "My bookings", Icon: Ticket },
  { to: "/profile", label: "Profile", Icon: User },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile } = useRouteContext({ from: "/_authenticated" });
  const [signOutError, setSignOutError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);
  const visibleTabs = tabs.filter(({ to }) => to !== "/publish" || canPublishTrips(profile.role));

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setSignOutError("");
    await queryClient.cancelQueries();
    queryClient.clear();

    const { error } = await supabase.auth.signOut();
    if (error) {
      setSignOutError(error.message);
      setIsSigningOut(false);
      return;
    }

    await navigate({ to: "/auth", replace: true });
  };

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="safe-top sticky top-0 z-10 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6">
        <div className="mx-auto flex min-h-16 max-w-xl items-center justify-between">
          <Link to="/trips" className="inline-flex items-center gap-2.5" aria-label="Mini Trips home">
            <span className="flex size-9 items-center justify-center rounded-md bg-secondary text-primary">
              <Compass aria-hidden="true" className="size-5" />
            </span>
            <span className="text-base font-semibold">Mini Trips</span>
          </Link>
          <Button
            aria-label="Sign out"
            title="Sign out"
            disabled={isSigningOut}
            onClick={handleSignOut}
            size="icon"
            variant="ghost"
          >
            <LogOut aria-hidden="true" className="size-5" />
          </Button>
        </div>
        {signOutError ? (
          <p role="alert" className="mx-auto max-w-xl pb-3 text-sm text-destructive">
            {signOutError}
          </p>
        ) : null}
      </header>

      <main className="mx-auto w-full max-w-xl px-4 pb-32 pt-6 sm:px-6">{children}</main>

      <nav
        aria-label="Main navigation"
        className="safe-bottom fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 px-2 pt-2 backdrop-blur"
      >
        <div
          className={`mx-auto grid max-w-xl gap-1 ${
            visibleTabs.length === 4 ? "grid-cols-4" : "grid-cols-3"
          }`}
        >
          {visibleTabs.map(({ to, label, Icon }) => {
            const isActive =
              location.pathname === to || (to === "/trips" && location.pathname.startsWith("/trips/"));

            return (
              <Link
                key={to}
                to={to}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-md px-1 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon aria-hidden="true" className="size-5" />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function RouteLoadingState({ message }: { message: string }) {
  return (
    <AppShell>
      <div className="flex min-h-36 items-center justify-center gap-3 text-muted-foreground">
        <LoaderCircle aria-hidden="true" className="size-5 animate-spin motion-reduce:animate-none" />
        <span role="status">{message}</span>
      </div>
    </AppShell>
  );
}

export function RouteErrorState({ message, reset }: { message: string; reset: () => void }) {
  const router = useNavigate();

  const retry = async () => {
    await router({ to: ".", replace: true });
    reset();
  };

  return (
    <AppShell>
      <section role="alert" className="space-y-4 py-8">
        <p className="text-sm text-destructive">{message}</p>
        <Button onClick={() => void retry()} variant="outline">
          Try again
        </Button>
      </section>
    </AppShell>
  );
}

export function RouteNotFoundState({ title }: { title: string }) {
  return (
    <AppShell>
      <div className="py-12 text-center">
        <h1 className="text-xl font-semibold">{title}</h1>
        <Link className="mt-4 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline" to="/trips">
          Back to trips
        </Link>
      </div>
    </AppShell>
  );
}