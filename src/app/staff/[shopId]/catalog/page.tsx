"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useApi } from "@/lib/hooks/use-api";
import { shopAdminApi } from "@/lib/api/endpoints";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/features/orders/confirm-dialog";
import { SearchInput } from "@/components/ui/search-input";
import { PageHeader } from "@/components/ui/page-header";
import { PlusIcon, PencilIcon, TrashIcon } from "@heroicons/react/24/outline";
import { toast } from "sonner";
import { SmartImage } from "@/components/ui/smart-image";

export default function CatalogManagementPage() {
  const params = useParams();
  const shopId = params.shopId as string;
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { data, isLoading, refetch } = useApi(
    () => shopAdminApi.getHairstyles(shopId, search ? { q: search } : undefined),
    [shopId, search],
  );

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await shopAdminApi.deleteHairstyle(shopId, deleteId);
      toast.success("Style deleted");
      setDeleteId(null);
      refetch();
    } catch {
      toast.error("Failed to delete style");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <PageHeader title="Catalog" />
        <Link href={`/staff/${shopId}/catalog/new`}>
          <Button size="sm"><PlusIcon className="h-4 w-4" /> Add Style</Button>
        </Link>
      </div>

      <div className="mt-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search styles..." />
      </div>

      {isLoading ? (
        <div className="mt-8 flex justify-center"><Spinner className="h-6 w-6 text-primary-600" /></div>
      ) : (
        <div className="mt-4 divide-y rounded-xl border bg-surface">
          {data?.results.map((style) => (
            <div key={style.id} className="flex items-center gap-4 p-4">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                {style.primary_image ? (
                  <SmartImage src={style.primary_image?.url} alt={`${style.name} hairstyle`} purpose="thumbnail" className="size-full rounded-none" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-gray-400">No img</div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900">{style.name}</span>
                  <Badge>{style.category.name}</Badge>
                  {!style.is_active && <Badge color="red">Inactive</Badge>}
                </div>
                <p className="text-sm text-gray-500">
                  {style.typical_minutes} min • {style.length} • {style.maintenance}
                </p>
              </div>
              <div className="flex gap-2">
                <Link href={`/staff/${shopId}/catalog/${style.id}/edit`}>
                  <Button size="sm" variant="outline"><PencilIcon className="h-4 w-4" /></Button>
                </Link>
                <Button size="sm" variant="outline" onClick={() => setDeleteId(style.id)}>
                  <TrashIcon className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            </div>
          ))}
          {data?.results.length === 0 && (
            <p className="py-8 text-center text-sm text-gray-500">No styles yet. Add your first one.</p>
          )}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Style"
        message="Are you sure? This cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        destructive
      />
    </div>
  );
}
