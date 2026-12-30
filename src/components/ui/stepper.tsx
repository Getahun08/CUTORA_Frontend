"use client";

import clsx from "clsx";
import { CheckIcon } from "@heroicons/react/20/solid";

export interface Step {
  id: string;
  label: string;
  /** Shown under the label on wide screens. */
  hint?: string;
}

interface StepperProps {
  steps: Step[];
  /** Index of the step currently being worked on. */
  current: number;
  /** Jump back to a completed step. Omit to make the stepper read-only. */
  onStepClick?: (index: number) => void;
  className?: string;
}

/**
 * Shared progress indicator for the booking and AI-capture journeys.
 *
 * Both flows previously drew their own bars — four flex children in one, a
 * row of pills in the other — so progress looked like a different feature on
 * each screen. The rules here: completed steps are gold and revisitable,
 * the current step is gold and ringed, upcoming steps stay quiet.
 */
export function Stepper({ steps, current, onStepClick, className }: StepperProps) {
  return (
    <nav aria-label="Progress" className={className}>
      <ol className="flex items-start">
        {steps.map((step, i) => {
          const complete = i < current;
          const active = i === current;
          const reachable = complete && !!onStepClick;

          return (
            <li key={step.id} className={clsx("flex min-w-0 flex-1 items-start", i > 0 && "-ml-px")}>
              {/* Connector from the previous step. */}
              {i > 0 && (
                <span
                  aria-hidden
                  className={clsx(
                    "mt-[0.9375rem] h-px flex-1 transition-colors duration-300",
                    complete || active ? "bg-gold-dim" : "bg-line-strong",
                  )}
                />
              )}

              <div className={clsx("flex min-w-0 flex-col items-center px-1", i > 0 && "-ml-px")}>
                {(() => {
                  const Marker = reachable ? "button" : "div";
                  return (
                    <Marker
                      {...(reachable
                        ? { type: "button" as const, onClick: () => onStepClick(i) }
                        : {})}
                      aria-current={active ? "step" : undefined}
                      aria-label={reachable ? `Back to ${step.label}` : undefined}
                      className={clsx(
                        "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                        "transition-[background-color,color,box-shadow] duration-200",
                        complete && "bg-gold text-ink",
                        active &&
                          "bg-primary-50 text-gold ring-2 ring-gold ring-offset-2 ring-offset-canvas",
                        !complete && !active && "bg-elevated text-faint ring-1 ring-line-strong",
                        reachable && "cursor-pointer hover:bg-gold-light",
                      )}
                    >
                      {complete ? <CheckIcon className="size-4" /> : i + 1}
                    </Marker>
                  );
                })()}

                <span
                  className={clsx(
                    "mt-2 max-w-[8rem] truncate text-center text-xs font-medium transition-colors",
                    active ? "text-ivory" : complete ? "text-muted" : "text-faint",
                  )}
                >
                  {step.label}
                </span>
                {step.hint && (
                  <span className="mt-0.5 hidden max-w-[8rem] truncate text-center text-[0.6875rem] text-faint sm:block">
                    {step.hint}
                  </span>
                )}
              </div>

              {/* Connector to the next step. */}
              {i < steps.length - 1 && (
                <span
                  aria-hidden
                  className={clsx(
                    "mt-[0.9375rem] h-px flex-1 transition-colors duration-300",
                    complete ? "bg-gold-dim" : "bg-line-strong",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
