import { useState, type FormEvent } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { supabase } from "@/integrations/supabase/client";

type ProfileRole = "passenger" | "driver";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profile | Mini Trips" },
      { name: "description", content: "Profile page for Mini Trips." },
      { property: "og:title", content: "Profile | Mini Trips" },
      { property: "og:description", content: "Profile page for Mini Trips." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { profile, userId } = Route.useRouteContext();
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [role, setRole] = useState<ProfileRole>(profile.role === "driver" ? "driver" : "passenger");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const cleanedName = fullName.trim();
    if (!cleanedName) {
      setErrorMessage("Enter your full name.");
      return;
    }

    setIsSaving(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .update({ full_name: cleanedName, role })
        .eq("id", userId)
        .select("id")
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error("Profile unavailable");

      setFullName(cleanedName);
      await router.invalidate();
      setSuccessMessage("Profile saved.");
    } catch {
      setErrorMessage("We couldn't save your profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppShell>
      <section aria-labelledby="profile-title">
        <h1 id="profile-title" className="text-2xl font-semibold">Profile</h1>
        <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
          <label className="block space-y-2 text-sm font-medium">
            Full name
            <Input
              autoComplete="name"
              className="h-12"
              onChange={(event) => setFullName(event.target.value)}
              required
              value={fullName}
            />
          </label>

          <fieldset className="space-y-3">
            <legend className="text-sm font-medium">Role</legend>
            <RadioGroup
              className="grid gap-3 sm:grid-cols-2"
              onValueChange={(value) => {
                if (value === "driver" || value === "passenger") setRole(value);
              }}
              value={role}
            >
              <label
                className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-md border p-4 transition-colors ${
                  role === "passenger" ? "border-primary bg-secondary/60" : "border-border bg-card"
                }`}
              >
                <RadioGroupItem id="role-passenger" value="passenger" />
                <span className="text-sm font-medium">Passenger</span>
              </label>
              <label
                className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-md border p-4 transition-colors ${
                  role === "driver" ? "border-primary bg-secondary/60" : "border-border bg-card"
                }`}
              >
                <RadioGroupItem id="role-driver" value="driver" />
                <span className="text-sm font-medium">Driver</span>
              </label>
            </RadioGroup>
          </fieldset>

          {errorMessage ? <p role="alert" className="text-sm text-destructive">{errorMessage}</p> : null}
          {successMessage ? <p role="status" className="text-sm text-primary">{successMessage}</p> : null}

          <Button disabled={isSaving} type="submit">
            {isSaving ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </section>
    </AppShell>
  );
}