"use client";

import { useApi } from "@/lib/hooks/use-api";
import { meApi } from "@/lib/api/endpoints";
import { StyleGrid } from "@/features/catalog/style-grid";
import { Spinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { HeartIcon } from "@heroicons/react/24/outline";

export default function FavoritesPage() {
  const { data, isLoading } = useApi(() => meApi.getFavorites(), []);

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  const styles = data?.results.map((f) => ({ ...f.hairstyle, is_favorited: true })) || [];

  return (
    <div>
      <PageHeader title="Favorites" />
      <p className="mt-1 text-gray-600">Your saved styles</p>

      {styles.length === 0 ? (
        <EmptyState
          icon={<HeartIcon className="h-12 w-12" />}
          title="No favorites yet"
          description="Browse the catalog and save styles you like."
        />
      ) : (
        <div className="mt-6">
          <StyleGrid styles={styles} shopSlug="" />
        </div>
      )}
    </div>
  );
}
