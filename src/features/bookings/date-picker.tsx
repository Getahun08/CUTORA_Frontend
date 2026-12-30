"use client";

import { useState, useMemo } from "react";
import { format, addDays, startOfWeek, isSameDay, isToday, isBefore, startOfDay } from "date-fns";
import clsx from "clsx";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/20/solid";

interface DatePickerProps {
  selected: Date | null;
  onSelect: (date: Date) => void;
  minDate?: Date;
  maxDays?: number;
}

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
          onClick={() => setWeekOffset(Math.max(0, weekOffset - 1))}
          disabled={weekOffset === 0}
          className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
        >
          <ChevronLeftIcon className="h-5 w-5" />
        </button>
        <span className="text-sm font-medium text-gray-700">
          {format(days[0], "MMM d")} — {format(days[6], "MMM d, yyyy")}
        </span>
        <button
          onClick={() => setWeekOffset(weekOffset + 1)}
          disabled={days[6] >= maxDate}
          className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
        >
          <ChevronRightIcon className="h-5 w-5" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const disabled = isBefore(day, min) || day > maxDate;
          const isSelected = selected && isSameDay(day, selected);
          return (
            <button
              key={day.toISOString()}
              onClick={() => !disabled && onSelect(day)}
              disabled={disabled}
              className={clsx(
                "flex flex-col items-center rounded-lg p-2 text-sm transition-colors",
                disabled && "cursor-not-allowed opacity-30",
                isSelected
                  ? "bg-primary-600 text-ink"
                  : isToday(day)
                    ? "bg-primary-50 text-primary-700 hover:bg-primary-100"
                    : "hover:bg-gray-100",
              )}
            >
              <span className="text-xs font-medium">{format(day, "EEE")}</span>
              <span className="text-lg font-semibold">{format(day, "d")}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
