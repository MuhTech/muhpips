import { createFileRoute } from "@tanstack/react-router";

import { BotDashboard } from "@/components/BotDashboard";

export const Route = createFileRoute("/bot")({
  head: () => ({
    meta: [
      { title: "Trading Bot — MUHPIPS" },
      {
        name: "description",
        content:
          "Development status, planned MT5 architecture and safety controls for the MUHPIPS Trading Bot.",
      },
      { property: "og:title", content: "Trading Bot — MUHPIPS" },
      {
        property: "og:description",
        content:
          "A read-only view of the MUHPIPS hybrid MT5 integration and its demo-only safety controls.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BotDashboard,
});
