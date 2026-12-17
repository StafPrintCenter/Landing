import { createFileRoute } from "@tanstack/react-router";
import { LookupPage } from "@/components/pages/lookup";
import { SITE } from "@/data/site";

export const Route = createFileRoute("/lookup")({
  head: () => ({
    meta: [
      { title: `Suivre ma demande | ${SITE.name}` },
      {
        name: "description",
        content: `Suivez l'état de votre demande de contact envoyée à ${SITE.name} à l'aide de votre email et de votre numéro de ticket.`,
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LookupPage,
});
