import { forwardRef, type ButtonHTMLAttributes } from "react";
import clsx from "clsx";
import { Spinner } from "./spinner";

const variants = {
  // Champagne gold on deep black text — the single loudest element on a page.
  primary:
    "bg-gold text-ink hover:bg-primary-700 focus-visible:ring-gold shadow-sm",
  // Soft/elevated surface, ivory label.
  secondary:
    "bg-elevated text-ivory hover:bg-gray-100 focus-visible:ring-gold border border-line",
  // Gold-outlined ghost: the spec's "secondary button".
  outline:
    "border border-gold-dim bg-transparent text-gold hover:bg-primary-50 focus-visible:ring-gold",
  ghost:
    "text-gray-600 hover:bg-elevated hover:text-ivory focus-visible:ring-gold",
  // Destructive never uses gold.
  danger:
    "bg-danger text-white hover:bg-red-400 focus-visible:ring-danger shadow-sm",
};

const sizes = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, className, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
        "disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  ),
);
Button.displayName = "Button";
