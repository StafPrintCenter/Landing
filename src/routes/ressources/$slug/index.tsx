import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { SiteShell } from "@/components/site/SiteShell";
import {
  ResourceDetailError,
  ResourceDetailHeader,
  ResourceDetailNotFound,
  ResourceDetailRelated,
  ResourceDetailSections,
  ResourceDetailSkeleton,
  ResourceMedia,
  ResourceReviews,
} from "@/components/pages/resources/detail";
import { fetchResourceBySlug } from "@/stores/useResourcesStore";
import { SITE } from "@/data/site";
import { buildShareUrl } from "@/lib/share/build-share-url";
import { viewContent } from "@/lib/pixel";

export const Route = createFileRoute("/ressources/$slug/")({
  pendingMs: 0,
  loader: async ({ params }) => {
    const resource = await fetchResourceBySlug(params.slug);
    if (!resource) throw notFound();
    return { resource };
  },
  head: ({ loaderData, params }) => {
    const resource = loaderData?.resource;
    const title = resource
      ? `${resource.title} - Ressources ${SITE.name}`
      : `Ressource ${SITE.name}`;
    const description = resource?.short ?? "";
    const url = `/ressources/${params.slug}`;

    return {
      meta: resource
        ? [
            { title },
            { name: "description", content: description },
            { property: "og:type", content: "website" },
            { property: "og:title", content: title },
            { property: "og:description", content: description },
            ...(resource.cover
              ? [
                  { property: "og:image", content: resource.cover },
                  { property: "og:image:alt", content: resource.title },
                  { name: "twitter:card", content: "summary_large_image" },
                  { name: "twitter:image", content: resource.cover },
                ]
              : [{ name: "twitter:card", content: "summary" }]),
            { name: "twitter:title", content: title },
            { name: "twitter:description", content: description },
          ]
        : [{ title }],
      links: [{ rel: "canonical", href: buildShareUrl(url) }],
    };
  },
  component: ResourceDetailPage,
  pendingComponent: ResourceDetailSkeleton,
  notFoundComponent: ResourceDetailNotFound,
  errorComponent: ResourceDetailError,
});

function ResourceDetailPage() {
  const { resource } = Route.useLoaderData();
  const trackedSlug = useRef<string | null>(null);

  useEffect(() => {
    if (trackedSlug.current === resource.slug) return;
    trackedSlug.current = resource.slug;
    viewContent(resource.slug, resource.price);
  }, [resource.price, resource.slug]);

  return (
    <SiteShell>
      <ResourceDetailHeader resource={resource} />
      <ResourceMedia resource={resource} />
      <ResourceDetailSections resource={resource} />
      <ResourceReviews
        slug={resource.slug}
        reviews={resource.reviews ?? []}
        reviewsCount={resource.reviewsCount}
        averageRating={resource.averageRating}
      />
      <ResourceDetailRelated resource={resource} />
    </SiteShell>
  );
}
