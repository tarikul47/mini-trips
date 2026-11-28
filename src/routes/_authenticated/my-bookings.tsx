import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarDays, Users } from "lucide-react";

import { AppShell, RouteErrorState, RouteLoadingState, RouteNotFoundState } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { myBookingsQueryOptions } from "@/lib/trips-query";

export const Route = createFileRoute("/_authenticated/my-bookings")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(myBookingsQueryOptions(context.userId)),
  pendingComponent: () => <RouteLoadingState message="Loading your bookings…" />,
  errorComponent: ({ reset }) => (
    <RouteErrorState message="We couldn't load your bookings. Please try again." reset={reset} />
  ),
  notFoundComponent: () => <RouteNotFoundState title="Booking not found" />,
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
  const { userId } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const [cancelError, setCancelError] = useState("");
  const [cancelSuccess, setCancelSuccess] = useState("");
  const { data: bookings } = useSuspenseQuery(myBookingsQueryOptions(userId));

  const cancelMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      const { data, error } = await supabase
        .from("bookings")
        .delete()
        .eq("id", bookingId)
        .eq("passenger_id", userId)
        .select("id")
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error("Booking unavailable");
    },
    onMutate: () => {
      setCancelError("");
      setCancelSuccess("");
    },
    onSuccess: async () => {
      setCancelSuccess("Booking cancelled.");
      await queryClient.invalidateQueries({ queryKey: ["my-bookings", userId] });
    },
    onError: () => setCancelError("We couldn't cancel this booking. Please try again."),
  });

  return (
    <AppShell>
      <section aria-labelledby="bookings-title">
        <h1 id="bookings-title" className="text-2xl font-semibold">My bookings</h1>
        {cancelError ? <p role="alert" className="mt-4 text-sm text-destructive">{cancelError}</p> : null}
        {cancelSuccess ? <p role="status" className="mt-4 text-sm text-primary">{cancelSuccess}</p> : null}

        {bookings.length === 0 ? (
          <div className="py-12 text-center">
            <h2 className="text-base font-semibold">No bookings yet</h2>
          </div>
        ) : (
          <ul className="mt-5 space-y-3">
            {bookings.map((booking) => (
              <li key={booking.id}>
                <article className="rounded-md border border-border bg-card p-4 shadow-sm">
                  {booking.trip ? (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-muted-foreground">FROM</p>
                          <p className="mt-1 truncate font-semibold">{booking.trip.from_city}</p>
                        </div>
                        <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-primary" />
                        <div className="min-w-0 flex-1 text-right">
                          <p className="text-xs font-medium text-muted-foreground">TO</p>
                          <p className="mt-1 truncate font-semibold">{booking.trip.to_city}</p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-border pt-3 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays aria-hidden="true" className="size-4" />
                          <time dateTime={booking.trip.depart_at}>{formatDeparture(booking.trip.depart_at)}</time>
                        </span>
                        <span className="inline-flex items-center gap-2">
                          <Users aria-hidden="true" className="size-4" />
                          {booking.seats} {booking.seats === 1 ? "seat" : "seats"} booked
                        </span>
                        <span className="ml-auto font-semibold text-foreground">
                          {formatPrice(booking.trip.price)}
                        </span>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">Trip details are unavailable.</p>
                  )}
                  <div className="mt-4 flex justify-end">
                    <Button
                      disabled={cancelMutation.isPending}
                      onClick={() => cancelMutation.mutate(booking.id)}
                      size="sm"
                      variant="outline"
                    >
                      {cancelMutation.isPending && cancelMutation.variables === booking.id
                        ? "Cancelling…"
                        : "Cancel"}
                    </Button>
                  </div>
                </article>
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