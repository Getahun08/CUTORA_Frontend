"use client";

import { format, parseISO } from "date-fns";
import clsx from "clsx";
import type { TimeSlot } from "@/lib/api/types";
import { Skeleton } from "@/components/ui/skeleton";

interface SlotPickerProps {
  slots: TimeSlot[];
  selected: string | null;
  onSelect: (start: string) => void;
  loading?: boolean;
}

/* Three states have to be unmistakable at a glance: free, taken, chosen.
   Colour alone is not enough — taken slots also lose their border and are
   struck through, and the chosen one carries a ring. */
export function SlotPicker({ slots, selected, onSelect, loading }: SlotPickerProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-10" />
        ))}
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-line-strong px-4 py-10 text-center">
        <p className="text-sm text-muted">No times available on this date.</p>
        <p className="mt-1 text-xs text-faint">Try another day, or a different barber.</p>
      </div>
    );
  }

  const available = slots.filter((s) => s.available).length;

  return (
    <div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {slots.map((slot) => {
          const isSelected = selected === slot.start;
          return (
            <button
              key={slot.start}
              type="button"
              onClick={() => slot.available && onSelect(slot.start)}
              disabled={!slot.available}
              aria-pressed={isSelected}
              aria-label={`${format(parseISO(slot.start), "h:mm a")}${slot.available ? "" : " — unavailable"}`}
              className={clsx(
                "h-10 rounded-control text-sm font-medium tabular-nums transition-[background-color,box-shadow,color] duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
                !slot.available &&
                  "cursor-not-allowed text-faint/50 line-through ring-1 ring-inset ring-line/60",
                slot.available &&
                  !isSelected &&
                  "bg-elevated text-bright ring-1 ring-inset ring-line-strong hover:bg-primary-50 hover:text-gold hover:ring-gold-dim",
                isSelected && "bg-gold text-ink shadow-gold",
              )}
            >
              {format(parseISO(slot.start), "h:mm a")}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-faint">
        {available} of {slots.length} times available
      </p>
    </div>
  );
}
