import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/app-shell";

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
  return (
    <AppShell>
      <h1 className="text-2xl font-semibold">Profile</h1>
    </AppShell>
  );
}