import { createFileRoute, Outlet, redirect, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", data.user.id)
      .maybeSingle();

    if (profileError) throw profileError;
    if (!profile) throw new Error("Your account profile could not be loaded.");

    return { userId: data.user.id, profile };
  },
  pendingComponent: () => (
    <main className="safe-top flex min-h-dvh items-center justify-center bg-background px-5">
      <p role="status" className="text-sm text-muted-foreground">Loading your account…</p>
    </main>
  ),
  errorComponent: AuthenticatedErrorState,
  component: () => <Outlet />,
});

function AuthenticatedErrorState({ reset }: ErrorComponentProps) {
  const router = useRouter();

  const retry = async () => {
    await router.invalidate();
    reset();
  };

  return (
    <main className="safe-top flex min-h-dvh items-center justify-center bg-background px-5">
      <section role="alert" className="max-w-sm text-center">
        <p className="text-sm text-destructive">We couldn't load your account details.</p>
        <Button className="mt-4" onClick={() => void retry()} variant="outline">
          Try again
        </Button>
      </section>
    </main>
  );
}