import clsx from "clsx";
import type { ReactNode } from "react";

/* Black / gold / ivory only, plus green and red where status genuinely needs
   to read as success or failure. The six status hues the app asks for are
   expressed as tiers of the brand palette rather than arbitrary colours. */
const colorMap = {
  gray: "bg-elevated text-muted ring-line-strong",
  blue: "bg-elevated text-bright ring-gray-300",
  green: "bg-green-100 text-green-700 ring-green-300/50",
  yellow: "bg-primary-50 text-primary-400 ring-primary-300/50",
  red: "bg-red-100 text-red-700 ring-red-300/50",
  orange: "bg-primary-100 text-gold ring-gold-dim/40",
  purple: "bg-primary-100 text-gold-light ring-gold-dim/40",
  primary: "bg-primary-100 text-primary-700 ring-primary-300/50",
};

interface BadgeProps {
  color?: keyof typeof colorMap;
  /** Leading dot — useful in dense tables where colour alone is hard to scan. */
  dot?: boolean;
  className?: string;
  children: ReactNode;
}

export function Badge({ color = "gray", dot, className, children }: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1",
        "text-[0.6875rem] font-medium capitalize leading-none ring-1 ring-inset",
        colorMap[color],
        className,
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  );
}
