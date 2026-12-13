"use client";

import { useEffect, useState } from "react";
import MultiSelectFilter from "./MultiSelectFilter";
import { useFilters } from "../context/FilterContext";

export default function MeterFilter() {
  const { filters, setFilters } = useFilters();

  const [options, setOptions] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/hierarchy")
      .then((response) => response.json())
      .then((data) => {
        let hierarchy = data.hierarchy ?? [];

        if (filters.regions.length > 0) {
          hierarchy = hierarchy.filter((item: any) =>
            filters.regions.includes(item.region)
          );
        }

        if (filters.zones.length > 0) {
          hierarchy = hierarchy.filter((item: any) =>
            filters.zones.includes(item.zone)
          );
        }

        if (filters.substations.length > 0) {
          hierarchy = hierarchy.filter((item: any) =>
            filters.substations.includes(item.substation)
          );
        }

        const meters = [
          ...new Set(
            hierarchy
              .map((item: any) => item.meter)
              .filter(Boolean)
          ),
        ].sort();

        setOptions(meters as string[]);
      });
  }, [filters.regions, filters.zones, filters.substations]);

  return (
    <MultiSelectFilter
      title="Meter"
      options={options}
      selected={filters.meters}
      onChange={(values) =>
        setFilters({
          ...filters,
          meters: values,
        })
      }
    />
  );
}