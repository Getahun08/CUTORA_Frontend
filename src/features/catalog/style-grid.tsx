import type { Hairstyle } from "@/lib/api/types";
import { StyleCard } from "./style-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ScissorsIcon } from "@heroicons/react/24/outline";

interface StyleGridProps {
  styles: Hairstyle[];
  shopSlug: string;
}

export function StyleGrid({ styles, shopSlug }: StyleGridProps) {
  if (styles.length === 0) {
    return (
      <EmptyState
        icon={<ScissorsIcon className="h-12 w-12" />}
        title="No styles found"
        description="Try adjusting your filters or search terms."
      />
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {styles.map((style) => (
        <StyleCard key={style.id} style={style} shopSlug={shopSlug} />
      ))}
    </div>
  );
}
