import { format, parseISO, addMinutes } from "date-fns";
import type { Service } from "@/lib/api/types";

interface BookingSummaryProps {
  service: Service;
  /** Display name only — the public barber payload nests it under `profile`. */
  barberName?: string | null;
  startTime: string;
}

/* The last thing seen before committing, so the time and the price carry the
   weight — everything else is supporting detail. */
export function BookingSummary({ service, barberName, startTime }: BookingSummaryProps) {
  const start = parseISO(startTime);
  const end = addMinutes(start, service.duration_min);

  const rows: [string, string][] = [
    ["Service", service.name],
    ...(barberName ? ([["Barber", barberName]] as [string, string][]) : []),
    ["Duration", `${service.duration_min} minutes`],
  ];

  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      {/* Headline: when. */}
      <div className="relative border-b border-line bg-primary-50 px-5 py-5 text-center">
        <span aria-hidden className="rule-gold absolute inset-x-0 top-0" />
        <p className="text-[0.6875rem] uppercase tracking-wider text-faint">Your appointment</p>
        <p className="mt-2 text-h3 font-semibold text-ivory">
          {format(start, "EEEE, d MMMM")}
        </p>
        <p className="mt-1 text-sm tabular-nums text-gold">
          {format(start, "h:mm a")} &ndash; {format(end, "h:mm a")}
        </p>
      </div>

      <dl className="divide-y divide-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 px-5 py-3">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="truncate text-sm font-medium text-ivory">{value}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-4 bg-elevated px-5 py-4">
          <dt className="text-sm font-medium text-ivory">Total</dt>
          <dd className="text-lg font-semibold tabular-nums text-gold">
            {service.currency} {service.price}
          </dd>
        </div>
      </dl>
    </div>
  );
}
