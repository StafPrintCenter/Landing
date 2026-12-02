import { useEffect, useState } from "react";
import { type SearchType } from "@/data/categories";
import { fetchPublicSearch, type SearchItem } from "@/lib/search";

export function useGlobalSearchData(
  query: string,
  opts?: { type?: SearchType | "all"; limit?: number; debounceMs?: number },
) {
  const [items, setItems] = useState<SearchItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const type = opts?.type ?? "all";
  const limit = opts?.limit ?? 40;
  const debounceMs = opts?.debounceMs ?? 200;

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setItems([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    const timer = window.setTimeout(() => {
      void fetchPublicSearch({ query: term, type, limit }, controller.signal)
        .then(setItems)
        .catch((caught) => {
          if (caught instanceof DOMException && caught.name === "AbortError") return;
          setError(caught instanceof Error ? caught : new Error("Erreur de recherche"));
          setItems([]);
        })
        .finally(() => setIsLoading(false));
    }, debounceMs);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, type, limit, debounceMs]);

  return { items, isLoading, error };
}