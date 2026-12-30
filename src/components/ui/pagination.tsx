"use client";

import { Button } from "./button";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/20/solid";

interface PaginationProps {
  hasNext: boolean;
  hasPrevious: boolean;
  onNext: () => void;
  onPrevious: () => void;
  count?: number;
}

export function Pagination({ hasNext, hasPrevious, onNext, onPrevious, count }: PaginationProps) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
      <div className="text-xs text-faint">
        {count !== undefined && <span>{count} results</span>}
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onPrevious} disabled={!hasPrevious}>
          <ChevronLeftIcon className="h-4 w-4" />
          Previous
        </Button>
        <Button variant="outline" size="sm" onClick={onNext} disabled={!hasNext}>
          Next
          <ChevronRightIcon className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
