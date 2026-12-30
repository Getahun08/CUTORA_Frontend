import clsx from "clsx";
import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: number | string;
  icon?: ReactNode;
  trend?: { value: number; label: string };
  /** Draw attention to the one figure that matters most on the page. */
  accent?: boolean;
  className?: string;
}

/* A dashboard is read by number first, label second. The figure gets the
   size and the tightest tracking; the label sits above it, small and quiet. */
export function StatCard({ title, value, icon, trend, accent, className }: StatCardProps) {
  return (
    <div
      className={clsx(
        "relative overflow-hidden rounded-card border bg-surface p-5 transition-colors",
        accent ? "border-gold-dim/40" : "border-line hover:border-line-strong",
        className,
      )}
    >
      {accent && <span aria-hidden className="rule-gold absolute inset-x-0 top-0" />}

      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.6875rem] font-medium uppercase tracking-wider text-faint">
          {title}
        </p>
        {icon && (
          <span
            className={clsx(
              "flex size-8 shrink-0 items-center justify-center rounded-control [&>svg]:size-4",
              accent ? "bg-primary-50 text-gold" : "bg-elevated text-muted",
            )}
          >
            {icon}
          </span>
        )}
      </div>

      <p
        className={clsx(
          "mt-3 text-stat font-semibold tabular-nums",
          accent ? "text-gold" : "text-ivory",
        )}
      >
        {value}
      </p>

      {trend && (
        <p
          className={clsx(
            "mt-1.5 text-xs font-medium",
            trend.value >= 0 ? "text-green-600" : "text-red-600",
          )}
        >
          {trend.value >= 0 ? "↑" : "↓"} {Math.abs(trend.value)}%{" "}
          <span className="text-faint">{trend.label}</span>
        </p>
      )}
    </div>
  );
}
