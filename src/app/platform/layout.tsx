"use client";

import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { Spinner } from "@/components/ui/spinner";
import { PlatformRole } from "@/lib/api/types";
import clsx from "clsx";
import {
  Squares2X2Icon,
  BuildingStorefrontIcon,
  UsersIcon,
  TagIcon,
  ScissorsIcon,
  SparklesIcon,
  ClipboardDocumentListIcon,
} from "@heroicons/react/24/outline";

const navItems = [
  { href: "/platform", label: "Dashboard", icon: Squares2X2Icon },
  { href: "/platform/shops", label: "Shops", icon: BuildingStorefrontIcon },
  { href: "/platform/users", label: "Users", icon: UsersIcon },
  { href: "/platform/categories", label: "Categories", icon: TagIcon },
  { href: "/platform/style-library", label: "Style Library", icon: ScissorsIcon },
  { href: "/platform/ai-config", label: "AI Config", icon: SparklesIcon },
  { href: "/platform/audit", label: "Audit Log", icon: ClipboardDocumentListIcon },
];

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center"><Spinner className="h-8 w-8 text-primary-600" /></div>;
  }

  if (!isAuthenticated || user?.platform_role !== PlatformRole.SUPER_ADMIN) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <h1 className="text-xl font-bold text-red-700">Access Denied</h1>
        <p className="mt-2 text-gray-600">Platform administrator access required.</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface lg:block">
        <div className="border-b border-line px-5 py-5">
          <Link href="/" aria-label="CUTORA home"><Logo variant="wordmark" size="sm" /></Link>
          <p className="mt-2 text-[0.6875rem] uppercase tracking-wider text-faint">Platform Admin</p>
        </div>
        <nav className="space-y-0.5 p-3">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 rounded-control px-3 py-2 text-sm font-medium transition-colors [&>svg]:size-[1.125rem] [&>svg]:shrink-0",
                pathname === item.href ? "bg-primary-50 text-gold shadow-[inset_2px_0_0_0_var(--color-gold)]" : "text-muted hover:bg-elevated hover:text-ivory",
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
