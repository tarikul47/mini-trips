import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/app-shell";

export const Route = createFileRoute("/_authenticated/my-bookings")({
  head: () => ({
    meta: [
      { title: "My bookings | Mini Trips" },
      { name: "description", content: "My bookings page for Mini Trips." },
      { property: "og:title", content: "My bookings | Mini Trips" },
      { property: "og:description", content: "My bookings page for Mini Trips." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MyBookingsPage,
});

function MyBookingsPage() {
  return (
    <AppShell>
      <h1 className="text-2xl font-semibold">My bookings</h1>
    </AppShell>
  );
}