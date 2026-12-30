"use client";

import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { publicApi, shopAdminApi } from "@/lib/api/endpoints";
import { StyleGrid } from "@/features/catalog/style-grid";
import { FilterBar } from "@/features/catalog/filter-bar";
import { SearchBar } from "@/features/catalog/search-bar";
import { Spinner } from "@/components/ui/spinner";
import { Pagination } from "@/components/ui/pagination";
import { Sheet } from "@/components/ui/sheet";
import { AdjustmentsHorizontalIcon } from "@heroicons/react/24/outline";

export default function CatalogPage() {
  const params = useParams();
  const shopSlug = params.shop as string;
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("popular");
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

  const { data: categories } = useApi(
    () => shopAdminApi.getCategories(shopSlug),
    [shopSlug],
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Catalog</h1>
        <p className="mt-1 text-gray-600">Browse our collection of hairstyles</p>
      </div>

      <div className="mb-6 flex items-center gap-3">
        <div className="flex-1">
          <SearchBar query={query} onQueryChange={(q) => { setQuery(q); setCursor(null); }} sort={sort} onSortChange={setSort} />
        </div>
        <button
          onClick={() => setFilterSheetOpen(true)}
          className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 lg:hidden"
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
            <div className="flex justify-center py-12">
              <Spinner className="h-6 w-6 text-primary-600" />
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
