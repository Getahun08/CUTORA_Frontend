"use client";

import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";

interface SearchBarProps {
  query: string;
  onQueryChange: (q: string) => void;
  sort: string;
  onSortChange: (s: string) => void;
}

const sortOptions = [
  { value: "popular", label: "Most Popular" },
  { value: "newest", label: "Newest" },
  { value: "name", label: "Name A-Z" },
];

export function SearchBar({ query, onQueryChange, sort, onSortChange }: SearchBarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <SearchInput
        value={query}
        onChange={onQueryChange}
        placeholder="Search styles..."
        className="flex-1"
      />
      <Select
        options={sortOptions}
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
        className="w-full sm:w-48"
      />
    </div>
  );
}
