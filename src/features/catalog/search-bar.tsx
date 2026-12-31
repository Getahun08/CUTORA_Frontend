"use client";

import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";

interface SearchBarProps {
  query: string;
  onQueryChange: (q: string) => void;
  sort: string;
  onSortChange: (s: string) => void;
}

/* Must match the OrderingFilter in the backend's HairstyleFilter. "popular"
   used to be the default here but is not a valid choice, so every catalogue
   request 400'd and the grid showed "No styles found". */
const sortOptions = [
  { value: "-newest", label: "Newest first" },
  { value: "name", label: "Name A–Z" },
  { value: "duration", label: "Quickest first" },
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
