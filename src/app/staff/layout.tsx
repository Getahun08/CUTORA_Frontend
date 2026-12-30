"use client";

import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { useParams, usePathname } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { Spinner } from "@/components/ui/spinner";
import clsx from "clsx";
import {
  Squares2X2Icon,
  ShoppingBagIcon,
  CalendarIcon,
  ClockIcon,
  ScissorsIcon,
  Cog6ToothIcon,
  UserGroupIcon,
  QrCodeIcon,
  UsersIcon,
  ChartBarIcon,
  TagIcon,
} from "@heroicons/react/24/outline";

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useAuth();
  const shopId = params.shopId as string;

  const navItems = [
    { href: `/staff/${shopId}`, label: "Dashboard", icon: Squares2X2Icon },
    { href: `/staff/${shopId}/orders`, label: "Orders", icon: ShoppingBagIcon },
    { href: `/staff/${shopId}/schedule`, label: "Schedule", icon: CalendarIcon },
    { href: `/staff/${shopId}/availability`, label: "My Hours", icon: ClockIcon },
    { href: `/staff/${shopId}/catalog`, label: "Catalog", icon: ScissorsIcon },
    { href: `/staff/${shopId}/services`, label: "Services", icon: TagIcon },
    { href: `/staff/${shopId}/team`, label: "Team", icon: UserGroupIcon },
    { href: `/staff/${shopId}/hours`, label: "Shop Hours", icon: ClockIcon },
    { href: `/staff/${shopId}/qr-codes`, label: "QR Codes", icon: QrCodeIcon },
    { href: `/staff/${shopId}/customers`, label: "Customers", icon: UsersIcon },
    { href: `/staff/${shopId}/analytics`, label: "Analytics", icon: ChartBarIcon },
    { href: `/staff/${shopId}/settings`, label: "Settings", icon: Cog6ToothIcon },
  ];

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center"><Spinner className="h-8 w-8 text-primary-600" /></div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <h1 className="text-xl font-bold">Staff access required</h1>
        <Link href="/auth/login" className="mt-4 text-primary-600 hover:underline">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface lg:block">
        <div className="border-b border-line px-5 py-5">
          <Link href="/" aria-label="CUTORA home"><Logo variant="wordmark" size="sm" /></Link>
          <p className="mt-2 text-[0.6875rem] uppercase tracking-wider text-faint">Staff Dashboard</p>
        </div>
        <nav className="space-y-0.5 p-3">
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
      <main className="min-w-0 flex-1 p-6 lg:p-8">{children}</main>
    </div>
  );
}
