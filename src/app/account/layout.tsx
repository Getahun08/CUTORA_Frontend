"use client";

import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { Spinner } from "@/components/ui/spinner";
import clsx from "clsx";
import {
  UserIcon,
  ShoppingBagIcon,
  CalendarIcon,
  HeartIcon,
  ShieldCheckIcon,
  BellIcon,
} from "@heroicons/react/24/outline";

const navItems = [
  { href: "/account", label: "Profile", icon: UserIcon },
  { href: "/account/orders", label: "Orders", icon: ShoppingBagIcon },
  { href: "/account/reservations", label: "Reservations", icon: CalendarIcon },
  { href: "/account/favorites", label: "Favorites", icon: HeartIcon },
  { href: "/account/notifications", label: "Notifications", icon: BellIcon },
  { href: "/account/privacy", label: "Privacy", icon: ShieldCheckIcon },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8 text-primary-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <h1 className="text-xl font-bold">Sign in required</h1>
        <Link href="/auth/login?next=/account" className="mt-4 text-primary-600 hover:underline">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link href="/" aria-label="CUTORA home"><Logo variant="wordmark" size="md" /></Link>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <aside className="hidden w-56 shrink-0 lg:block">
          <nav className="space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "flex items-center gap-3 rounded-control px-3 py-2 text-sm font-medium transition-colors [&>svg]:size-[1.125rem] [&>svg]:shrink-0",
                  pathname === item.href
                    ? "bg-primary-50 text-gold shadow-[inset_2px_0_0_0_var(--color-gold)]"
                    : "text-muted hover:bg-elevated hover:text-ivory",
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
