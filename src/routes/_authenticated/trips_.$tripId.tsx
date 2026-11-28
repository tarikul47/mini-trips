import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, CalendarDays, Users } from "lucide-react";
import { useState } from "react";

import {
  AppShell,
  RouteErrorState,
  RouteLoadingState,
  RouteNotFoundState,
} from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  buildBookingInsert,
  canBookTrips,
  canCreateBooking,
  myBookingsQueryOptions,
  tripDetailQueryOptions,
} from "@/lib/trips-query";

export const Route = createFileRoute("/_authenticated/trips_/$tripId")({
  loader: async ({ params, context }) => {
    const trip = await context.queryClient.ensureQueryData(tripDetailQueryOptions(params.tripId));
    if (!trip) throw notFound();
  },
  pendingComponent: () => <RouteLoadingState message="Loading trip details…" />,
  errorComponent: ({ reset }) => (
    <RouteErrorState message="We couldn't load this trip. Please try again." reset={reset} />
  ),
  notFoundComponent: () => <RouteNotFoundState title="Trip not found" />,
  head: () => ({
    meta: [
      { title: "Trip details | Mini Trips" },
      { name: "description", content: "View the trip details and booking options on Mini Trips." },
      { property: "og:title", content: "Trip details | Mini Trips" },
      { property: "og:description", content: "View the trip details and booking options on Mini Trips." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TripDetailPage,
});

function TripDetailPage() {
  const { tripId } = Route.useParams();
  const { profile, userId } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const { data: trip } = useSuspenseQuery(tripDetailQueryOptions(tripId));
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");

  const bookingMutation = useMutation({
    mutationFn: async () => {
      const { data: existing, error: lookupError } = await supabase
        .from("bookings")
        .select("id")
        .eq("trip_id", tripId)
        .eq("passenger_id", userId)
        .limit(1)
        .maybeSingle();

      if (lookupError) throw lookupError;
      if (!canCreateBooking(existing?.id ?? null)) return true;

      const { error } = await supabase
        .from("bookings")
        .insert(buildBookingInsert(userId, tripId));

      if (error?.code === "23505") return true;
      if (error) throw error;
      return false;
    },
    onMutate: () => {
      setBookingError("");
      setBookingSuccess("");
    },
    onSuccess: async (alreadyBooked) => {
      if (alreadyBooked) {
        setBookingError("You already have a booking for this trip.");
        return;
      }

      setBookingSuccess("Your seat is booked.");
      await queryClient.invalidateQueries({ queryKey: myBookingsQueryOptions(userId).queryKey });
    },
    onError: () => setBookingError("We couldn't book this seat. Please try again."),
  });

  if (!trip) return <RouteNotFoundState title="Trip not found" />;

  return (
    <AppShell>
      <Link to="/trips" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-primary">
        <ArrowLeft aria-hidden="true" className="size-4" />
        All trips
      </Link>

      <section aria-labelledby="trip-detail-title">
        <h1 id="trip-detail-title" className="text-2xl font-semibold">Trip details</h1>
        <article className="mt-5 rounded-md border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-muted-foreground">FROM</p>
              <p className="mt-1 break-words text-lg font-semibold">{trip.from_city}</p>
            </div>
            <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1 text-right">
              <p className="text-xs font-medium text-muted-foreground">TO</p>
              <p className="mt-1 break-words text-lg font-semibold">{trip.to_city}</p>
            </div>
          </div>

          <div className="mt-5 space-y-3 border-t border-border pt-4 text-sm text-muted-foreground">
            <p className="inline-flex items-center gap-2">
              <CalendarDays aria-hidden="true" className="size-4" />
              <time dateTime={trip.depart_at}>{formatDeparture(trip.depart_at)}</time>
            </p>
            <p className="inline-flex items-center gap-2">
              <Users aria-hidden="true" className="size-4" />
              {trip.seats_total} {trip.seats_total === 1 ? "seat" : "seats"}
            </p>
            <p className="text-base font-semibold text-foreground">{formatPrice(trip.price)}</p>
            {trip.notes ? <p className="whitespace-pre-wrap text-sm text-muted-foreground">{trip.notes}</p> : null}
          </div>
        </article>

        {canBookTrips(profile.role) ? (
          <div className="mt-5 space-y-3">
            {bookingError ? <p role="alert" className="text-sm text-destructive">{bookingError}</p> : null}
            {bookingSuccess ? <p role="status" className="text-sm text-primary">{bookingSuccess}</p> : null}
            <Button
              className="w-full"
              disabled={bookingMutation.isPending}
              onClick={() => bookingMutation.mutate()}
            >
              {bookingMutation.isPending ? "Booking…" : "Book seat"}
            </Button>
          </div>
        ) : null}
      </section>
    </AppShell>
  );
}

function formatDeparture(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatPrice(value: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);
}