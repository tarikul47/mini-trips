import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { Compass } from "lucide-react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

type AuthMode = "login" | "signup";

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/trips" });
  },
  head: () => ({
    meta: [
      { title: "Sign in | Mini Trips" },
      { name: "description", content: "Sign in or create an account to view upcoming trips." },
      { property: "og:title", content: "Sign in | Mini Trips" },
      { property: "og:description", content: "Sign in or create an account to view upcoming trips." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (mode === "signup" && !fullName.trim()) {
      setErrorMessage("Enter your full name.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: window.location.origin,
          },
        });

        if (error) throw error;
        if (data.session) {
          await navigate({ to: "/trips" });
          return;
        }

        setSuccessMessage("Check your email to confirm your account, then sign in.");
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;
      await navigate({ to: "/trips" });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Something went wrong. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="safe-top flex min-h-dvh flex-col px-5 pb-10 sm:justify-center">
      <div className="mx-auto w-full max-w-sm pt-8 sm:pt-0">
        <div className="mb-7 flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-md bg-secondary text-primary">
            <Compass aria-hidden="true" className="size-6" />
          </span>
          <div>
            <p className="text-xl font-semibold">Mini Trips</p>
            <p className="mt-0.5 text-sm text-muted-foreground">Your next shared ride starts here.</p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-1 rounded-md border border-border bg-muted p-1">
          <Button
            aria-pressed={mode === "login"}
            className="w-full"
            onClick={() => changeMode("login")}
            variant={mode === "login" ? "secondary" : "ghost"}
          >
            Log in
          </Button>
          <Button
            aria-pressed={mode === "signup"}
            className="w-full"
            onClick={() => changeMode("signup")}
            variant={mode === "signup" ? "secondary" : "ghost"}
          >
            Create account
          </Button>
        </div>

        <h1 className="mb-1 text-2xl font-semibold">
          {mode === "signup" ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mb-6 text-sm text-muted-foreground">
          {mode === "signup" ? "Add your details to get started." : "Sign in to see upcoming trips."}
        </p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {mode === "signup" ? (
            <label className="block space-y-2 text-sm font-medium">
              Full name
              <input
                autoComplete="name"
                className="h-12 w-full rounded-md border border-input bg-background px-3 text-base text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => setFullName(event.target.value)}
                required
                value={fullName}
              />
            </label>
          ) : null}

          <label className="block space-y-2 text-sm font-medium">
            Email
            <input
              autoComplete="email"
              className="h-12 w-full rounded-md border border-input bg-background px-3 text-base text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>

          <label className="block space-y-2 text-sm font-medium">
            Password
            <input
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              className="h-12 w-full rounded-md border border-input bg-background px-3 text-base text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>

          {errorMessage ? (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage}
            </p>
          ) : null}
          {successMessage ? (
            <p role="status" className="text-sm text-primary">
              {successMessage}
            </p>
          ) : null}

          <Button className="w-full" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"}
          </Button>
        </form>
      </div>
    </main>
  );
}