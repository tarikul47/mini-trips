import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Send } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { buildTripInsert, canPublishTrips, upcomingTripsQuery, type TripFormValues } from "@/lib/trips-query";

export const Route = createFileRoute("/_authenticated/publish")({
  beforeLoad: ({ context }) => {
    if (!canPublishTrips(context.profile.role)) throw redirect({ to: "/trips" });
  },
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
  const { userId } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [formError, setFormError] = useState("");

  const publishMutation = useMutation({
    mutationFn: async (values: TripFormValues) => {
      const { data, error } = await supabase
        .from("trips")
        .insert(buildTripInsert(userId, values))
        .select("id")
        .single();

      if (error) throw error;
      return data.id;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: upcomingTripsQuery.queryKey });
      await navigate({ to: "/trips" });
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    publishMutation.reset();

    const values = new FormData(event.currentTarget);
    const fromCity = String(values.get("from_city") ?? "").trim();
    const toCity = String(values.get("to_city") ?? "").trim();
    const localDeparture = String(values.get("depart_at") ?? "");
    const departAt = new Date(localDeparture);
    const seatsTotal = Number(values.get("seats_total"));
    const price = Number(values.get("price"));
    const notes = String(values.get("notes") ?? "");

    if (
      !fromCity ||
      !toCity ||
      !localDeparture ||
      Number.isNaN(departAt.getTime()) ||
      !Number.isInteger(seatsTotal) ||
      !Number.isFinite(price)
    ) {
      setFormError("Check the trip details and try again.");
      return;
    }

    publishMutation.mutate({
      fromCity,
      toCity,
      departAt: departAt.toISOString(),
      seatsTotal,
      price,
      notes,
    });
  };

  return (
    <AppShell>
      <section aria-labelledby="publish-title">
        <h1 id="publish-title" className="text-2xl font-semibold">Publish a trip</h1>
        <p className="mt-1 text-sm text-muted-foreground">Share your route with passengers.</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-2 text-sm font-medium">
              From city
              <Input className="h-12" name="from_city" required />
            </label>
            <label className="block space-y-2 text-sm font-medium">
              To city
              <Input className="h-12" name="to_city" required />
            </label>
          </div>
          <label className="block space-y-2 text-sm font-medium">
            Departure date and time
            <Input className="h-12" name="depart_at" type="datetime-local" required />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-2 text-sm font-medium">
              Total seats
              <Input className="h-12" min="1" name="seats_total" step="1" type="number" required />
            </label>
            <label className="block space-y-2 text-sm font-medium">
              Price
              <Input className="h-12" min="0" name="price" step="0.01" type="number" required />
            </label>
          </div>
          <label className="block space-y-2 text-sm font-medium">
            Notes <span className="font-normal text-muted-foreground">(optional)</span>
            <Textarea className="min-h-24" name="notes" />
          </label>

          {formError ? <p role="alert" className="text-sm text-destructive">{formError}</p> : null}
          {publishMutation.isError ? (
            <p role="alert" className="text-sm text-destructive">
              We couldn't publish this trip. Please try again.
            </p>
          ) : null}

          <Button className="w-full sm:w-auto" disabled={publishMutation.isPending} type="submit">
            <Send aria-hidden="true" />
            {publishMutation.isPending ? "Publishing…" : "Publish trip"}
          </Button>
        </form>
      </section>
    </AppShell>
  );
}