import { useQuery } from "@tanstack/react-query";
import type {
  APIResource,
  ResourceActivityMetric,
  ResourceCheckout,
  ResourceCheckoutDetails,
  ResourceDownload,
  ResourcePayment,
  ResourcePublicState,
  ResourceReviewInvitation,
  ResourceReviewSubmission,
} from "@/data/resources";
import { createResourceStore } from "./createResourceStore";
import { resolveApiUrl } from "@/lib/api/resolve-url";
import { ApiError, parseApiError } from "@/lib/api/error";
import { usePublicResourcePrefetch } from "@/stores/public-resource-prefetch";

const { fetchList, fetchById } = createResourceStore<APIResource>({
  resourceKey: "resources",
  listEndpoint: "resources/list",
  detailEndpoint: "resources",
});

export async function fetchPublicResources(params: Parameters<typeof fetchList>[0] = {}) {
  const perPage = 100;
  const firstPage = await fetchList({ ...params, page: 1, perPage });
  const lastPage = Math.max(1, Number(firstPage.meta?.last_page ?? 1));
  const remainingPages = await Promise.all(
    Array.from({ length: lastPage - 1 }, (_, index) =>
      fetchList({ ...params, page: index + 2, perPage }),
    ),
  );

  return {
    ...firstPage,
    data: [firstPage, ...remainingPages].flatMap((response) => response.data),
  };
}

export function fetchResourceBySlug(
  slug: string,
  options?: {
    trackView?: boolean;
    reviewSort?: "oldest" | "newest" | "highest" | "lowest";
    reviewRating?: number;
    reviewPage?: number;
    reviewPerPage?: number;
  },
): Promise<APIResource | null> {
  const query = new URLSearchParams();
  if (options?.trackView === false) query.set("trackView", "false");
  if (options?.reviewSort) query.set("reviewSort", options.reviewSort);
  if (options?.reviewRating !== undefined) {
    query.set("reviewRating", String(options.reviewRating));
  }
  if (options?.reviewPage !== undefined) query.set("reviewPage", String(options.reviewPage));
  if (options?.reviewPerPage !== undefined) {
    query.set("reviewPerPage", String(options.reviewPerPage));
  }

  const queryString = query.toString();
  const url = resolveApiUrl(
    `/api/public/resources/${encodeURIComponent(slug)}${queryString ? `?${queryString}` : ""}`,
  );
  return fetch(url).then(async (response) => {
    if (response.status === 404) return null;
    if (!response.ok) {
      throw await parseApiError(response, "Erreur lors de la récupération de la ressource.");
    }
    const result: { data: APIResource } = await response.json();
    return result.data;
  });
}

export async function fetchResourceForPayment(resourceId: string): Promise<APIResource | null> {
  const resource = await fetchById(resourceId);
  if (resource) return resource;

  const resources = await fetchPublicResources();
  return resources.data.find((item) => item.id === resourceId) ?? null;
}

export async function fetchPublicResourceState(): Promise<ResourcePublicState> {
  const response = await fetch(resolveApiUrl("/api/public/resources/state"), {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw await parseApiError(response, "Impossible de récupérer les statistiques des ressources.");
  }

  const result: { data: ResourcePublicState } = await response.json();
  return result.data;
}

const RESOURCE_CHECKOUT_STORAGE_PREFIX = "spc:resource-checkout:";
const RESOURCE_CHECKOUT_TTL_MS = 5 * 60 * 1000;

function getResourceCheckoutStorageKey(slug: string) {
  return `${RESOURCE_CHECKOUT_STORAGE_PREFIX}${slug}`;
}

function removeLegacyResourceCheckoutIds() {
  try {
    const legacyKeys: string[] = [];
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (key?.startsWith(RESOURCE_CHECKOUT_STORAGE_PREFIX)) legacyKeys.push(key);
    }
    legacyKeys.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Legacy storage is optional and may be unavailable.
  }
}

export function storeResourceCheckoutId(slug: string, transactionId: string) {
  removeLegacyResourceCheckoutIds();
  const key = getResourceCheckoutStorageKey(slug);
  const value = JSON.stringify({
    transactionId,
    expiresAt: Date.now() + RESOURCE_CHECKOUT_TTL_MS,
  });
  try {
    window.sessionStorage.setItem(key, value);
    window.setTimeout(() => {
      try {
        if (window.sessionStorage.getItem(key) === value) {
          window.sessionStorage.removeItem(key);
        }
      } catch {
        // Expired entries are also removed when read.
      }
    }, RESOURCE_CHECKOUT_TTL_MS);
  } catch {
    // The payment flow can continue and the transaction can still be entered manually.
  }
}

export function getResourceCheckoutId(slug: string): string | null {
  removeLegacyResourceCheckoutIds();
  const key = getResourceCheckoutStorageKey(slug);
  try {
    const value = window.sessionStorage.getItem(key);
    if (!value) return null;

    const parsed: unknown = JSON.parse(value);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("transactionId" in parsed) ||
      typeof parsed.transactionId !== "string" ||
      !("expiresAt" in parsed) ||
      typeof parsed.expiresAt !== "number" ||
      parsed.expiresAt <= Date.now()
    ) {
      window.sessionStorage.removeItem(key);
      return null;
    }

    return parsed.transactionId;
  } catch {
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      // Session storage may be unavailable.
    }
    return null;
  }
}

export async function createResourceCheckout(
  slug: string,
  details: ResourceCheckoutDetails,
): Promise<ResourceCheckout> {
  const formData = new FormData();
  if (details.email?.trim()) formData.append("email", details.email.trim());
  if (details.firstName?.trim()) formData.append("firstName", details.firstName.trim());
  if (details.lastName?.trim()) formData.append("lastName", details.lastName.trim());
  formData.append("provider", details.provider);
  if (details.network) formData.append("network", details.network);
  if (details.phone?.trim()) formData.append("phone", details.phone.trim());

  const url = resolveApiUrl(`/api/public/resources/${encodeURIComponent(slug)}/checkout`);
  const response = await fetch(url, { method: "POST", body: formData });

  if (!response.ok) {
    throw await parseApiError(response, "Impossible de démarrer le paiement.");
  }

  const result: { data: ResourceCheckout } = await response.json();
  return result.data;
}

export async function fetchResourcePayment(
  transactionId: string,
  options?: { signal?: AbortSignal },
): Promise<ResourcePayment> {
  const url = resolveApiUrl(`/api/public/payments/${encodeURIComponent(transactionId)}`);
  const response = await fetch(url, { signal: options?.signal });

  if (!response.ok) {
    const error = await parseApiError(response, "Impossible de vérifier cette transaction.");
    if (response.status === 404) {
      throw new ApiError(
        "Aucune transaction ne correspond à cet identifiant. Vérifiez l'identifiant SPC indiqué sur votre reçu.",
        response.status,
      );
    }
    throw error;
  }

  const result: { data: ResourcePayment } = await response.json();
  return result.data;
}

export async function fetchResourceDownload(
  slug: string,
  transactionId?: string,
): Promise<ResourceDownload> {
  const query = transactionId ? `?transaction=${encodeURIComponent(transactionId)}` : "";
  const url = resolveApiUrl(`/api/public/resources/${encodeURIComponent(slug)}/download${query}`);
  const response = await fetch(url);

  if (!response.ok) {
    throw await parseApiError(response, "Impossible de générer le lien de téléchargement.");
  }

  const result: { data: ResourceDownload } = await response.json();
  return result.data;
}

export async function fetchResourceReview(
  slug: string,
  token: string,
): Promise<ResourceReviewInvitation> {
  const url = resolveApiUrl(
    `/api/public/resources/${encodeURIComponent(slug)}/reviews/${encodeURIComponent(token)}`,
  );
  const response = await fetch(url, { headers: { Accept: "application/json" } });

  if (!response.ok) {
    throw await parseApiError(response, "Impossible de récupérer le formulaire de notation.");
  }

  const result: { data: ResourceReviewInvitation } = await response.json();
  return result.data;
}

export async function submitResourceReview(
  slug: string,
  token: string,
  submission: ResourceReviewSubmission,
  isEdit: boolean,
) {
  const url = resolveApiUrl(
    `/api/public/resources/${encodeURIComponent(slug)}/reviews/${encodeURIComponent(token)}`,
  );
  const response = await fetch(url, {
    method: isEdit ? "PUT" : "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(submission),
  });

  if (!response.ok) {
    throw await parseApiError(
      response,
      isEdit ? "Impossible de modifier votre avis." : "Impossible d'enregistrer votre avis.",
    );
  }

  const result: { data: NonNullable<ResourceReviewInvitation["review"]> } = await response.json();
  return result.data;
}

export function useResourcesStore(params: Parameters<typeof fetchList>[0] = {}) {
  const initialData = usePublicResourcePrefetch<APIResource>("resources", params);
  const query = useQuery({
    queryKey: ["resources", "public-list", params],
    queryFn: () => fetchPublicResources(params),
    staleTime: 1000 * 60 * 5,
    ...(initialData ? { initialData } : {}),
  });

  return {
    resources: query.data?.data ?? [],
    meta: query.data?.meta ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
