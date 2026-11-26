import { createFileRoute, redirect } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    throw redirect({ to: data.user ? "/trips" : "/auth" });
  },
  head: () => ({
    meta: [
      { title: "Mini Trips | Upcoming shared rides" },
      {
        name: "description",
        content: "Find upcoming shared rides and plan your next trip with Mini Trips.",
      },
      { property: "og:title", content: "Mini Trips | Upcoming shared rides" },
      {
        property: "og:description",
        content: "Find upcoming shared rides and plan your next trip with Mini Trips.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => null,
});
