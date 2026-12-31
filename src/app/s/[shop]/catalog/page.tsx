"use client";

import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { publicApi } from "@/lib/api/endpoints";
import type { Category } from "@/lib/api/types";
import { StyleGrid } from "@/features/catalog/style-grid";
import { FilterBar } from "@/features/catalog/filter-bar";
import { SearchBar } from "@/features/catalog/search-bar";
import { PageHeader } from "@/components/ui/page-header";
import { SkeletonStyleCard } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import { Sheet } from "@/components/ui/sheet";
import { AdjustmentsHorizontalIcon } from "@heroicons/react/24/outline";

export default function CatalogPage() {
  const params = useParams();
  const shopSlug = params.shop as string;
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("-newest");
  const [filters, setFilters] = useState({ category: "", length: "", hair_type: "", maintenance: "" });
  const [cursor, setCursor] = useState<string | null>(null);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const apiParams = useMemo(() => {
    const p: Record<string, string> = { sort, page_size: "12" };
    if (query) p.q = query;
    if (filters.category) p.category = filters.category;
    if (filters.length) p.length = filters.length;
    if (filters.hair_type) p.hair_type = filters.hair_type;
    if (filters.maintenance) p.maintenance = filters.maintenance;
    if (cursor) p.cursor = cursor;
    return p;
  }, [query, sort, filters, cursor]);

  const { data, isLoading } = useApi(
    () => publicApi.getHairstyles(shopSlug, apiParams),
    [shopSlug, JSON.stringify(apiParams)],
  );

  /* Categories came from a staff-only endpoint called with a slug instead of
     a shop id, so a public visitor always got an empty filter. There is no
     public categories route, so derive the list from the styles on show. */
  const categories = useMemo<Category[]>(() => {
    const seen = new Map<string, Category>();
    for (const style of data?.results ?? []) {
      const c = style.category;
      if (c?.id && !seen.has(c.id)) seen.set(c.id, c);
    }
    return [...seen.values()];
  }, [data]);

  return (
    <div>
      <PageHeader
        eyebrow="Collection"
        title="Hairstyle Collection"
        description="Find the perfect style for your look."
      />

      <div className="mb-6 flex items-center gap-3">
        <div className="flex-1">
          <SearchBar query={query} onQueryChange={(q) => { setQuery(q); setCursor(null); }} sort={sort} onSortChange={setSort} />
        </div>
        <button
          onClick={() => setFilterSheetOpen(true)}
          className="flex size-10 shrink-0 items-center justify-center rounded-control text-muted ring-1 ring-line-strong transition-colors hover:bg-elevated hover:text-ivory lg:hidden"
        >
          <AdjustmentsHorizontalIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="flex gap-8">
        <aside className="hidden w-56 shrink-0 lg:block">
          <FilterBar
            filters={filters}
            onChange={(f) => { setFilters(f); setCursor(null); }}
            categories={categories || []}
          />
        </aside>

        <div className="flex-1">
          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <SkeletonStyleCard key={i} />
              ))}
            </div>
          ) : (
            <>
              <StyleGrid styles={data?.results || []} shopSlug={shopSlug} />
              {data && (
                <Pagination
                  hasNext={!!data.next_cursor}
                  hasPrevious={!!data.previous_cursor}
                  onNext={() => setCursor(data.next_cursor)}
                  onPrevious={() => setCursor(data.previous_cursor)}
                  count={data.count}
                />
              )}
            </>
          )}
        </div>
      </div>

      <Sheet open={filterSheetOpen} onClose={() => setFilterSheetOpen(false)} title="Filters" side="left">
        <FilterBar
          filters={filters}
          onChange={(f) => { setFilters(f); setCursor(null); setFilterSheetOpen(false); }}
          categories={categories || []}
        />
      </Sheet>
    </div>
  );
}
