import type { ReactNode } from "react";
import clsx from "clsx";

/* Shared shell for every form control, so label / error / helper spacing and
   wording are identical across Input, Select and Textarea instead of each
   re-implementing them. */
export function Field({
  id,
  label,
  error,
  helperText,
  required,
  children,
  className,
}: {
  id?: string;
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("space-y-1.5", className)}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-muted">
          {label}
          {required && <span className="ml-0.5 text-gold">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={id ? `${id}-error` : undefined} className="text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : helperText ? (
        <p id={id ? `${id}-helper` : undefined} className="text-xs text-faint">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

/** The control styling every field shares. */
export const controlClass = (error?: boolean) =>
  clsx(
    "block w-full rounded-control bg-elevated px-3 text-sm text-bright",
    "ring-1 transition-[box-shadow,background-color] duration-150",
    "placeholder:text-faint",
    "focus:outline-none focus:ring-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
    error
      ? "ring-danger/70 focus:ring-danger"
      : "ring-line-strong hover:ring-gray-300 focus:ring-gold",
  );
