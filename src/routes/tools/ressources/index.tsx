import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/tools/ressources/")({
  loader: () => {
    throw redirect({ to: "/ressources" });
  },
});
