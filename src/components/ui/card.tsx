import type { HTMLAttributes, ReactNode } from "react";
import clsx from "clsx";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Lift on hover — for cards that are links or open something. */
  interactive?: boolean;
}

export function Card({ className, children, interactive, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        "rounded-card border border-line bg-surface shadow-card",
        interactive &&
          "transition-[border-color,box-shadow] duration-200 hover:border-gold-dim/50 hover:shadow-raised",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  action,
}: {
  className?: string;
  children: ReactNode;
  /** Right-aligned control, e.g. a filter or "View all". */
  action?: ReactNode;
}) {
  return (
    <div
      className={clsx(
        "flex items-center justify-between gap-4 border-b border-line px-5 py-4",
        className,
      )}
    >
      <div className="min-w-0">{children}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardContent({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx("px-5 py-4", className)}>{children}</div>;
}

export function CardFooter({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={clsx("border-t border-line px-5 py-4", className)}>{children}</div>
  );
}
