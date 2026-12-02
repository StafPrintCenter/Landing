import { type SearchType, SEARCH_TYPE_LABELS } from "@/data/categories";
import { resolveApiUrl } from "@/lib/api/resolve-url";
import type { PublicSearchApiResult, PublicSearchParams, PublicSearchResponse } from "@/data/search";

export type { SearchType };
export const TYPE_LABELS = SEARCH_TYPE_LABELS;

export type SearchItem = {
  id: string;
  type: SearchType;
  title: string;
  description: string;
  category?: string;
  image?: string;
  url: string;
  params?: Record<string, string>;
  routePattern:
  "/projects"
  | "/trainings"
  | "/trainings/$id"
  | "/articles/$slug"
  | "/services/$slug"
  | "/faqs"
  | "/careers/offers/$slug"
  | "/tools/ressources/$slug"
  | "/tools/ecosystem";
  keywords: string;
  projectId?: string;
  faqId?: string;
};

export type { PublicSearchApiResult, PublicSearchParams, PublicSearchResponse } from "@/data/search";

const API_TYPE_BY_FRONTEND_TYPE: Partial<Record<SearchType, PublicSearchApiResult["type"]>> = {
  article: "article",
  service: "service",
  project: "project",
  formation: "training",
  faq: "faq",
  job: "job_offer",
  resource: "resource",
  site: "ecosystem_site",
};

function identifierFromHref(href: string): string {
  const segments = href.split("/").filter(Boolean);
  return decodeURIComponent(segments.at(-1) ?? "");
}

export function mapPublicSearchResult(result: PublicSearchApiResult): SearchItem | null {
  const identifier = identifierFromHref(result.href);

  switch (result.type) {
    case "service":
      return {
        id: `service-${identifier || result.id}`,
        type: "service",
        title: result.title,
        description: result.description,
        url: `/services/${identifier}`,
        params: { slug: identifier },
        routePattern: "/services/$slug",
        keywords: `${result.title} ${result.description}`,
      };
    case "project":
      return {
        id: `project-${result.id}`,
        type: "project",
        title: result.title,
        description: result.description,
        url: `/projects?open=${result.id}`,
        routePattern: "/projects",
        keywords: `${result.title} ${result.description}`,
        projectId: result.id,
      };
    case "training":
      return {
        id: `formation-${result.id}`,
        type: "formation",
        title: result.title,
        description: result.description,
        url: `/trainings/${result.id}`,
        params: { id: result.id },
        routePattern: "/trainings/$id",
        keywords: `${result.title} ${result.description}`,
      };
    case "article":
      return {
        id: `article-${identifier || result.id}`,
        type: "article",
        title: result.title,
        description: result.description,
        url: `/articles/${identifier}`,
        params: { slug: identifier },
        routePattern: "/articles/$slug",
        keywords: `${result.title} ${result.description}`,
      };
    case "faq":
      return {
        id: `faq-${result.id}`,
        type: "faq",
        title: result.title,
        description: result.description,
        url: `/faqs?open=${result.id}`,
        routePattern: "/faqs",
        keywords: `${result.title} ${result.description}`,
        faqId: result.id,
      };
    case "job_offer":
      return {
        id: `job-${identifier || result.id}`,
        type: "job",
        title: result.title,
        description: result.description,
        url: `/careers/offers/${identifier}`,
        params: { slug: identifier },
        routePattern: "/careers/offers/$slug",
        keywords: `${result.title} ${result.description}`,
      };
    case "resource":
      return {
        id: `resources-${identifier || result.id}`,
        type: "resource",
        title: result.title,
        description: result.description,
        url: `/tools/ressources/${identifier}`,
        params: { slug: identifier },
        routePattern: "/tools/ressources/$slug",
        keywords: `${result.title} ${result.description}`,
      };
    case "ecosystem_site":
      return {
        id: `ecosystem-${result.id}`,
        type: "site",
        title: result.title,
        description: result.description,
        url: `/tools/ecosystem?query=${encodeURIComponent(result.title)}`,
        routePattern: "/tools/ecosystem",
        keywords: `${result.title} ${result.description}`,
      };
    default:
      return null;
  }
}

export async function fetchPublicSearch(params: PublicSearchParams, signal?: AbortSignal): Promise<SearchItem[]> {
  const query = new URLSearchParams();
  query.set("query", params.query.trim());
  query.set("page", String(params.page ?? 1));
  query.set("perPage", String(params.perPage ?? 20));

  if (params.type && params.type !== "all") {
    const apiType = API_TYPE_BY_FRONTEND_TYPE[params.type];
    if (apiType) query.set("type", apiType);
  }

  const response = await fetch(resolveApiUrl(`/api/public/search?${query.toString()}`), {
    signal,
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Erreur de recherche (${response.status})`);
  }

  const json = await response.json() as PublicSearchResponse;
  return (json.data ?? []).map(mapPublicSearchResult).filter((item): item is SearchItem => item !== null);
}

/**
 * Récupère les catégories disponibles pour un type donné
 */
export function categoriesForType(
  type: SearchType | "all",
  items: SearchItem[],
): string[] {
  const set = new Set<string>();
  for (const i of items) {
    if (type !== "all" && i.type !== type) continue;
    if (i.category) set.add(i.category);
  }
  return ["Toutes", ...Array.from(set).sort()];
}
