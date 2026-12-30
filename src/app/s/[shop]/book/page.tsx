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
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/ui/avatar";
import { Stepper } from "@/components/ui/stepper";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { format } from "date-fns";
import type { TimeSlot } from "@/lib/api/types";
import clsx from "clsx";
import { CheckIcon } from "@heroicons/react/20/solid";

const STEPS = [
  { id: "service", label: "Service", hint: "What you want" },
  { id: "barber", label: "Barber", hint: "Who cuts" },
  { id: "date", label: "Date & time", hint: "When" },
  { id: "confirm", label: "Confirm", hint: "Review" },
] as const;

type StepId = (typeof STEPS)[number]["id"];

/** A selectable row — used for both services and barbers so the chosen
 *  state looks identical in each step. */
function ChoiceRow({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={clsx(
        "flex w-full items-center gap-3 rounded-card border px-4 py-3.5 text-left transition-[border-color,background-color] duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
        selected
          ? "border-gold bg-primary-50"
          : "border-line bg-surface hover:border-line-strong hover:bg-elevated",
      )}
    >
      {children}
      <span
        className={clsx(
          "ml-auto flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
          selected ? "border-gold bg-gold text-ink" : "border-line-strong",
        )}
      >
        {selected && <CheckIcon className="size-3.5" />}
      </span>
    </button>
  );
}

function BookPageContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const shopSlug = params.shop as string;
  const { isAuthenticated } = useAuth();

  const preSelectedService = searchParams.get("service");
  const [step, setStep] = useState<StepId>("service");
  const [selectedService, setSelectedService] = useState<string | null>(preSelectedService);
  const [selectedBarber, setSelectedBarber] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data: servicesData, isLoading: servicesLoading } = useApi(
    () => publicApi.getServices(shopSlug),
    [shopSlug],
  );
  const { data: barbersData } = useApi(() => publicApi.getBarbers(shopSlug), [shopSlug]);

  const services = servicesData?.results;
  const barbers = barbersData?.results;

  const slotsParams = selectedDate
    ? {
        service: selectedService || "",
        date: format(selectedDate, "yyyy-MM-dd"),
        ...(selectedBarber ? { barber: selectedBarber } : {}),
      }
    : null;

  const { data: availability, isLoading: slotsLoading } = useApi(
    () =>
      slotsParams
        ? publicApi.getAvailability(shopSlug, slotsParams)
        : Promise.resolve({ slots: [] }),
    [shopSlug, JSON.stringify(slotsParams)],
  );

  /* The endpoint returns only slots that are free, so every one it sends is
     available. Mapping here keeps that assumption in one place. */
  const slots: TimeSlot[] = (availability?.slots ?? []).map((s) => ({
    start: s.start,
    end: s.end,
    available: true,
    barber_id: s.barber_id,
    barber_name: s.barber_name,
  }));

  const service = services?.find((s) => s.id === selectedService);
  const barber = barbers?.find((b) => b.id === selectedBarber);
  const stepIndex = STEPS.findIndex((s) => s.id === step);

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
      toast.success("Your appointment is confirmed");
      router.push("/account/reservations");
    } catch {
      // Slots go stale between loading and submitting, so say so plainly
      // and send them back to pick again rather than leaving them stuck.
      toast.error("That time was just taken. Please choose another.");
      setSelectedSlot(null);
      setStep("date");
    } finally {
      setSubmitting(false);
    }
  };

  if (servicesLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-3">
        <Skeleton className="mx-auto h-8 w-56" />
        <Skeleton className="h-12 w-full" />
        <div className="space-y-3 pt-6">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="text-center">
        <p className="eyebrow">Reservation</p>
        <h1 className="mt-2 text-h2 font-semibold text-ivory">Book your appointment</h1>
      </div>

      <Stepper
        steps={STEPS as unknown as { id: string; label: string; hint?: string }[]}
        current={stepIndex}
        onStepClick={(i) => setStep(STEPS[i].id)}
        className="mt-8"
      />

      <div className="mt-10">
        {/* ── 1. Service ───────────────────────────────────────── */}
        {step === "service" && (
          <section className="space-y-3">
            <h2 className="text-h3 font-semibold text-ivory">Select a service</h2>
            {services?.map((s) => (
              <ChoiceRow
                key={s.id}
                selected={selectedService === s.id}
                onClick={() => setSelectedService(s.id)}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ivory">{s.name}</span>
                  <span className="mt-0.5 block text-xs text-faint">{s.duration_min} min</span>
                </span>
                <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-gold">
                  {s.currency} {s.price}
                </span>
              </ChoiceRow>
            ))}
            <Button
              disabled={!selectedService}
              onClick={() => setStep("barber")}
              fullWidth
              size="lg"
              className="!mt-6"
            >
              Continue
            </Button>
          </section>
        )}

        {/* ── 2. Barber ────────────────────────────────────────── */}
        {step === "barber" && (
          <section className="space-y-3">
            <div>
              <h2 className="text-h3 font-semibold text-ivory">Choose a barber</h2>
              <p className="mt-1 text-sm text-muted">Optional — we can assign whoever is free.</p>
            </div>
            <ChoiceRow selected={!selectedBarber} onClick={() => setSelectedBarber(null)}>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-elevated text-xs font-medium text-muted">
                Any
              </span>
              <span className="flex-1 text-sm font-medium text-ivory">Any available barber</span>
            </ChoiceRow>
            {barbers?.map((b) => {
              const name = b.profile?.display_name ?? "Barber";
              return (
                <ChoiceRow
                  key={b.id}
                  selected={selectedBarber === b.id}
                  onClick={() => setSelectedBarber(b.id)}
                >
                  <Avatar name={name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ivory">{name}</span>
                    {b.profile?.bio && (
                      <span className="mt-0.5 block truncate text-xs text-faint">
                        {b.profile.bio}
                      </span>
                    )}
                  </span>
                </ChoiceRow>
              );
            })}
            <div className="!mt-6 flex gap-3">
              <Button variant="outline" onClick={() => setStep("service")} fullWidth size="lg">
                Back
              </Button>
              <Button onClick={() => setStep("date")} fullWidth size="lg">
                Continue
              </Button>
            </div>
          </section>
        )}

        {/* ── 3. Date & time ───────────────────────────────────── */}
        {step === "date" && (
          <section className="space-y-8">
            <div>
              <h2 className="text-h3 font-semibold text-ivory">Pick a date</h2>
              <div className="mt-4 rounded-card border border-line bg-surface p-4">
                <DatePicker
                  selected={selectedDate}
                  onSelect={(d) => {
                    setSelectedDate(d);
                    setSelectedSlot(null);
                  }}
                />
              </div>
            </div>

            {selectedDate && (
              <div>
                <h2 className="text-h3 font-semibold text-ivory">Pick a time</h2>
                <p className="mt-1 text-sm text-muted">
                  {format(selectedDate, "EEEE, d MMMM")}
                </p>
                <div className="mt-4">
                  <SlotPicker
                    slots={slots}
                    selected={selectedSlot}
                    onSelect={setSelectedSlot}
                    loading={slotsLoading}
                  />
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep("barber")} fullWidth size="lg">
                Back
              </Button>
              <Button
                disabled={!selectedSlot}
                onClick={() => setStep("confirm")}
                fullWidth
                size="lg"
              >
                Continue
              </Button>
            </div>
          </section>
        )}

        {/* ── 4. Confirm ───────────────────────────────────────── */}
        {step === "confirm" && service && selectedSlot && (
          <section className="space-y-6">
            <h2 className="text-h3 font-semibold text-ivory">Review and confirm</h2>
            <BookingSummary
              service={service}
              barberName={barber?.profile?.display_name ?? null}
              startTime={selectedSlot}
            />
            <Textarea
              label="Notes for your barber"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anything they should know before you sit down…"
              rows={3}
              helperText="Optional"
            />
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep("date")} fullWidth size="lg">
                Back
              </Button>
              <Button loading={submitting} onClick={handleSubmit} fullWidth size="lg">
                Confirm booking
              </Button>
            </div>
            {!isAuthenticated && (
              <p className="text-center text-xs text-faint">
                You&apos;ll be asked to sign in before the booking is made.
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

/* useSearchParams() opts the subtree into client-side rendering, so Next
   requires an explicit Suspense boundary for the static shell. */
export default function BookPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="size-6 animate-spin rounded-full border-2 border-line border-t-gold" />
        </div>
      }
    >
      <BookPageContent />
    </Suspense>
  );
}
