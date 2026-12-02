import { useQuery } from "@tanstack/react-query";
import { resolveApiUrl } from "@/lib/api/resolve-url";
import { mapPublicSearchResult, type SearchItem } from "@/lib/search";
import type { PublicSearchParams, PublicSearchResponse } from "@/data/search";

export type GlobalSearchResponse = {
  data: SearchItem[];
  meta: PublicSearchResponse["meta"];
};

export async function fetchGlobalSearch(params: PublicSearchParams): Promise<GlobalSearchResponse> {
  const query = new URLSearchParams();
  query.set("query", params.query.trim());
  query.set("page", String(params.page ?? 1));
  query.set("perPage", String(params.perPage ?? 20));

  if (params.type && params.type !== "all") {
    const API_TYPE_BY_FRONTEND_TYPE: Record<string, string> = {
      article: "article",
      service: "service",
      project: "project",
      formation: "training",
      faq: "faq",
      job: "job_offer",
      resource: "resource",
      site: "ecosystem_site",
    };
    const apiType = API_TYPE_BY_FRONTEND_TYPE[params.type];
    if (apiType) query.set("type", apiType);
  }

  const response = await fetch(resolveApiUrl(`/api/public/search?${query.toString()}`), {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Erreur de recherche (${response.status})`);
  }

  const json = await response.json() as PublicSearchResponse;
  const data = json.data
    .map(mapPublicSearchResult)
    .filter((item): item is SearchItem => item !== null);

  return { data, meta: json.meta };
}

export function useGlobalSearchStore(params: PublicSearchParams) {
  return useQuery({
    queryKey: ["global-search", params],
    queryFn: () => fetchGlobalSearch(params),
    enabled: params.query.trim().length >= 2,
    staleTime: 30_000,
  });
}
