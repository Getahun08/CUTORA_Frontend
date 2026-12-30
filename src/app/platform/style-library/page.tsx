"use client";

import { useState } from "react";
import { useApi } from "@/lib/hooks/use-api";
import { platformApi } from "@/lib/api/endpoints";
import type { LibraryStyle } from "@/lib/api/types";
import { SearchInput } from "@/components/ui/search-input";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { PageHeader } from "@/components/ui/page-header";

export default function PlatformStyleLibraryPage() {
  const [search, setSearch] = useState("");
  const [cursor, setCursor] = useState<string | undefined>();

  const { data, isLoading } = useApi(
    () =>
      platformApi.getStyleLibrary({
        ...(search ? { search } : {}),
        ...(cursor ? { cursor } : {}),
      }),
    [search, cursor],
  );

  const styles: LibraryStyle[] = data?.results ?? [];

  return (
    <div>
      <div className="flex items-center justify-between">
        <PageHeader title="Style Library" />
        <p className="text-sm text-gray-500">{data?.count ?? 0} total styles</p>
      </div>

      <div className="mt-6">
        <SearchInput value={search} onChange={setSearch} placeholder="Search all styles..." className="sm:w-80" />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {styles.map((style) => (
              <div
                key={style.id}
                className="overflow-hidden rounded-lg border border-line bg-surface transition-colors hover:border-gold-dim"
              >
                <div className="p-4">
                  <h3 className="font-medium text-gray-900">{style.name}</h3>
                  {style.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-gray-500">{style.description}</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-1">
                    <Badge color="primary">{style.length}</Badge>
                    <Badge color="orange">{style.maintenance} upkeep</Badge>
                    <Badge color="gray">{style.typical_minutes} min</Badge>
                  </div>
                  {style.hair_types.length > 0 && (
                    <p className="mt-3 text-xs text-gray-400">
                      Suits: {style.hair_types.join(", ").toLowerCase()}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {data && (
            <Pagination
              count={data.count}
              hasNext={!!data.next_cursor}
              hasPrevious={!!data.previous_cursor}
              onNext={() => setCursor(data.next_cursor ?? undefined)}
              onPrevious={() => setCursor(data.previous_cursor ?? undefined)}
            />
          )}
        </>
      )}
    </div>
  );
}
