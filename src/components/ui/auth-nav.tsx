"use client";

import Link from "next/link";
import { useAuth } from "@/lib/hooks/use-auth";
import { homePathFor } from "@/lib/stores/auth";
import { Avatar } from "./avatar";

/**
 * Header actions for the public site.
 *
 * The landing page used to render "Log in" / "Get Started" unconditionally, so
 * a signed-in user saw no sign they were authenticated and no way in. This
 * reads the session and swaps in a link to their dashboard.
 */
export function AuthNav() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  if (isLoading) {
    return <div className="h-9 w-24 animate-pulse rounded-lg bg-elevated" aria-hidden />;
  }

  if (!isAuthenticated || !user) {
    return (
      <>
        <Link
          href="/auth/login"
          className="text-sm font-medium text-gray-600 transition-colors hover:text-ivory"
        >
          Log in
        </Link>
        <Link
          href="/auth/signup"
          className="rounded-lg bg-gold px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-primary-700"
        >
          Get Started
        </Link>
      </>
    );
  }

  return (
    <>
      <Link
        href={homePathFor(user)}
        className="flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-ivory"
      >
        <Avatar name={user.name || user.email} size="sm" />
        <span className="hidden sm:inline">{user.name || user.email}</span>
      </Link>
      <Link
        href={homePathFor(user)}
        className="rounded-lg bg-gold px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-primary-700"
      >
        Dashboard
      </Link>
      <button
        onClick={() => logout()}
        className="text-sm font-medium text-gray-500 transition-colors hover:text-ivory"
      >
        Sign out
      </button>
    </>
  );
}
