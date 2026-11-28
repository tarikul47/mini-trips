import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

export type TripFormValues = {
  fromCity: string;
  toCity: string;
  departAt: string;
  seatsTotal: number;
  price: number;
  notes: string;
};

export function canPublishTrips(role: string) {
  return role === "driver";
}

export function canBookTrips(role: string) {
  return role === "passenger";
}

export function canCreateBooking(existingBookingId: string | null) {
  return existingBookingId === null;
}

export function buildTripInsert(driverId: string, values: TripFormValues) {
  return {
    driver_id: driverId,
    from_city: values.fromCity.trim(),
    to_city: values.toCity.trim(),
    depart_at: values.departAt,
    seats_total: values.seatsTotal,
    price: values.price,
    notes: values.notes.trim() || null,
  };
}

export function buildBookingInsert(passengerId: string, tripId: string) {
  return {
    passenger_id: passengerId,
    trip_id: tripId,
    seats: 1,
  };
}

export const upcomingTripsQuery = queryOptions({
  queryKey: ["upcoming-trips"] as const,
  queryFn: async () => {
    const { data, error } = await supabase
      .from("trips")
      .select("id, from_city, to_city, depart_at, price, seats_total")
      .eq("status", "open")
      .gte("depart_at", new Date().toISOString())
      .order("depart_at", { ascending: true });

    if (error) throw error;
    return data ?? [];
  },
  staleTime: 30_000,
});

export function tripDetailQueryOptions(tripId: string) {
  return queryOptions({
    queryKey: ["trip-detail", tripId] as const,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trips")
        .select("id, driver_id, from_city, to_city, depart_at, seats_total, price, notes, status")
        .eq("id", tripId)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    staleTime: 30_000,
  });
}

export function myBookingsQueryOptions(passengerId: string) {
  return queryOptions({
    queryKey: ["my-bookings", passengerId] as const,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select(
          "id, trip_id, seats, created_at, trip:trips!bookings_trip_id_fkey(id, from_city, to_city, depart_at, price, seats_total, notes)",
        )
        .eq("passenger_id", passengerId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
    staleTime: 30_000,
  });
}