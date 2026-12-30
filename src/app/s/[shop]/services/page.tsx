"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useApi } from "@/lib/hooks/use-api";
import { publicApi } from "@/lib/api/endpoints";
import { Spinner } from "@/components/ui/spinner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { ClockIcon } from "@heroicons/react/24/outline";

export default function ServicesPage() {
  const params = useParams();
  const shopSlug = params.shop as string;
  const { data: services, isLoading } = useApi(() => publicApi.getServices(shopSlug), [shopSlug]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner className="h-6 w-6 text-primary-600" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Services & Prices" />
      <p className="mt-1 text-gray-600">Choose a service to get started</p>

      <div className="mt-8 space-y-4">
        {services?.map((service) => (
          <Card key={service.id}>
            <CardContent className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-50">
                  <ClockIcon className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{service.name}</h3>
                  <p className="text-sm text-gray-500">{service.duration_min} minutes</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xl font-bold text-gray-900">
                  {service.currency} {service.price}
                </span>
                <Link href={`/s/${shopSlug}/book?service=${service.id}`}>
                  <Button size="sm">Book</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
