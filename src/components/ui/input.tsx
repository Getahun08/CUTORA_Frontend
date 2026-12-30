import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import clsx from "clsx";
import { Field, controlClass } from "./field";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  /** Icon rendered inside the control, on the left. */
  icon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, icon, className, id, required, ...props }, ref) => {
    const auto = useId();
    const inputId = id || (label ? `${label.toLowerCase().replace(/\s+/g, "-")}-${auto}` : auto);

    return (
      <Field id={inputId} label={label} error={error} helperText={helperText} required={required}>
        <div className="relative">
          {icon && (
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint [&>svg]:size-4">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            required={required}
            className={clsx(controlClass(!!error), "h-10", icon && "pl-9", className)}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
            }
            {...props}
          />
        </div>
      </Field>
    );
  },
);
Input.displayName = "Input";
