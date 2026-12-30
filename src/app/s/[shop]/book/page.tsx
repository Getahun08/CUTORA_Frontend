"use client";

import { Suspense, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { useAuth } from "@/lib/hooks/use-auth";
import { publicApi, bookingsApi } from "@/lib/api/endpoints";
import { DatePicker } from "@/features/bookings/date-picker";
import { SlotPicker } from "@/features/bookings/slot-picker";
import { BookingSummary } from "@/features/bookings/booking-summary";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "sonner";
import { format } from "date-fns";
import clsx from "clsx";

function BookPageContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const shopSlug = params.shop as string;
  const { isAuthenticated } = useAuth();

  const preSelectedService = searchParams.get("service");
  const [step, setStep] = useState<"service" | "barber" | "date" | "confirm">("service");
  const [selectedService, setSelectedService] = useState<string | null>(preSelectedService);
  const [selectedBarber, setSelectedBarber] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data: services, isLoading: servicesLoading } = useApi(
    () => publicApi.getServices(shopSlug),
    [shopSlug],
  );
  const { data: barbers } = useApi(() => publicApi.getBarbers(shopSlug), [shopSlug]);

  const slotsParams = selectedDate
    ? {
        service: selectedService || "",
        date: format(selectedDate, "yyyy-MM-dd"),
        ...(selectedBarber ? { barber: selectedBarber } : {}),
      }
    : null;

  const { data: slots, isLoading: slotsLoading } = useApi(
    () => slotsParams ? publicApi.getAvailability(shopSlug, slotsParams) : Promise.resolve([]),
    [shopSlug, JSON.stringify(slotsParams)],
  );

  const service = services?.find((s) => s.id === selectedService);
  const barber = barbers?.find((b) => b.membership_id === selectedBarber);

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      router.push(`/auth/login?next=/s/${shopSlug}/book`);
      return;
    }
    if (!selectedService || !selectedSlot) return;

    setSubmitting(true);
    try {
      await bookingsApi.create({
        shop: shopSlug,
        service_id: selectedService,
        barber_id: selectedBarber || undefined,
        start: selectedSlot,
        notes: notes || undefined,
      });
      toast.success("Booking confirmed!");
      router.push("/account/reservations");
    } catch {
      toast.error("Failed to book. The slot may have been taken.");
    } finally {
      setSubmitting(false);
    }
  };

  if (servicesLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner className="h-6 w-6 text-primary-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Book an Appointment" />

      <div className="mt-4 flex gap-2">
        {["service", "barber", "date", "confirm"].map((s, i) => (
          <div
            key={s}
            className={clsx(
              "h-1 flex-1 rounded-full",
              ["service", "barber", "date", "confirm"].indexOf(step) >= i ? "bg-primary-500" : "bg-gray-200",
            )}
          />
        ))}
      </div>

      <div className="mt-8">
        {step === "service" && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Select a Service</h2>
            {services?.map((s) => (
              <Card
                key={s.id}
                className={clsx("cursor-pointer transition-colors", selectedService === s.id && "ring-2 ring-primary-500")}
                onClick={() => setSelectedService(s.id)}
              >
                <CardContent className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{s.name}</p>
                    <p className="text-sm text-gray-500">{s.duration_min} min</p>
                  </div>
                  <span className="font-semibold">{s.currency} {s.price}</span>
                </CardContent>
              </Card>
            ))}
            <Button disabled={!selectedService} onClick={() => setStep("barber")} className="mt-4 w-full">
              Continue
            </Button>
          </div>
        )}

        {step === "barber" && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Choose a Barber (optional)</h2>
            <Card
              className={clsx("cursor-pointer", !selectedBarber && "ring-2 ring-primary-500")}
              onClick={() => setSelectedBarber(null)}
            >
              <CardContent>
                <p className="font-medium text-gray-900">Any available barber</p>
              </CardContent>
            </Card>
            {barbers?.map((b) => (
              <Card
                key={b.membership_id}
                className={clsx("cursor-pointer", selectedBarber === b.membership_id && "ring-2 ring-primary-500")}
                onClick={() => setSelectedBarber(b.membership_id)}
              >
                <CardContent className="flex items-center gap-3">
                  <Avatar src={b.photo_url} name={b.display_name} size="sm" />
                  <p className="font-medium text-gray-900">{b.display_name}</p>
                </CardContent>
              </Card>
            ))}
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep("service")} className="flex-1">Back</Button>
              <Button onClick={() => setStep("date")} className="flex-1">Continue</Button>
            </div>
          </div>
        )}

        {step === "date" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold">Pick a Date</h2>
              <div className="mt-3">
                <DatePicker selected={selectedDate} onSelect={(d) => { setSelectedDate(d); setSelectedSlot(null); }} />
              </div>
            </div>
            {selectedDate && (
              <div>
                <h2 className="text-lg font-semibold">Pick a Time</h2>
                {slotsLoading ? (
                  <div className="flex justify-center py-4"><Spinner className="h-5 w-5 text-primary-600" /></div>
                ) : (
                  <div className="mt-3">
                    <SlotPicker slots={slots || []} selected={selectedSlot} onSelect={setSelectedSlot} />
                  </div>
                )}
              </div>
            )}
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep("barber")} className="flex-1">Back</Button>
              <Button disabled={!selectedSlot} onClick={() => setStep("confirm")} className="flex-1">Continue</Button>
            </div>
          </div>
        )}

        {step === "confirm" && service && selectedSlot && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold">Confirm Booking</h2>
            <BookingSummary service={service} barber={barber} startTime={selectedSlot} />
            <Textarea
              label="Notes for your barber (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special requests..."
              rows={3}
            />
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep("date")} className="flex-1">Back</Button>
              <Button loading={submitting} onClick={handleSubmit} className="flex-1">
                Confirm Booking
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* useSearchParams() opts the subtree into client-side rendering, so Next
   requires an explicit Suspense boundary for the static shell. */
export default function BookPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-gold" />
    </div>}>
      <BookPageContent />
    </Suspense>
  );
}
