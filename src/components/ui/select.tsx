import { forwardRef, useId, type SelectHTMLAttributes } from "react";
import clsx from "clsx";
import { Field, controlClass } from "./field";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

/* The chevron is an inline SVG data-URI tinted gold, so the control keeps the
   brand accent without a wrapper element or an icon dependency. */
const CHEVRON =
  "url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%23d9a441' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3E%3C/svg%3E\")";

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helperText, options, placeholder, className, id, required, ...props }, ref) => {
    const auto = useId();
    const selectId = id || (label ? `${label.toLowerCase().replace(/\s+/g, "-")}-${auto}` : auto);

    return (
      <Field id={selectId} label={label} error={error} helperText={helperText} required={required}>
        <select
          ref={ref}
          id={selectId}
          required={required}
          className={clsx(controlClass(!!error), "h-10 cursor-pointer appearance-none pr-9", className)}
          style={{
            backgroundImage: CHEVRON,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 0.625rem center",
            backgroundSize: "1.25rem 1.25rem",
          }}
          aria-invalid={!!error}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </Field>
    );
  },
);
Select.displayName = "Select";
