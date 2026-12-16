import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/tools/ressources/$slug/")({
  loader: ({ params }) => {
    throw redirect({
      to: "/ressources/$slug",
      params,
    });
  },
});
