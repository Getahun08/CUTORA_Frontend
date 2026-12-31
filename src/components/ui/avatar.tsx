import clsx from "clsx";
import { SmartImage } from "./smart-image";

interface AvatarProps {
  src?: string | null;
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = { sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-14 w-14 text-lg" };

export function Avatar({ src, name, size = "md", className }: AvatarProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return src ? (
    <SmartImage
      src={src}
      alt={name}
      purpose="avatar"
      className={clsx("shrink-0 ring-1 ring-line", sizeClasses[size], className)}
      fill
    />
  ) : (
    <div
      className={clsx(
        "flex shrink-0 items-center justify-center rounded-full bg-primary-100 font-medium text-gold ring-1 ring-gold-dim/30",
        sizeClasses[size],
        className,
      )}
      aria-label={name}
    >
      {initials}
    </div>
  );
}
