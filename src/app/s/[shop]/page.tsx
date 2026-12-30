"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useShop } from "@/lib/hooks/use-shop";
import { useApi } from "@/lib/hooks/use-api";
import { publicApi } from "@/lib/api/endpoints";
import { Spinner } from "@/components/ui/spinner";
import { StyleCard } from "@/features/catalog/style-card";
import {
  ClockIcon,
  MapPinIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";

export default function ShopHomePage() {
  const params = useParams();
  const shopSlug = params.shop as string;
  const { shop } = useShop();
  const { data: stylesData, isLoading: stylesLoading } = useApi(
    () => publicApi.getHairstyles(shopSlug, { page_size: "6", sort: "popular" }),
    [shopSlug],
  );
  const { data: services } = useApi(() => publicApi.getServices(shopSlug), [shopSlug]);
  const { data: barbers } = useApi(() => publicApi.getBarbers(shopSlug), [shopSlug]);

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-2xl border border-line bg-surface p-8 md:p-12">
        {/* Gold stays an accent: a hairline top edge and a low-opacity corner
            wash, rather than a full gold fill. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
        <h1 className="relative text-3xl font-bold text-gray-900 md:text-4xl">{shop?.name}</h1>
        {shop?.description && <p className="relative mt-3 max-w-2xl text-gray-600">{shop.description}</p>}
        <div className="relative mt-6 flex flex-wrap gap-4 text-sm text-gray-500">
          {shop?.address && (
            <span className="flex items-center gap-1">
              <MapPinIcon className="h-4 w-4" />
              {shop.address}
            </span>
          )}
          {shop?.timezone && (
            <span className="flex items-center gap-1">
              <ClockIcon className="h-4 w-4" />
              {shop.timezone}
            </span>
          )}
        </div>
        <div className="relative mt-8 flex flex-wrap gap-3">
          <Link
            href={`/s/${shopSlug}/catalog`}
            className="rounded-lg bg-gold px-6 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-primary-700"
          >
            Browse Catalog
          </Link>
          <Link
            href={`/s/${shopSlug}/ai`}
            className="flex items-center gap-2 rounded-lg border border-gold-dim px-6 py-2.5 text-sm font-medium text-gold transition-colors hover:bg-primary-50"
          >
            <SparklesIcon className="h-4 w-4" />
            AI Recommendations
          </Link>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Popular Styles</h2>
          <Link href={`/s/${shopSlug}/catalog`} className="text-sm font-medium text-primary-600 hover:text-primary-700">
            View All
          </Link>
        </div>
        {stylesLoading ? (
          <div className="mt-8 flex justify-center">
            <Spinner className="h-6 w-6 text-primary-600" />
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {stylesData?.results.map((style) => (
              <StyleCard key={style.id} style={style} shopSlug={shopSlug} />
            ))}
          </div>
        )}
      </section>

      {services && services.results.length > 0 && (
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Services</h2>
            <Link href={`/s/${shopSlug}/services`} className="text-sm font-medium text-primary-600 hover:text-primary-700">
              View All
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.results.slice(0, 6).map((service) => (
              <div key={service.id} className="flex items-center justify-between rounded-xl border p-4">
                <div>
                  <h3 className="font-medium text-gray-900">{service.name}</h3>
                  <p className="text-sm text-gray-500">{service.duration_min} min</p>
                </div>
                <span className="text-lg font-semibold text-gray-900">
                  {service.currency} {service.price}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {barbers && barbers.results.length > 0 && (
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Our Barbers</h2>
            <Link href={`/s/${shopSlug}/barbers`} className="text-sm font-medium text-primary-600 hover:text-primary-700">
              View All
            </Link>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {barbers.results.slice(0, 4).map((barber) => (
              <div key={barber.id} className="rounded-xl border p-4 text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary-100 text-xl font-semibold text-gold ring-1 ring-gold-dim/30">
                  {(barber.profile?.display_name ?? "Barber").split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <h3 className="mt-3 font-medium text-ivory">{(barber.profile?.display_name ?? "Barber")}</h3>
                {barber.profile?.bio && (
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{barber.profile.bio}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
