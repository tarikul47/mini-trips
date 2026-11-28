import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarDays, Users } from "lucide-react";

import { AppShell, RouteErrorState, RouteLoadingState, RouteNotFoundState } from "@/components/app-shell";
import { upcomingTripsQuery } from "@/lib/trips-query";

export const Route = createFileRoute("/_authenticated/trips")({
  loader: ({ context }) => context.queryClient.ensureQueryData(upcomingTripsQuery),
  pendingComponent: () => <RouteLoadingState message="Loading trips…" />,
  errorComponent: ({ reset }) => (
    <RouteErrorState message="We couldn't load trips. Please try again." reset={reset} />
  ),
  notFoundComponent: () => <RouteNotFoundState title="No trips found" />,
  head: () => ({
    meta: [
      { title: "Upcoming trips | Mini Trips" },
      { name: "description", content: "Browse upcoming shared rides on Mini Trips." },
      { property: "og:title", content: "Upcoming trips | Mini Trips" },
      { property: "og:description", content: "Browse upcoming shared rides on Mini Trips." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TripsPage,
});

function TripsPage() {
  const { data: trips } = useSuspenseQuery(upcomingTripsQuery);

  return (
    <AppShell>
      <section aria-labelledby="trips-title">
        <div className="mb-5">
          <p className="text-sm font-medium text-primary">Mini Trips</p>
          <h1 id="trips-title" className="mt-1 text-2xl font-semibold">
            Upcoming trips
          </h1>
        </div>

        {trips.length === 0 ? (
          <div className="py-12 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-md bg-secondary text-primary">
              <CalendarDays aria-hidden="true" className="size-6" />
            </span>
            <h2 className="mt-4 text-base font-semibold">No upcoming trips</h2>
            <p className="mt-1 text-sm text-muted-foreground">Check again later.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {trips.map((trip) => (
              <li key={trip.id}>
                <Link
                  to="/trips/$tripId"
                  params={{ tripId: trip.id }}
                  aria-label={`View trip from ${trip.from_city} to ${trip.to_city}`}
                  className="block rounded-md border border-border bg-card p-4 shadow-sm transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-muted-foreground">FROM</p>
                      <p className="mt-1 truncate text-base font-semibold">{trip.from_city}</p>
                    </div>
                    <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1 text-right">
                      <p className="text-xs font-medium text-muted-foreground">TO</p>
                      <p className="mt-1 truncate text-base font-semibold">{trip.to_city}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-border pt-3 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
                      <time dateTime={trip.depart_at}>{formatDeparture(trip.depart_at)}</time>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Users aria-hidden="true" className="size-4 shrink-0" />
                      {trip.seats_total} {trip.seats_total === 1 ? "seat" : "seats"}
                    </span>
                    <span className="ml-auto whitespace-nowrap font-semibold text-foreground">
                      {formatPrice(trip.price)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AppShell>
  );
}

function formatDeparture(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatPrice(value: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);
}