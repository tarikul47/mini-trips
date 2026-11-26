import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/app-shell";

export const Route = createFileRoute("/_authenticated/publish")({
  head: () => ({
    meta: [
      { title: "Publish | Mini Trips" },
      { name: "description", content: "Publish page for Mini Trips." },
      { property: "og:title", content: "Publish | Mini Trips" },
      { property: "og:description", content: "Publish page for Mini Trips." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PublishPage,
});

function PublishPage() {
  return (
    <AppShell>
      <h1 className="text-2xl font-semibold">Publish</h1>
    </AppShell>
  );
}