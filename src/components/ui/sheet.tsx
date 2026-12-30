"use client";

import { Fragment, type ReactNode } from "react";
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  side?: "left" | "right";
}

export function Sheet({ open, onClose, title, children, side = "right" }: SheetProps) {
  const isRight = side === "right";

  return (
    <Transition show={open} as={Fragment}>
      <Dialog onClose={onClose} className="relative z-50">
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-canvas/80 backdrop-blur-sm" />
        </TransitionChild>

        <TransitionChild
          as={Fragment}
          enter="transform transition ease-out duration-300"
          enterFrom={isRight ? "translate-x-full" : "-translate-x-full"}
          enterTo="translate-x-0"
          leave="transform transition ease-in duration-200"
          leaveFrom="translate-x-0"
          leaveTo={isRight ? "translate-x-full" : "-translate-x-full"}
        >
          <DialogPanel
            className={`fixed inset-y-0 ${isRight ? "right-0" : "left-0"} w-full max-w-sm border-l border-line bg-surface shadow-overlay`}
          >
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between border-b px-4 py-3">
                {title && (
                  <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
                )}
                <button onClick={onClose} className="rounded-control p-1 text-faint transition-colors hover:bg-elevated hover:text-ivory">
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">{children}</div>
            </div>
          </DialogPanel>
        </TransitionChild>
      </Dialog>
    </Transition>
  );
}
