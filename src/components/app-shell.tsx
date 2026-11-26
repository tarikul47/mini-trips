import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Compass, LogOut, Plus, Ticket, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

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
  const [signOutError, setSignOutError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);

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
        <div className="mx-auto grid max-w-xl grid-cols-4 gap-1">
          {tabs.map(({ to, label, Icon }) => {
            const isActive = location.pathname === to;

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