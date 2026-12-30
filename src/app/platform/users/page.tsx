"use client";

import { useState } from "react";
import { useApi } from "@/lib/hooks/use-api";
import { platformApi } from "@/lib/api/endpoints";
import { PlatformRole, type PlatformUser } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { SearchInput } from "@/components/ui/search-input";
import { Spinner } from "@/components/ui/spinner";
import { Avatar } from "@/components/ui/avatar";
import { Pagination } from "@/components/ui/pagination";
import { PageHeader } from "@/components/ui/page-header";

export default function PlatformUsersPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [cursor, setCursor] = useState<string | undefined>();

  const { data, isLoading } = useApi(
    () =>
      platformApi.getUsers({
        ...(search ? { search } : {}),
        ...(roleFilter !== "all" ? { platform_role: roleFilter } : {}),
        ...(cursor ? { cursor } : {}),
      }),
    [search, roleFilter, cursor]
  );

  const users: PlatformUser[] = data?.results ?? [];

  const roleBadgeColor = (role: PlatformRole) =>
    role === PlatformRole.SUPER_ADMIN ? ("red" as const) : ("gray" as const);

  return (
    <div>
      <PageHeader title="User Management" />

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Search users..." className="sm:w-80" />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="all">All Roles</option>
          <option value={PlatformRole.NONE}>Standard</option>
          <option value={PlatformRole.SUPER_ADMIN}>Super Admins</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">User</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Email</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Role</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Joined</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-surface">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={user.name} size="sm" />
                      <span className="font-medium text-gray-900">{user.name}</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">{user.email}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge color={roleBadgeColor(user.platform_role)}>
                      {user.platform_role.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                    {new Date(user.date_joined).toLocaleDateString()}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge color={user.is_active ? "green" : "red"}>
                      {user.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {data && (
            <Pagination
              count={data.count}
              hasNext={!!data.next_cursor}
              hasPrevious={!!data.previous_cursor}
              onNext={() => setCursor(data.next_cursor ?? undefined)}
              onPrevious={() => setCursor(data.previous_cursor ?? undefined)}
            />
          )}
        </div>
      )}
    </div>
  );
}
