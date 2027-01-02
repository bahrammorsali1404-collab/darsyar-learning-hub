import { createFileRoute } from "@tanstack/react-router";

// Light liveness check for the host: no database call, no private data.
export const Route = createFileRoute("/healthz")({
  server: {
    handlers: {
      GET: () =>
        new Response("ok", {
          status: 200,
          headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
        }),
    },
  },
});
