import { StarIcon } from "@heroicons/react/20/solid";
import { StarIcon as StarOutline } from "@heroicons/react/24/outline";
import clsx from "clsx";

interface StarRatingProps {
  rating: number;
  max?: number;
  size?: "sm" | "md";
}

export function StarRating({ rating, max = 5, size = "md" }: StarRatingProps) {
  const sizeClass = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <div className="flex gap-0.5">
      {Array.from({ length: max }, (_, i) =>
        i < rating ? (
          <StarIcon key={i} className={clsx(sizeClass, "text-gold")} />
        ) : (
          <StarOutline key={i} className={clsx(sizeClass, "text-gray-300")} />
        ),
      )}
    </div>
  );
}
