"use client";

import type { FilterConfig } from "@/types/common";
import { Input } from "@/components/ui/input";
import { Combobox } from "@/components/shared/Combobox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FilterPanelProps {
  filters: FilterConfig[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onReset?: () => void;
  className?: string;
}

export function FilterPanel({
  filters,
  values,
  onChange,
  onReset,
  className,
}: FilterPanelProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 md:flex-row md:items-end md:flex-wrap",
        className,
      )}
    >
      {filters.map((filter) => (
        <div key={filter.key} className="flex flex-col gap-1.5 min-w-[160px]">
          <label className="text-xs font-medium text-muted-foreground">
            {filter.label}
          </label>
          {filter.type === "select" && filter.options && (
            <Combobox
              options={[{ label: "All", value: "" }, ...filter.options]}
              value={values[filter.key] || ""}
              onChange={(val) => onChange(filter.key, val)}
              placeholder={`All ${filter.label}`}
              searchPlaceholder={`Cari ${filter.label.toLowerCase()}...`}
            />
          )}
          {filter.type === "text" && (
            <Input
              placeholder={`Search ${filter.label.toLowerCase()}...`}
              value={values[filter.key] || ""}
              onChange={(e) => onChange(filter.key, e.target.value)}
            />
          )}
          {filter.type === "date" && (
            <Input
              type="date"
              value={values[filter.key] || ""}
              onChange={(e) => onChange(filter.key, e.target.value)}
            />
          )}
        </div>
      ))}
      {onReset && (
        <Button
          variant="outline"
          size="sm"
          onClick={onReset}
          className="self-end"
        >
          Reset
        </Button>
      )}
    </div>
  );
}
