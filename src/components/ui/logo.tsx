import clsx from "clsx";

/**
 * CUTORA brand lockup.
 *
 * Preserves the original identity: the geometric flat-top hexagonal emblem,
 * the letter-C symbol inside it, the CUTORA wordmark and the
 * "YOUR STYLE. YOUR IDENTITY." tagline, in their original proportions.
 * Only the presentation is adapted to the black / gold / ivory palette.
 *
 *   mark     — emblem only (favicons, tight navs, mobile)
 *   wordmark — emblem + CUTORA (default: app headers and sidebars)
 *   full     — emblem + CUTORA + tagline (landing, auth, print, QR cards)
 */

const sizes = {
  sm: { box: "h-7 w-7", word: "text-base", tag: "text-[6px]", gap: "gap-2" },
  md: { box: "h-9 w-9", word: "text-xl", tag: "text-[7px]", gap: "gap-2.5" },
  lg: { box: "h-12 w-12", word: "text-3xl", tag: "text-[9px]", gap: "gap-3" },
};

interface LogoProps {
  variant?: "mark" | "wordmark" | "full";
  size?: keyof typeof sizes;
  className?: string;
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        {/* The one place a gold gradient earns its keep: the emblem itself. */}
        <linearGradient id="cutora-gold" x1="12" y1="8" x2="88" y2="92" gradientUnits="userSpaceOnUse">
          <stop stopColor="#e5b653" />
          <stop offset="0.5" stopColor="#d6b15c" />
          <stop offset="1" stopColor="#b89143" />
        </linearGradient>
      </defs>

      {/* Geometric flat-top hexagon */}
      <path
        d="M96 50 L73 89.84 L27 89.84 L4 50 L27 10.16 L73 10.16 Z"
        fill="#101010"
        stroke="url(#cutora-gold)"
        strokeWidth="6.5"
        strokeLinejoin="round"
      />

      {/* Letter C */}
      <path
        d="M65.4 31.6 A24 24 0 1 0 65.4 68.4"
        stroke="url(#cutora-gold)"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />

      {/* Terminal detail on the C's upper arm */}
      <rect x="61.5" y="27.5" width="9" height="9" rx="1.5" fill="url(#cutora-gold)" />
    </svg>
  );
}

export function Logo({ variant = "wordmark", size = "md", className }: LogoProps) {
  const s = sizes[size];

  if (variant === "mark") {
    return <LogoMark className={clsx(s.box, className)} />;
  }

  return (
    <span className={clsx("inline-flex items-center", s.gap, className)}>
      <LogoMark className={clsx(s.box, "shrink-0")} />
      <span className="flex flex-col justify-center leading-none">
        <span className={clsx("font-bold tracking-[0.18em] text-ivory", s.word)}>
          CUTORA
        </span>
        {variant === "full" && (
          <span className={clsx("mt-1 font-medium tracking-[0.22em] text-gold", s.tag)}>
            YOUR STYLE. YOUR IDENTITY.
          </span>
        )}
      </span>
    </span>
  );
}
