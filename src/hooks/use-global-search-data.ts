import { useEffect, useState } from "react";
import { type SearchType } from "@/data/categories";
import { useGlobalSearchStore } from "@/stores/useGlobalSearchStore";

export function useGlobalSearchData(
  query: string,
  opts?: { type?: SearchType | "all"; page?: number; perPage?: number; debounceMs?: number },
) {
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const debounceMs = opts?.debounceMs ?? 200;

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), debounceMs);
    return () => window.clearTimeout(timer);
  }, [query, debounceMs]);

  const store = useGlobalSearchStore({
    query: debouncedQuery,
    type: opts?.type ?? "all",
    page: opts?.page ?? 1,
    perPage: opts?.perPage ?? 20,
  });

  return {
    items: store.data?.data ?? [],
    meta: store.data?.meta ?? null,
    isLoading: debouncedQuery.trim() !== query.trim() || store.isLoading,
    error: store.error,
  };
}
