"use client";

import { format, parseISO } from "date-fns";
import clsx from "clsx";
import type { TimeSlot } from "@/lib/api/types";

interface SlotPickerProps {
  slots: TimeSlot[];
  selected: string | null;
  onSelect: (start: string) => void;
}

export function SlotPicker({ slots, selected, onSelect }: SlotPickerProps) {
  if (slots.length === 0) {
    return <p className="py-4 text-center text-sm text-gray-500">No available slots for this date.</p>;
  }

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {slots.map((slot) => (
        <button
          key={slot.start}
          onClick={() => slot.available && onSelect(slot.start)}
          disabled={!slot.available}
          className={clsx(
            "rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
            !slot.available &&
              "cursor-not-allowed border-line/60 bg-canvas text-gray-300 line-through",
            selected === slot.start
              ? "border-gold bg-primary-50 text-primary-700 ring-1 ring-gold"
              : slot.available &&
                "border-line bg-elevated text-ivory hover:border-gold-dim hover:bg-primary-50 hover:text-primary-700",
          )}
        >
          {format(parseISO(slot.start), "h:mm a")}
        </button>
      ))}
    </div>
  );
}
