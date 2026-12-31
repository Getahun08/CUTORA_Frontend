"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useShop } from "@/lib/hooks/use-shop";
import { useAuth } from "@/lib/hooks/use-auth";
import { Spinner } from "@/components/ui/spinner";
import { Avatar } from "@/components/ui/avatar";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import {
  Bars3Icon,
  HeartIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import clsx from "clsx";
import { useState } from "react";
import { SmartImage } from "@/components/ui/smart-image";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const pathname = usePathname();
  const shop = useShop();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const shopSlug = params.shop as string;

  const navLinks = [
    { href: `/s/${shopSlug}`, label: "Home" },
    { href: `/s/${shopSlug}/catalog`, label: "Catalog" },
    { href: `/s/${shopSlug}/services`, label: "Services" },
    { href: `/s/${shopSlug}/barbers`, label: "Barbers" },
    { href: `/s/${shopSlug}/book`, label: "Book" },
  ];

  if (shop.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-7 animate-spin rounded-full border-2 border-line border-t-gold" />
      </div>
    );
  }

  if (!shop.shop) {
    // "We couldn't reach the server" and "this shop doesn't exist" need
    // different words — and only the first is worth retrying.
    const unreachable = shop.error === "unavailable";
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <h1 className="text-h2 font-semibold text-ivory">
          {unreachable ? "We can\u2019t reach this shop right now" : "Shop not found"}
        </h1>
        <p className="mt-2 max-w-sm text-sm text-muted">
          {unreachable
            ? "The connection failed. Check your network and try again."
            : "This shop may have been removed, or the link is wrong."}
        </p>
        {unreachable && (
          <button
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex h-10 items-center rounded-control bg-gold px-5 text-sm font-medium text-ink transition-colors hover:bg-gold-light"
          >
            Try again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Bars3Icon className="h-6 w-6 text-gray-600" />
            </button>
            <Link href={`/s/${shopSlug}`} className="flex items-center gap-2">
              {shop.shop.logo_url && (
                <SmartImage src={shop.shop.logo_url} alt={`${shop.shop.name} logo`} purpose="avatar" className="size-8" />
              )}
              <span className="text-lg font-bold text-gray-900">{shop.shop.name}</span>
            </Link>
          </div>

          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={clsx(
                  "rounded-control px-3 py-2 text-sm font-medium transition-colors",
                  pathname === link.href
                    ? "text-gold shadow-[inset_0_-2px_0_0_var(--color-gold)]"
                    : "text-muted hover:bg-elevated hover:text-ivory",
                )}
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated && (
              <Link
                href={`/s/${shopSlug}/ai`}
                className={clsx(
                  "rounded-control px-3 py-2 text-sm font-medium transition-colors",
                  pathname?.startsWith(`/s/${shopSlug}/ai`)
                    ? "text-gold shadow-[inset_0_-2px_0_0_var(--color-gold)]"
                    : "text-gold hover:bg-primary-50",
                )}
              >
                AI Stylist
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link href="/account/favorites" className="text-gray-500 hover:text-gray-700">
                  <HeartIcon className="h-5 w-5" />
                </Link>
                <DropdownMenu
                  trigger={
                    <button className="flex items-center">
                      <Avatar name={user?.name || "User"} size="sm" />
                    </button>
                  }
                  items={[
                    { label: "My Account", onClick: () => window.location.href = "/account" },
                    { label: "My Orders", onClick: () => window.location.href = "/account/orders" },
                    { label: "Sign Out", onClick: () => logout(), destructive: true },
                  ]}
                />
              </>
            ) : (
              <Link
                href={`/auth/login?next=/s/${shopSlug}`}
                className="flex items-center gap-1 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-ink hover:bg-primary-700"
              >
                <UserCircleIcon className="h-4 w-4" />
                Sign In
              </Link>
            )}
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="border-t border-line bg-surface px-4 py-2 lg:hidden">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={clsx(
                  "block rounded-lg px-3 py-2 text-sm font-medium",
                  pathname === link.href
                    ? "bg-primary-50 text-primary-700 shadow-[inset_2px_0_0_0_var(--color-gold)]"
                    : "text-muted hover:bg-elevated hover:text-ivory",
                )}
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated && (
              <Link
                href={`/s/${shopSlug}/ai`}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-primary-600 hover:bg-primary-50"
              >
                AI Stylist
              </Link>
            )}
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>

      <footer className="border-t bg-surface py-6">
        <div className="mx-auto max-w-7xl px-4 text-center text-xs text-gray-400">
          Powered by CUTORA
        </div>
      </footer>
    </div>
  );
}
