import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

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