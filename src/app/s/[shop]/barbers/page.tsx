"use client";

import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { publicApi } from "@/lib/api/endpoints";
import { Spinner } from "@/components/ui/spinner";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";

export default function BarbersPage() {
  const params = useParams();
  const shopSlug = params.shop as string;
  const { data: barbers, isLoading } = useApi(() => publicApi.getBarbers(shopSlug), [shopSlug]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner className="h-6 w-6 text-primary-600" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Our Barbers" />
      <p className="mt-1 text-gray-600">Meet the team</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {barbers?.map((barber) => (
          <div key={barber.membership_id} className="rounded-xl border bg-surface p-6">
            <div className="flex items-center gap-4">
              <Avatar src={barber.photo_url} name={barber.display_name} size="lg" />
              <div>
                <h3 className="font-semibold text-gray-900">{barber.display_name}</h3>
                {barber.accepts_walk_ins && <Badge color="green">Walk-ins welcome</Badge>}
              </div>
            </div>
            {barber.bio && <p className="mt-4 text-sm text-gray-600">{barber.bio}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
