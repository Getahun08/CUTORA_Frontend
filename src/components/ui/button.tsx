import { forwardRef, type ButtonHTMLAttributes } from "react";
import clsx from "clsx";
import { Spinner } from "./spinner";

/* One button, five intents. Gold is reserved for the single most important
   action on a view; everything else is quiet so the gold means something. */
const variants = {
  primary:
    "bg-gold text-ink shadow-gold hover:bg-gold-light active:bg-gold-dim focus-visible:ring-gold",
  secondary:
    "bg-elevated text-bright ring-1 ring-line-strong hover:bg-gray-200 hover:text-ivory focus-visible:ring-gold",
  outline:
    "bg-transparent text-gold ring-1 ring-gold-dim/60 hover:bg-primary-50 hover:ring-gold focus-visible:ring-gold",
  ghost:
    "bg-transparent text-muted hover:bg-elevated hover:text-ivory focus-visible:ring-gold",
  danger:
    "bg-danger text-white hover:bg-red-400 active:bg-red-300 focus-visible:ring-danger",
};

const sizes = {
  sm: "h-8 gap-1.5 px-3 text-xs",
  md: "h-10 gap-2 px-4 text-sm",
  lg: "h-12 gap-2.5 px-6 text-[0.9375rem]",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = "primary", size = "md", loading, fullWidth, className, children, disabled, ...props },
    ref,
  ) => (
    <button
      ref={ref}
      className={clsx(
        "inline-flex shrink-0 items-center justify-center rounded-control font-medium",
        "transition-[background-color,box-shadow,color] duration-150 ease-out",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
        "disabled:pointer-events-none disabled:opacity-45",
        "[&>svg]:size-4 [&>svg]:shrink-0",
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Spinner className="size-4" />}
      {children}
    </button>
  ),
);
Button.displayName = "Button";
