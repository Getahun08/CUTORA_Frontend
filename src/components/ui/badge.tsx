import clsx from "clsx";
import type { ReactNode } from "react";

/* CUTORA badges are black / gold / ivory only — no blue, navy or purple.
   The six status hues the app asks for are expressed as tiers of the brand
   palette instead, with green and red reserved for success and failure so
   status stays readable at a glance:

     neutral / dormant  -> elevated black + muted grey
     in flight / active -> gold tiers (the brand accent)
     success            -> brand green
     failure            -> brand red                                       */
const colorMap = {
  gray: "bg-elevated text-gray-500 ring-1 ring-line",
  // Was blue — now an ivory-on-black "informational" tier.
  blue: "bg-elevated text-ivory ring-1 ring-gray-300",
  green: "bg-green-100 text-green-700 ring-1 ring-green-200",
  // Pending: dim warm gold.
  yellow: "bg-primary-50 text-primary-400 ring-1 ring-primary-200",
  red: "bg-red-100 text-red-700 ring-1 ring-red-200",
  // Was orange — now full champagne gold, the "in progress" accent.
  orange: "bg-primary-100 text-gold ring-1 ring-gold-dim/50",
  // Was purple — now light metallic gold.
  purple: "bg-primary-100 text-[#e5b653] ring-1 ring-gold-dim/50",
  primary: "bg-primary-100 text-primary-700 ring-1 ring-primary-200",
};

interface BadgeProps {
  color?: keyof typeof colorMap;
  className?: string;
  children: ReactNode;
}

export function Badge({ color = "gray", className, children }: BadgeProps) {
  return (
    <span className={clsx("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", colorMap[color], className)}>
      {children}
    </span>
  );
}
