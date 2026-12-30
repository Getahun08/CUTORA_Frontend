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
      <PageHeader eyebrow="The team" title="Our Barbers" description="Meet the people behind the chair." />

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {barbers?.results.map((barber) => {
          const name = barber.profile?.display_name ?? "Barber";
          return (
            <div
              key={barber.id}
              className="rounded-card border border-line bg-surface p-6 transition-colors hover:border-gold-dim/50"
            >
              <div className="flex items-center gap-4">
                <Avatar name={name} size="lg" />
                <div className="min-w-0">
                  <h3 className="truncate font-semibold text-ivory">{name}</h3>
                  {barber.profile?.accepts_walk_ins && (
                    <Badge color="green" dot className="mt-1.5">
                      Walk-ins welcome
                    </Badge>
                  )}
                </div>
              </div>
              {barber.profile?.bio && (
                <p className="mt-4 text-sm leading-relaxed text-muted">{barber.profile.bio}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
