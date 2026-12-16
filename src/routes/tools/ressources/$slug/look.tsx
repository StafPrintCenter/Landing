import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

const searchSchema = z.object({
  status: z.string().optional(),
  id: z.union([z.string(), z.number()]).transform(String).optional(),
  transaction: z.string().optional(),
});

export const Route = createFileRoute("/tools/ressources/$slug/look")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ search }),
  loader: ({ params, deps }) => {
    throw redirect({
      to: "/ressources/$slug/look",
      params,
      search: deps.search,
    });
  },
});
