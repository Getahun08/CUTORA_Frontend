"use client";

import { HairLength, HairType, MaintenanceLevel } from "@/lib/api/types";
import type { Category } from "@/lib/api/types";
import clsx from "clsx";

interface Filters {
  category: string;
  length: string;
  hair_type: string;
  maintenance: string;
}

interface FilterBarProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  categories: Category[];
  className?: string;
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">{title}</h4>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function FilterOption({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "block w-full rounded-control px-3 py-1.5 text-left text-sm transition-colors",
        active ? "bg-primary-50 font-medium text-gold ring-1 ring-inset ring-gold-dim/40" : "text-muted hover:bg-elevated hover:text-ivory",
      )}
    >
      {label}
    </button>
  );
}

export function FilterBar({ filters, onChange, categories, className }: FilterBarProps) {
  const update = (key: keyof Filters, value: string) => {
    onChange({ ...filters, [key]: filters[key] === value ? "" : value });
  };

  return (
    <div className={clsx("space-y-6", className)}>
      <FilterSection title="Category">
        {categories.map((cat) => (
          <FilterOption
            key={cat.id}
            label={cat.name}
            active={filters.category === cat.id}
            onClick={() => update("category", cat.id)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Length">
        {Object.values(HairLength).map((v) => (
          <FilterOption
            key={v}
            label={v.charAt(0) + v.slice(1).toLowerCase()}
            active={filters.length === v}
            onClick={() => update("length", v)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Hair Type">
        {Object.values(HairType).map((v) => (
          <FilterOption
            key={v}
            label={v.charAt(0) + v.slice(1).toLowerCase()}
            active={filters.hair_type === v}
            onClick={() => update("hair_type", v)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Maintenance">
        {Object.values(MaintenanceLevel).map((v) => (
          <FilterOption
            key={v}
            label={v.charAt(0) + v.slice(1).toLowerCase()}
            active={filters.maintenance === v}
            onClick={() => update("maintenance", v)}
          />
        ))}
      </FilterSection>

      {Object.values(filters).some(Boolean) && (
        <button
          onClick={() => onChange({ category: "", length: "", hair_type: "", maintenance: "" })}
          className="text-sm font-medium text-primary-600 hover:text-primary-700"
        >
          Clear all filters
        </button>
      )}
    </div>
  );
}
