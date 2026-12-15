import { RotateCcw, Search } from "lucide-react";

const fieldLabel = "mb-1.5 block text-[12px] font-medium text-muted";

const selectClass =
  "h-11 w-full appearance-none rounded-[10px] border border-line bg-panel px-3 pr-9 text-[14px] text-ink transition-colors focus:border-harbour focus:outline-none focus:ring-2 focus:ring-harbour/15 disabled:bg-surface";

function FilterSelect({ label, value, options, onChange }) {
  return (
    <label className="block min-w-0">
      <span className={fieldLabel}>{label}</span>
      <span className="relative block">
        <select
          className={selectClass}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
        >
          <option value="">All {label.toLowerCase()}s</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <svg
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </span>
    </label>
  );
}

export default function FilterBar({
  searchInput,
  onSearchChange,
  filters,
  onFilterChange,
  onReset,
  metadata,
  hasActiveFilters,
}) {
  return (
    <div className="rounded-[14px] border border-line bg-panel p-4 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <label className="block w-full lg:w-[280px] lg:shrink-0">
          <span className={fieldLabel}>Search</span>
          <span className="relative block">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search patients by name…"
              aria-label="Search patients by name"
              className="h-11 w-full rounded-[10px] border border-line bg-panel pl-10 pr-3 text-[14px] text-ink transition-colors placeholder:text-muted/80 focus:border-harbour focus:outline-none focus:ring-2 focus:ring-harbour/15"
            />
          </span>
        </label>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          <FilterSelect
            label="Ward"
            value={filters.ward}
            options={metadata.wards}
            onChange={(v) => onFilterChange("ward", v)}
          />
          <FilterSelect
            label="Department"
            value={filters.department}
            options={metadata.departments}
            onChange={(v) => onFilterChange("department", v)}
          />
          <FilterSelect
            label="Doctor"
            value={filters.doctor}
            options={metadata.doctors}
            onChange={(v) => onFilterChange("doctor", v)}
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-[10px] border border-line bg-transparent px-4 text-[13px] font-medium text-ink transition-colors hover:bg-surface/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-harbour/30 sm:w-auto"
          >
            <RotateCcw size={14} aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
