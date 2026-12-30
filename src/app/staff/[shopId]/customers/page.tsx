"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { shopAdminApi } from "@/lib/api/endpoints";
import { Avatar } from "@/components/ui/avatar";
import { SearchInput } from "@/components/ui/search-input";
import { Spinner } from "@/components/ui/spinner";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { UsersIcon } from "@heroicons/react/24/outline";
import { format, parseISO } from "date-fns";

export default function CustomersPage() {
  const params = useParams();
  const shopId = params.shopId as string;
  const [search, setSearch] = useState("");
  const [cursor, setCursor] = useState<string | null>(null);

  const { data, isLoading } = useApi(
    () => shopAdminApi.getCustomers(shopId, {
      ...(search ? { q: search } : {}),
      ...(cursor ? { cursor } : {}),
    }),
    [shopId, search, cursor],
  );

  return (
    <div>
      <PageHeader title="Customers" />
      <div className="mt-4">
        <SearchInput value={search} onChange={(q) => { setSearch(q); setCursor(null); }} placeholder="Search customers..." />
      </div>

      {isLoading ? (
        <div className="mt-8 flex justify-center"><Spinner className="h-6 w-6 text-primary-600" /></div>
      ) : data?.results.length === 0 ? (
        <EmptyState icon={<UsersIcon className="h-12 w-12" />} title="No customers yet" />
      ) : (
        <>
          <div className="mt-4 divide-y rounded-xl border bg-surface">
            {data?.results.map((sc) => (
              <div key={sc.customer_id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={sc.customer.name} size="sm" />
                  <div>
                    <p className="font-medium text-gray-900">{sc.customer.name}</p>
                    <p className="text-sm text-gray-500">{sc.customer.email}</p>
                  </div>
                </div>
                <div className="text-right text-sm text-gray-500">
                  <p>{sc.visit_count} visits</p>
                  <p>Last: {format(parseISO(sc.last_visit_at), "MMM d, yyyy")}</p>
                </div>
              </div>
            ))}
          </div>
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
  );
}
