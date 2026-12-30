"use client";

import { useState, useMemo } from "react";
import {
  format,
  addDays,
  startOfWeek,
  isSameDay,
  isToday,
  isBefore,
  startOfDay,
} from "date-fns";
import clsx from "clsx";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/20/solid";

interface DatePickerProps {
  selected: Date | null;
  onSelect: (date: Date) => void;
  minDate?: Date;
  maxDays?: number;
}

/* A week strip rather than a full calendar: a booking is nearly always for
   the next few days, and seven large targets beat a 42-cell grid on a phone. */
export function DatePicker({ selected, onSelect, minDate, maxDays = 30 }: DatePickerProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  const today = startOfDay(new Date());
  const min = minDate ? startOfDay(minDate) : today;
  const maxDate = addDays(today, maxDays);

  const weekStart = addDays(startOfWeek(today, { weekStartsOn: 1 }), weekOffset * 7);
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setWeekOffset(Math.max(0, weekOffset - 1))}
          disabled={weekOffset === 0}
          aria-label="Previous week"
          className="flex size-8 items-center justify-center rounded-control text-muted transition-colors hover:bg-elevated hover:text-ivory disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronLeftIcon className="size-5" />
        </button>
        <span className="text-sm font-medium text-ivory">
          {format(days[0], "MMM d")} &ndash; {format(days[6], "MMM d, yyyy")}
        </span>
        <button
          type="button"
          onClick={() => setWeekOffset(weekOffset + 1)}
          disabled={days[6] >= maxDate}
          aria-label="Next week"
          className="flex size-8 items-center justify-center rounded-control text-muted transition-colors hover:bg-elevated hover:text-ivory disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronRightIcon className="size-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day) => {
          const disabled = isBefore(day, min) || day > maxDate;
          const isSelected = selected && isSameDay(day, selected);
          const todayFlag = isToday(day);

          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => !disabled && onSelect(day)}
              disabled={disabled}
              aria-pressed={!!isSelected}
              aria-label={format(day, "EEEE, MMMM d")}
              className={clsx(
                "flex flex-col items-center gap-0.5 rounded-control py-2.5 transition-[background-color,box-shadow,color] duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
                disabled && "cursor-not-allowed opacity-25",
                isSelected && "bg-gold text-ink shadow-gold",
                !isSelected && !disabled && "text-muted hover:bg-elevated hover:text-ivory",
                !isSelected && todayFlag && "ring-1 ring-inset ring-gold-dim/50",
              )}
            >
              <span className="text-[0.625rem] uppercase tracking-wide opacity-70">
                {format(day, "EEE")}
              </span>
              <span className="text-base font-semibold tabular-nums">{format(day, "d")}</span>
              {todayFlag && (
                <span
                  aria-hidden
                  className={clsx(
                    "size-1 rounded-full",
                    isSelected ? "bg-ink" : "bg-gold",
                  )}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
