"use client";

import { useState } from "react";
import { useApi } from "@/lib/hooks/use-api";
import { platformApi } from "@/lib/api/endpoints";
import { ShopStatus, type PlatformShop } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SearchInput } from "@/components/ui/search-input";
import { Spinner } from "@/components/ui/spinner";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";

export default function PlatformShopsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedShop, setSelectedShop] = useState<PlatformShop | null>(null);

  const { data, isLoading, refetch } = useApi(
    () =>
      platformApi.getShops({
        ...(search ? { search } : {}),
        ...(statusFilter !== "all" ? { status: statusFilter } : {}),
      }),
    [search, statusFilter]
  );

  const shops: PlatformShop[] = data?.results ?? [];

  async function handleApprove(shopId: string) {
    await platformApi.approveShop(shopId);
    refetch();
    setSelectedShop(null);
  }

  async function handleSuspend(shopId: string) {
    await platformApi.suspendShop(shopId);
    refetch();
    setSelectedShop(null);
  }

  return (
    <div>
      <PageHeader title="Shop Management" />

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Search shops..." className="sm:w-80" />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value={ShopStatus.PENDING}>Pending Approval</option>
          <option value={ShopStatus.ACTIVE}>Active</option>
          <option value={ShopStatus.SUSPENDED}>Suspended</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Shop</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Contact</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Created</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-surface">
              {shops.map((shop) => (
                <tr key={shop.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="font-medium text-gray-900">{shop.name}</div>
                    <div className="text-sm text-gray-500">{shop.slug}</div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                    {shop.email}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge
                      color={
                        shop.status === ShopStatus.ACTIVE
                          ? "green"
                          : shop.status === ShopStatus.SUSPENDED
                            ? "red"
                            : "yellow"
                      }
                    >
                      {shop.status}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                    {new Date(shop.created_at).toLocaleDateString()}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <Button size="sm" variant="outline" onClick={() => setSelectedShop(shop)}>
                      Manage
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!selectedShop} onClose={() => setSelectedShop(null)} title="Manage Shop">
        {selectedShop && (
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-gray-900">{selectedShop.name}</h3>
              <p className="text-sm text-gray-500">{selectedShop.slug}</p>
              <p className="text-sm text-gray-500">{selectedShop.email}</p>
            </div>
            <div className="flex gap-2">
              {selectedShop.status !== ShopStatus.ACTIVE && (
                <Button onClick={() => handleApprove(selectedShop.id)}>Approve</Button>
              )}
              {selectedShop.status === ShopStatus.ACTIVE && (
                <Button variant="danger" onClick={() => handleSuspend(selectedShop.id)}>Suspend</Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
