import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import clsx from "clsx";
import { Field, controlClass } from "./field";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, className, id, required, rows = 4, ...props }, ref) => {
    const auto = useId();
    const textareaId = id || (label ? `${label.toLowerCase().replace(/\s+/g, "-")}-${auto}` : auto);

    return (
      <Field id={textareaId} label={label} error={error} helperText={helperText} required={required}>
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          required={required}
          className={clsx(controlClass(!!error), "resize-y py-2.5 leading-relaxed", className)}
          aria-invalid={!!error}
          aria-describedby={
            error ? `${textareaId}-error` : helperText ? `${textareaId}-helper` : undefined
          }
          {...props}
        />
      </Field>
    );
  },
);
Textarea.displayName = "Textarea";
