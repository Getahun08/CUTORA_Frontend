"use client";

import { Fragment, type ReactNode } from "react";
import { Menu, MenuButton, MenuItems, MenuItem, Transition } from "@headlessui/react";
import clsx from "clsx";

interface DropdownItem {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  destructive?: boolean;
}

interface DropdownMenuProps {
  trigger: ReactNode;
  items: DropdownItem[];
  align?: "left" | "right";
}

export function DropdownMenu({ trigger, items, align = "right" }: DropdownMenuProps) {
  return (
    <Menu as="div" className="relative">
      <MenuButton as={Fragment}>{trigger}</MenuButton>
      <Transition
        as={Fragment}
        enter="transition ease-out duration-100"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-75"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
      >
        <MenuItems
          className={clsx(
            "absolute z-20 mt-1.5 w-52 overflow-hidden rounded-card border border-line-strong bg-elevated py-1 shadow-overlay",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {items.map((item) => (
            <MenuItem key={item.label}>
              {({ focus }) => (
                <button
                  onClick={item.onClick}
                  className={clsx(
                    "flex w-full items-center gap-2.5 px-3.5 py-2 text-sm transition-colors [&>svg]:size-4",
                    item.destructive
                      ? focus ? "bg-red-100 text-red-700" : "text-red-600"
                      : focus ? "bg-gray-200 text-ivory" : "text-muted",
                  )}
                >
                  {item.icon}
                  {item.label}
                </button>
              )}
            </MenuItem>
          ))}
        </MenuItems>
      </Transition>
    </Menu>
  );
}
