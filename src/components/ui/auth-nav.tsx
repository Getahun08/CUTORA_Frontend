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
    return <div className="h-9 w-20 animate-pulse rounded-control bg-elevated sm:w-32" aria-hidden />;
  }

  if (!isAuthenticated || !user) {
    return (
      <>
        {/* "Log in" is hidden on the narrowest screens: two wrapping buttons
            in a 390px header looked broken. Sign-up carries both actions. */}
        <Link
          href="/auth/login"
          className="hidden whitespace-nowrap text-sm font-medium text-muted transition-colors hover:text-ivory sm:inline"
        >
          Log in
        </Link>
        <Link
          href="/auth/signup"
          className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-control bg-gold px-3.5 text-sm font-medium text-ink transition-colors hover:bg-gold-light sm:px-4"
        >
          <span className="sm:hidden">Sign in</span>
          <span className="hidden sm:inline">Get Started</span>
        </Link>
      </>
    );
  }

  return (
    <>
      <Link
        href={homePathFor(user)}
        aria-label="Your dashboard"
        className="flex shrink-0 items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-ivory"
      >
        <Avatar name={user.name || user.email} size="sm" />
        <span className="hidden max-w-[10rem] truncate lg:inline">
          {user.name || user.email}
        </span>
      </Link>
      <Link
        href={homePathFor(user)}
        className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-control bg-gold px-3.5 text-sm font-medium text-ink transition-colors hover:bg-gold-light sm:px-4"
      >
        Dashboard
      </Link>
      <button
        onClick={() => logout()}
        className="hidden whitespace-nowrap text-sm font-medium text-faint transition-colors hover:text-ivory sm:inline"
      >
        Sign out
      </button>
    </>
  );
}
