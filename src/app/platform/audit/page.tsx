"use client";

import { useState } from "react";
import { useApi } from "@/lib/hooks/use-api";
import { platformApi } from "@/lib/api/endpoints";
import type { AuditLogEntry } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { SearchInput } from "@/components/ui/search-input";
import { Spinner } from "@/components/ui/spinner";
import { Pagination } from "@/components/ui/pagination";

export default function PlatformAuditPage() {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [cursor, setCursor] = useState<string | undefined>();

  const { data, isLoading } = useApi(
    () =>
      platformApi.getAuditLog({
        ...(search ? { search } : {}),
        ...(actionFilter !== "all" ? { action: actionFilter } : {}),
        ...(cursor ? { cursor } : {}),
      }),
    [search, actionFilter, cursor],
  );

  const entries: AuditLogEntry[] = data?.results ?? [];

  const actionColor = (action: string) => {
    if (action.includes("create")) return "green" as const;
    if (action.includes("delete") || action.includes("suspend")) return "red" as const;
    if (action.includes("update")) return "orange" as const;
    if (action.includes("login")) return "purple" as const;
    return "gray" as const;
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
      <p className="mt-1 text-sm text-gray-500">Append-only record of all platform actions</p>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by actor or target..." className="sm:w-80" />
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="rounded-lg border border-line bg-elevated px-3 py-2 text-sm text-ivory"
        >
          <option value="all">All Actions</option>
          <option value="create">Create</option>
          <option value="update">Update</option>
          <option value="delete">Delete</option>
          <option value="login">Login</option>
          <option value="export">Export</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>
      ) : (
        <>
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Timestamp</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Actor</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Role</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Action</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-surface">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                      {new Date(entry.at).toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-900">
                      {entry.actor_email || "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                      {entry.actor_role || "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <Badge color={actionColor(entry.action)}>{entry.action}</Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                      {entry.target_type}/{entry.target_id}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
