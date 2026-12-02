import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { SiteShell } from "@/components/site/SiteShell";
import { categoriesForType, TYPE_LABELS } from "@/lib/search";
import { type SearchType } from "@/data/categories";
import { useSearchHistory } from "@/hooks/use-search-history";
import { buildShareUrl } from "@/lib/share/build-share-url";
import { useGlobalSearchData } from "@/hooks/use-global-search-data";
import { SITE } from "@/data/site";
import { FilterMobileTrigger, FilterMobileSheet } from "@/components/shared";
import {
  SearchHeader,
  SearchBar,
  SearchFilters,
  SearchResultsCount,
  SearchGrid,
  SEARCH_SORT_OPTIONS,
  SEARCH_SORT_DIRECTIONS,
  type SearchSortOption,
  type SearchSortDirection,
} from "@/components/pages/search";
import { Pagination } from "@/components/site/Pagination";

// 1. Schéma de validation dérivé des sources uniques
const searchSchema = z.object({
  q: fallback(z.string(), "").default(""),
  type: fallback(z.enum(["all", "service", "project", "formation", "article", "faq", "job", "resource", "site"]), "all").default("all"),
  category: fallback(z.string(), "Toutes").default("Toutes"),
  sortBy: fallback(z.enum(SEARCH_SORT_OPTIONS), "relevance").default("relevance"),
  sortDir: fallback(z.enum(SEARCH_SORT_DIRECTIONS), "asc").default("asc"),
  page: fallback(z.number().min(1), 1).default(1),
  perPage: fallback(z.number().min(1).max(100), 20).default(20),
});

export const Route = createFileRoute("/search")({
  validateSearch: zodValidator(searchSchema),
  head: () => ({
    meta: [
      { title: `Recherche | ${SITE.name}` },
      { name: "description", content: "Recherchez parmi nos services, réalisations, formations, articles, questions fréquentes, ressources et offres d'emploi." },
      { property: "og:title", content: `Recherche | ${SITE.name}` },
      { property: "og:url", content: buildShareUrl("/search") },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  // 2. Récupération des paramètres typés depuis l'URL
  const { q, type, category, sortBy, sortDir, page, perPage } = Route.useSearch();
  const navigate = useNavigate({ from: "/search" });
  const [input, setInput] = useState(q);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { pushQuery, pushPage } = useSearchHistory();
  const { items: matched, meta, isLoading: searchLoading } = useGlobalSearchData(q, { type, page, perPage });

  useEffect(() => setInput(q), [q]);

  // Verrouille le scroll pendant que le tiroir de filtres mobile est ouvert
  useEffect(() => {
    if (filtersOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [filtersOpen]);

  const categories = useMemo(() => categoriesForType(type, matched), [type, matched]);

  // 3. Tri appliqué après le filtrage
  const results = useMemo(() => {
    const list = category === "Toutes" ? [...matched] : matched.filter((item) => item.category === category);
    const dir = sortDir === "desc" ? -1 : 1;

    switch (sortBy) {
      case "alpha":
        list.sort((a, b) => a.title.localeCompare(b.title) * dir);
        break;
      case "category":
        list.sort((a, b) => (a.category ?? "").localeCompare(b.category ?? "") * dir);
        break;
      case "type":
        list.sort((a, b) => TYPE_LABELS[a.type].localeCompare(TYPE_LABELS[b.type]) * dir);
        break;
      default:
        break;
    }
    return list;
  }, [matched, sortBy, sortDir]);

  useEffect(() => {
    if (q.trim()) pushQuery(q);
  }, [q, pushQuery]);

  // 4. Centralisation de la mise à jour de l'URL
  const updateSearch = (params: Partial<z.infer<typeof searchSchema>>) => {
    navigate({ to: "/search", search: (prev) => ({ ...prev, ...params }) });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSearch({ q: input.trim(), page: 1 });
  };

  const setType = (t: SearchType | "all") => updateSearch({ type: t, category: "Toutes", page: 1 });
  const setCategory = (c: string) => updateSearch({ category: c, page: 1 });
  const setSortBy = (s: SearchSortOption) => updateSearch({ sortBy: s, sortDir: "asc", page: 1 });
  const setSortDir = (d: SearchSortDirection) => updateSearch({ sortDir: d, page: 1 });
  const resetFilters = () => updateSearch({ type: "all", category: "Toutes", sortBy: "relevance", sortDir: "asc", page: 1 });

  const activeFilterCount =
    (type !== "all" ? 1 : 0) + (category !== "Toutes" ? 1 : 0) + (sortBy !== "relevance" ? 1 : 0);
  const totalResults = meta?.total ?? results.length;

  // Inclut l'état actuel des filtres dans le lien partagé
  const shareUrl = buildShareUrl(
    `/search?${new URLSearchParams({ q, type, category, sortBy, sortDir }).toString()}`
  );

  const filtersPanel = (
    <SearchFilters
      type={type}
      sortBy={sortBy}
      sortDir={sortDir}
      category={category}
      categories={categories}
      activeFilterCount={activeFilterCount}
      onTypeChange={setType}
      onSortChange={setSortBy}
      onSortDirChange={setSortDir}
      onCategoryChange={setCategory}
      onReset={resetFilters}
    />
  );

  return (
    <SiteShell>
      <section className="container-x py-10 md:py-14">
        <SearchHeader shareUrl={shareUrl} query={q} />

        {/* Barre de recherche - visible uniquement sur mobile ici, où il n'y a pas de sidebar persistante */}
        <div className="mt-6 md:hidden">
          <SearchBar value={input} onChange={setInput} onSubmit={submit} />
        </div>

        <FilterMobileTrigger activeFilterCount={activeFilterCount} onOpen={() => setFiltersOpen(true)} />

        <div className="mt-6 grid gap-8 md:grid-cols-[260px_1fr] md:items-start lg:grid-cols-[280px_1fr]">
          {/* Sidebar - desktop only */}
          <aside className="hidden space-y-8 md:sticky md:top-24 md:block">
            <SearchBar value={input} onChange={setInput} onSubmit={submit} />
            {filtersPanel}
          </aside>

          {/* Résultats */}
          <div>
            <SearchResultsCount query={q} type={type} category={category} count={totalResults} />
            <SearchGrid
              items={results}
              isLoading={searchLoading}
              onNavigate={(item) => pushPage({ id: item.id, title: item.title, url: item.url, type: item.type })}
            />
            {meta && meta.last_page > 1 && (
              <Pagination
                currentPage={meta.current_page}
                lastPage={meta.last_page}
                onPageChange={(nextPage) => updateSearch({ page: nextPage })}
                meta={meta}
              />
            )}
          </div>
        </div>
      </section>

      {/* Tiroir de filtres mobile - pas de recherche ici, déjà visible en haut de page */}
      <FilterMobileSheet isOpen={filtersOpen} onClose={() => setFiltersOpen(false)} resultCount={totalResults} unitLabel="résultat">
        {filtersPanel}
      </FilterMobileSheet>
    </SiteShell>
  );
}